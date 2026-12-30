---
sidebar_position: 6
title: Sizing PostgreSQL and autoscaling
---

# Sizing PostgreSQL and autoscaling

Milvago supplies a compact Docker Compose layout. Kubernetes deployment manifests, HPAs and metrics-adapter configuration are not included in this distribution. The guidance below helps operators design their own deployment; it does not describe an installed autoscaler or establish a throughput guarantee.

## Separating roles

The [compact Compose layout](../installation/docker.md) runs the API, maintenance, presence projection and partition maintenance separately. Enterprise also has a dedicated export process. Migration runs once before these processes start; wait for its success before admitting traffic. The base Compose configuration retains the combined `all` role when used without the compact overlay.

For Kubernetes, plan these roles separately and supply the corresponding workloads, secrets, probes and private networking. Run migration as a controlled job after draining the previous version. Additional API replicas must not start migrations themselves.

## Choosing autoscaling signals

For API CPU autoscaling, install Metrics Server and configure CPU requests and an HPA. A target of 60% with a `100m` request, for example, means `60m` average CPU use per pod. It is an example, not a supplied resource setting. PostgreSQL waits can lengthen responses without raising API CPU use; investigate response latency, admission and database saturation as well.

:::enterprise
The maintenance role exposes `milvago_export_runnable_partitions` on authenticated `/metrics`. This global count describes partitions that can work now, primarily organisation/destination pairs; it does not count events. A PostgreSQL lock serializes each partition, so adding export processes helps only when multiple partitions can run.

An external-metrics adapter can use this count after Prometheus collection. Take the maximum of fresh observations across maintenance replicas to avoid counting the same global total several times. A complete observation is exposed for at most 45 seconds; missing or stale data must remain unknown rather than becoming zero. Use `milvago_export_snapshot_timestamp_seconds` when checking freshness.
:::

Keep `/metrics` private and its bearer token in a secret. A `ServiceMonitor` requires Prometheus Operator; configure an equivalent authenticated scrape when using another collector. Supply the adapter configuration yourself and verify its external metric before connecting an HPA.

Choose minimum replicas, scale-up policies and scale-down stabilization from representative load. Include startup time and PostgreSQL capacity: a short peak can end before new pods are useful. See [Kubernetes HPA](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/) for its behavior and configuration.

### Hybrid policy signing load

For installations testing the hybrid channel, scrape the API’s `/metrics` endpoint with the monitoring token configured through `MILVAGO_METRICS_TOKEN`. Compare the increases in these counters over the same interval on each replica.

- `milvago_policy_document_total` counts full policy responses. `milvago_policy_proof_only_total` counts refreshes where the agent can reuse its signed policy.
- `milvago_signing_queued_total` counts requests that waited for a policy or catalog signature. `milvago_signing_refused_total` counts requests turned away because the queue was full, the wait expired or the client canceled while waiting.
- `milvago_agent_public_rejections_total` counts agent requests rejected on the public API in strict mode. If it rises after a rollout, check the installed agent profile and the addresses of both dedicated listeners.

Each API process signs up to two long-lived documents at a time. Short proofs bypass the queue. Check `milvago_signing_waiting` for the current number of requests in the queue and `milvago_signing_reserved_bytes` for their combined reservation. The queue holds up to 62 requests or 2.25 MiB, whichever limit is reached first. Each catalog reserves 384 KiB. A policy request without a previous digest can wait up to fourteen seconds. Other requests can wait up to five seconds. If refusals and HTTP 503 responses rise together, stagger installations and check CPU throttling. Keep signature verification enabled.

For a queue of 96 KiB documents, the byte limit allows 24 waiting requests. Watch both metrics when changing policy size.

#### Prometheus alerts

Load `deploy/monitoring/hybrid.rules.yml` from the server repository through Prometheus `rule_files`. Run `promtool check rules deploy/monitoring/hybrid.rules.yml` before reloading. Set the target label `milvago_hybrid="true"` only on API instances expected to serve the hybrid channel. Verify the rules in Prometheus and check notification routing in Alertmanager.

The rules flag a sustained backlog, repeated signing refusals and vault migration errors. For a vault error, check the maintenance logs and database timeouts before retiring any key. Monitor the process running the migration as well as the API.

`milvago_channel_renew_before_seconds` is the earliest renewal deadline as a Unix timestamp. It accounts for the time the issuing authority needs to issue a new device certificate. Plan renewal when the 14-day warning appears. Treat the last 24 hours and any overdue deadline as critical. If the metric disappears for three minutes on a marked target, check the scrape, token and channel configuration. A target removed from discovery needs separate monitoring.

Test the notification route on an isolated target with a dedicated receiver. Keep the target configured and temporarily omit the renewal metric from its test data. After three minutes and the configured evaluation and grouping delays, confirm receipt of `MilvagoHybridChannelMissing` with severity `critical` and the correct instance. Restore the metric. If the receiver sends recovery notices, check that it reports `resolved` for the same instance. A failed delivery can cause retries, so group duplicates by alert and instance.

## Planning PostgreSQL connections

Each API process has separate control, ingestion and console pools, with **up to 28 connections in the supplied configuration**. The supplied configuration allocates 8 control, 16 ingestion and 4 console connections. Each control connection above 8 reduces the ingestion limit by one. A control limit of 16 therefore leaves 8 ingestion connections and 4 console connections. Authentication, policy checks and readiness retain their own control pool when the other pools are full. Dedicated export and maintenance processes each use up to 4 connections. The combined Compose process uses the same default ceiling.

The supplied API profiles set `MILVAGO_API_CONTROL_CONNECTIONS=8`. Set an integer from `1` to `16` in the installation's `.env` file to select another control budget. This API-only setting takes precedence over `pool_max_conns` while preserving `DATABASE_URL`, credentials, TLS settings and other URL options, including during upgrades. Without the override, the runtime honors the URL pool limit up to a ceiling of 8. Dedicated export and maintenance processes retain their ceiling of 4 and reject the API override. Both `pool_min_conns` and `pool_min_idle_conns` must fit within the effective control limit or startup fails. The console and ingestion pools keep the same restricted database identity and tenant isolation, with both connection minimums set to zero. PostgreSQL pool metrics aggregate all three pools.

Set `MILVAGO_API_EXTRA_INGEST_CONNECTIONS` to an integer from 0 to 4 to add that many physical ingestion connections for each API process. For example, set `MILVAGO_API_CONTROL_CONNECTIONS` to 16 and the additional ingestion setting to 4 for a budget of 16 control, 12 ingestion and 4 console connections. Add the extra connections per API replica to the default budget below.

Before decoding a device payload, each API process allows 64 simultaneous requests per class and up to 64 additional waiting requests. The wait is limited to one second and holds neither a decoded body nor a PostgreSQL connection. A full waiting queue or an expired wait returns `503 ingest_busy` with `Retry-After: 2`; collectors retry the same batch and identifiers.

Monitor `milvago_ingest_admission_http_active` and `milvago_ingest_admission_http_waiting` against `milvago_ingest_admission_http_limit` and `milvago_ingest_admission_http_waiting_limit`. The counter `milvago_ingest_admission_http_waited_total` records requests that waited; `milvago_ingest_admission_http_queue_rejected_total` and `milvago_ingest_admission_http_wait_timeouts_total` record full queues and expired waits. These series use only the `business` and `technical` class labels. Persistent waiting or rejection requires checking PostgreSQL pool waits, query times, WAL and storage latency.

Each API process admits up to eight simultaneous business requests and eight technical requests at the transaction stage. A control limit from 14 to 16 changes these class limits to ten business and six technical requests. Both classes share the configured physical ingestion pool. Each class admits at most 256 requests, including active work. Waiting for a class slot uses no database connection. One device has at most one such transaction in the process. A full queue, an occupied device or a wait exceeding one second returns `503 ingest_busy` with `Retry-After: 2`. Retry the same batch and identifiers. The shared admission quotas also apply. Monitor `milvago_ingest_admission_pending`, `milvago_ingest_admission_active` and `milvago_ingest_admission_limit`, labelled `business` or `technical`, together with 503 responses.

Authenticated device quotas are counted in PostgreSQL per device and normalised route, using the database clock. All API replicas share these counters; a restart or a business transaction rollback does not refund admission. These counters retain one window per device and route, and are removed when the device is deleted. They are independent of the bounded counters used for anonymous access. If an anonymous counter window has reached its distinct-key limit, new keys receive `429` until a new window is available; existing counted keys retain their remaining quota.

Device quota checks share PostgreSQL commits in groups of up to 64 requests. Each request is checked and charged separately; business processing starts only after commit confirmation. Each API process has a separate queue of 256 waiting quota checks and two workers sharing the control pool. With the supplied eight-connection API budget, six control connections remain for other work while both quota workers are busy; all sixteen ingestion connections remain available for their workloads. Unavailable admission returns `503`; collectors retry their original identifiers. These groups neither reserve future quota nor increase the connection budget.

Monitor `milvago_device_admission_pending` and `milvago_device_admission_active` for waiting requests and executing groups. The rates of `milvago_device_admission_requests_total` and `milvago_device_admission_batches_total` describe attempted grouping, not accepted business events. Increases in `milvago_device_admission_failed_batches_total` or `milvago_device_admission_overload_total` require checking PostgreSQL availability, replication, WAL and disk latency. A failed confirmation does not prove that no quota was stored. These metrics contain no tenant or device labels.

**Steady-state budget = API replicas × 28 + export replicas × 4 + maintenance replicas × 4 + projection processes × their configured connection limit + partition processes × 1.** Projection processes use 2 connections in the compact layout and accept a limit from 2 to 4. For example, four API replicas, four export replicas, one maintenance process, one projection process with 2 connections and one partition process need **135 connections**, before identity, deployment transitions and administration. A ceiling of 160 leaves 25 connections before those additional uses; check the complete rollout budget.

Set `MILVAGO_PROJECTOR_CONNECTIONS` to `2`, `3` or `4` in the installation’s `.env` file. An absent or empty value keeps `2`; for example, `MILVAGO_PROJECTOR_CONNECTIONS=4` selects four connections. During a maintenance window, recreate the `projector` service using the same Compose files and environment file as the installation. Moving from two to four adds two connections to its database budget. A newly created projection login has a global limit of four connections; an existing valid limit is preserved. Ask the database administrator to check this limit before increasing the pool, and keep the sum of projection pools sharing that login within it.

Add the extra pods created during updates (`maxSurge`), old pods still terminating, the migration job, administration and monitoring. Include the termination grace period configured in your own workloads; a rollout can exceed its intended steady-state replica count. If Keycloak or other services share PostgreSQL, include their pools and database reserves. The supplied compact installation budgets 67 slots for Community or 71 for Enterprise with the default two projection connections; these are not budgets for a replicated Kubernetes deployment. See [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) for rollout behavior.

Increasing pools or `max_connections` does not create CPU or disk throughput. It can increase contention and waits. Allow a connection and memory margin, then verify actual use; see [PostgreSQL connection settings](https://www.postgresql.org/docs/current/runtime-config-connection.html).

Repeated presence updates within four seconds are coalesced. Device status and credentials are still checked for each request, and a changed user, version or reported capability is persisted immediately. This does not change the agent's synchronization interval.

Heartbeats without detector-report batches can share a short database transaction, including collector status metadata where supported by the edition. Each device keeps its own credential and status checks, and the API waits for a confirmed commit before returning success. A failed transaction returns a retryable error for the whole group; its separate admission quota can remain charged. Detector-report batches retain their own ingestion path. This grouping uses the existing ingestion connection budget.

Monitor `milvago_heartbeat_group_pending`, `milvago_heartbeat_group_active`, and the counters ending in `_requests_total`, `_batches_total`, `_failed_batches_total` and `_overload_total` under the same prefix. They describe attempted metadata grouping and queue pressure; they do not count accepted detector reports. They contain no tenant or device labels. Persistent queue growth or failures require investigating database waits, WAL and storage latency before increasing connections.

Retention cleanup commits at most 5,000 root rows per transaction, together with its deletion audit. Dependent rows may also be removed. Authentication cleanup uses the same batch bound; weekly reports commit one complete week at a time. After an interruption, maintenance resumes from the remaining rows or weeks. Monitor expired-data backlog and PostgreSQL vacuum activity when shortening retention; disk space reclamation is gradual.

At startup, the API loads bounded routing hints for already approved devices before accepting HTTP requests. This prevents a registered fleet sharing one NAT address from being treated as anonymous traffic after an API restart. The hints contain credential digests, not bearer secrets; each request still checks the current credential and approval in PostgreSQL. Anonymous quotas remain unchanged. Routing initialization has a five-second database deadline; investigate database access if startup reports that it cannot initialize device routing hints.

## Installed PostgreSQL profile

The supplied business-database configuration sets `max_connections=160`, `shared_buffers=1GB`, `work_mem=16MB`, `temp_file_limit=256MB`, `max_wal_size=1GB` and `wal_compression=lz4`. The separate identity database keeps its 48-connection ceiling. These settings do not reserve host resources or establish a fleet-capacity guarantee.

Include the shared buffers, operating-system cache, connections and maintenance in the memory budget. `work_mem` applies to individual query operations and can multiply with concurrent operations and parallel workers. The temporary-file limit applies per PostgreSQL process, not to the whole instance. See [PostgreSQL resource settings](https://www.postgresql.org/docs/18/runtime-config-resource.html).

Keep `fsync`, `full_page_writes` and `synchronous_commit` enabled. LZ4 compresses WAL page images without removing these durability controls. `max_wal_size` is a checkpoint target, not a disk quota: heavy writes or failed archiving can retain more WAL. Monitor actual WAL size and free space. See [WAL settings](https://www.postgresql.org/docs/18/runtime-config-wal.html).

### Restricted database monitoring

The installers and local startup prepare private monitoring after application migration and before starting application processes. A preparation failure keeps those processes stopped. After updating an existing installation, apply its managed configuration and plan a PostgreSQL restart when preload or shared-memory settings change.

`pg_stat_statements` tracks execution, including nested statements, with up to 10,000 entries. Utility-command and planning collection remain off; do not use planning counters to judge current activity. I/O and WAL I/O timing are enabled. See [statement statistics](https://www.postgresql.org/docs/18/pgstatstatements.html).

Ask the database administrator to grant `milvago_observer` to a dedicated monitoring login, using your normal credential-management procedure. This group cannot log in itself. Do not grant it to an API, projection or migration login. Connect the monitoring account to the business database and run:

```sql
SELECT * FROM milvago_ops.statement_metrics()
ORDER BY total_exec_time DESC LIMIT 20;
SELECT * FROM milvago_ops.io_metrics();
SELECT * FROM milvago_ops.wal_metrics();
SELECT * FROM milvago_ops.wait_metrics();
SELECT * FROM milvago_ops.table_metrics();
```

These functions expose costs, waits and table-maintenance counters without SQL text, parameters or conversation content. Statement costs are scoped to the connected database; I/O and WAL counters describe the PostgreSQL instance. The underlying extension can retain representative SQL, so keep its raw interfaces restricted to database administrators. Compare counter changes over the same interval and account for statistics resets. Supply your own collector and alerts; this interface does not install a dashboard.

## MultiXact caches

The supplied business-database profiles set `multixact_member_buffers=16MB` and `multixact_offset_buffers=4MB`, including the backup overlay. Include these 20 MiB of shared cache pages in PostgreSQL's memory budget. For an externally managed PostgreSQL instance, review the settings with its administrator and plan the required database restart. See [PostgreSQL memory settings](https://www.postgresql.org/docs/18/runtime-config-resource.html).

If response times rise with `MultiXactMember` or `MultiXactOffset` waits, compare changes in these counters over the same workload interval:

```sql
SELECT name, blks_hit, blks_read, blks_written
FROM pg_stat_slru
WHERE name IN ('multixact_member', 'multixact_offset');
```

Correlate them with `pg_stat_activity` waits and application latency before adjusting the caches. A reduction in these reads alone does not establish ingestion capacity. See [PostgreSQL statistics](https://www.postgresql.org/docs/18/monitoring-stats.html).

## Preserving capacity and durability

API admission quotas are shared in PostgreSQL: adding pods does not multiply the permitted budget. Export batches are bounded by event count and JSON size; a batch leaves without waiting to fill. Low volumes therefore do not wait for an event threshold.

The delivery register is committed after remote acknowledgement. An interruption between that acknowledgement and the commit can cause retransmission: local register idempotency does not guarantee exactly-once network receipt. See [Observability](../administration/observabilite.md) for delivery rules.

Size PostgreSQL CPU, memory, and storage for retained history, indexes, WAL, purges, and backups. Keep autovacuum and statistics up to date; inspect expensive query plans and waits before changing resources. See [PostgreSQL maintenance](https://www.postgresql.org/docs/current/routine-vacuuming.html).

Count detector health reports separately from business events and heartbeats, including reports with no observations. At one report every 30 seconds, one active browser on each of 8,000 devices for eight hours produces 7.68 million reports per day, or 230.4 million over 30 days. Adjust this estimate for the actual number of active browsers and hours. Include report receipts, indexes and WAL in the storage budget, and measure peak and replay rates as well as the daily average.

Keep `fsync` enabled. Milvago opens its application and storage connections with `synchronous_commit=on`; this does not configure standby replication. The [WAL documentation](https://www.postgresql.org/docs/18/runtime-config-wal.html) explains the durability settings. Estimate sizes and retention from stored data, according to the [hardware requirements](../introduction/hardware-requirements.md).

When PostgreSQL reports an uncertain replication confirmation, the API returns `503 database_commit_uncertain` with `Retry-After: 2`. The operation may already be stored. Collectors retain their original batch identifiers when retrying; for a console change, refresh its current state before submitting it again. Inspect PostgreSQL replication health and connectivity. A successful application response alone does not qualify an installation's failover or recovery guarantees: exercise the intended failures and restoration procedure.

### Distinguishing the three outages

- **PostgreSQL temporarily unavailable**: the API returns `503`. The agent retains events in its encrypted store and replays them with the same identifiers. Authorization, revocation, and quotas never become permissive.
- **Loss of PostgreSQL storage**: events already acknowledged depend on replication, physical backups, and [WAL archiving with point-in-time recovery](https://www.postgresql.org/docs/current/continuous-archiving.html). Prepare this recovery and measure its RPO and RTO in practice.
- **OTLP destination unavailable**: Milvago retains events not acknowledged by the receiver and retries. If a Collector accepts and then relays batches, its own persistent queue becomes responsible for their custody.

Configured retention and intentional deletions remain the priority: a prolonged outage must not implicitly extend retention. Delivery after recovery may be repeated; destinations must accept at-least-once semantics.

### Sizing recovery queues

First set the outage duration you want to absorb. For each queue, estimate `maximum observed throughput × high event size × duration`, then add the margin needed for batches, indexes, temporary writes, and traffic variation. Verify the result on the actual volume: capacity expressed in batches guarantees no duration without these measurements.

Monitor the agents' local queue, the age of the oldest pending Milvago export and, for the Collector, `otelcol_exporter_queue_size`, `otelcol_exporter_queue_capacity`, enqueue failures, and send failures. Alert before 70% capacity. A queue that continuously grows indicates a destination slower than the input; adding pods can then increase pressure without resolving the cause.

Test PostgreSQL recovery, Collector recovery after restart, and PITR restoration on a disposable database separately. Reconcile acknowledged, stored, and delivered identifiers; probes merely becoming healthy again do not prove event retention.

### Estimating API link bandwidth

Calculate ingress and egress separately. For each route, measure requests per second, including retries, and mean bytes per request and response over the same interval. For each direction, use `Mbit/s = 8 × sum(requests/s × bytes/request) / 1000000` with the byte count for that direction. Use wire sizes when available. If using HTTP body sizes, allow for headers, TLS and transport overhead.

For 8,000 agents sending a heartbeat every five seconds, the rate is 1,600 requests/s. A hypothetical 1,000-byte body would account for 12.8 Mbit/s inbound for heartbeats alone. Add health reports and policy checks (each every 30 seconds per agent in the reference workload), catalogue reads (every 60 seconds), business traffic and console reads. Convert events/s to requests/s using the actual number of events per batch. During catch-up, include both replayed batches and new events.

Repeat the calculation over the busiest interval. If backups share this link, divide the transferred bytes by the transfer time, convert to Mbit/s and add that traffic in the corresponding direction. Check the resulting budget against interface counters during an actual peak and backup.

### Measured storage and WAL growth

A direct database load for 8,000 devices inserted 64,000 business events, 8,000 records each for DLP, health, discovery and audit, and their receipts. Encrypted content comprised 8,000 messages of 1 KiB and 1,024 of 16 KiB. The table shows growth during this load, including the indexes and TOAST storage of the measured tables.

| Edition | Growth in measured tables | WAL generated |
| --- | ---: | ---: |
| Community | 212.7 MiB | 416.5 MiB |
| Enterprise | 230.1 MiB | 501.1 MiB |

The test left derived read models unpopulated. Measure their growth under live traffic and measure archive retention and backups separately.

## Historical query plans

Tenant transactions and storage jobs use custom PostgreSQL plans. The actual date parameters let PostgreSQL prune historical partitions before acquiring their relation locks. This setting is transaction-local; a heartbeat without detector facts keeps the connection's normal planning mode. During SQL diagnosis, reproduce the application's planning mode and examine relation locks alongside scanned rows and planning time.

## Maintaining historical partitions

Discovery history, Shadow AI events and retained content, health reports and their inventory observations, and legacy events use UTC daily partitions. DLP traces also use daily UTC partitions, based on their own recorded date. Audit uses monthly UTC partitions; the same process prepares the current month and three months ahead. Events move together with their dependent data during migration. Health reports use their reception date; business events use their event date. Keep the `partitions` Compose service running: it checks every minute and prepares seven days ahead with one migration connection. It exposes no HTTP port and needs neither identity credentials nor content keys. The supplied database configuration sets `max_locks_per_transaction=1024` and `max_connections=160`; changing these PostgreSQL settings requires a planned database restart. Check the 160-connection ceiling against every replica and deployment overlap before changing your topology.

Before upgrading an existing database, make a verified backup and schedule a maintenance window. History is copied in committed batches; its accesses may be unavailable until cutover completes. If interrupted, rerun the migration with the same database and credentials. Do not delete its volumes or migration state. A missing daily partition produces `503 storage_not_ready` with a retry delay; restore the partition process before treating retries as an ingestion success.

Stop all API processes from the previous version, including combined `all` processes, and let their in-flight requests finish before running the migration. Start only the new version after migration succeeds: old and new admission formats must not run together.

## Diagnosing before adjusting

| Observation | Useful check |
| --- | --- |
| API `429` responses | Identify the quota reached and follow the indicated retry; increasing the HPA does not raise quotas. |
| API `503` responses | Examine the error code, logs, admission, pools, and PostgreSQL availability. |
| Collector queue near capacity | Check the destination throughput, persistent space, and enqueue failures; do not blindly increase the queue. |
| WAL archiving delayed or failed | Restore the archive and check the recovery chain before considering acknowledged events protected. |
| API CPU limited, pods ready | Examine throttling and node capacity before changing requests, limits, or replicas. |
| PostgreSQL saturated or pool waits | Distinguish CPU, I/O, locks, and SQL plans; more pods can worsen contention. |
| Backlog with PostgreSQL available | Check the number of runnable partitions and recipient responses; its `429`, `503`, or retry delays also limit throughput. |
| Unknown or stale HPA metric | Check maintenance, authenticated scraping, labels, adapter, and freshness; do not replace absence with zero. |
| Additional pods Pending or not Ready | Check cluster resources, Kubernetes events, image, and probes. |
| Replicas still present after a spike | Observe the 300-second rolling window and gradual scale-down before concluding there is a fault. |

## Adjusting with representative load

1. Set your API response-time and end-to-end delivery-delay objectives, as well as expected traffic, destinations, and retention.
2. Replay repeated peaks with representative history. Measure ingestion completion, recipient receipt, and register commit separately; check missing events, retries, and duplicates.
3. Record actually Ready replicas, CPU/throttling, memory, connections, PostgreSQL waits, pools, and network time. Verify that added pods perform work.
4. Change one variable justified by those measurements, then compare with identical load and history. Do not conceal saturation by merely extending timeouts.
5. Check the natural return to the minimum, an update with pod replacement, and recovery after an outage before adopting your settings.
