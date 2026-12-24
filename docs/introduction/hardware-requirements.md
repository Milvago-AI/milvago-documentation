---
sidebar_position: 2
title: Hardware Requirements
---

# Hardware Requirements

This page presents the components and resources to plan for when deploying Milvago Community or Enterprise. Sizing depends on the number of active endpoints, event volume, retained content, and its retention period.

## Server platform

| Element | Deployment requirement |
| --- | --- |
| Host | Linux x86-64 physical machine or virtual machine, with a Linux container engine |
| Application | Milvago image matching your edition; the Go server also serves the web console |
| Database | PostgreSQL, with persistent SSD storage and backups on separate storage |
| Identity | Keycloak, with a dedicated database, public URL, and TLS certificate |
| Access | DNS names and HTTPS for Milvago and the identity provider |
| Temporary storage | Writable directory for preparing installers and updates |

The Community and local Enterprise Compose files specify **PostgreSQL 19.0** and **Keycloak 26.8.3-0**. Check the versions in your release and image availability for your processor, especially on ARM64.

If you already use PostgreSQL 18, plan a [major version upgrade](https://www.postgresql.org/docs/19/upgrading.html) for the application and identity databases. Test the backups and restore procedure separately before switching images. Never start PostgreSQL 19 directly on a PostgreSQL 18 data directory.

Milvago does not host a language model: **no GPU or AI accelerator is required**. The console is integrated into the server and requires no Node.js service in production. Target systems for Enterprise exports, such as an OTLP collector or SIEM, must be sized separately.

## Sizing CPU and memory

Size **Milvago, PostgreSQL, and Keycloak** together, as well as the host system and container engine. These services can share one machine or be hosted separately.

For a single host running all three services, these figures are indicative starting points:

| Environment | vCPU | RAM | Disk capacity |
| --- | ---: | ---: | ---: |
| Lab | 1 | 2 GB | 50 GB |
| Production (fewer than 1,000 endpoints) | 2 | 4 GB | 150 GB |
| Production (1,000 endpoints or more) | 4 | 8 GB | 300 GB |

Adjust these figures to the number of events sent by each endpoint, ingestion peaks, and the retention period. The disk figures describe capacity; use persistent SSD storage for PostgreSQL as specified below.

For 8,000 endpoints, determine CPU, memory and storage from the sustained event and technical-report rates, concurrent console use and retained payloads. The starting points above do not size the workload described below.

| Component | Factors to consider |
| --- | --- |
| Milvago | Event throughput, simultaneous endpoint synchronisations, consultations, reports, and enabled exports |
| PostgreSQL | Retained volume, indexes, searches, concurrent writes, purges, and backups |
| Keycloak | Concurrent sign-ins, session renewals, and identity integrations |

Reserve memory separately for PostgreSQL, the Go services, Keycloak, the reverse proxy and the host. Include projection, maintenance, backup and restore processes in that budget.

`work_mem` applies to query operations, including parallel workers. Budget concurrent sorts and hashes together with shared buffers and maintenance. See [PostgreSQL memory settings](https://www.postgresql.org/docs/18/runtime-config-resource.html).

For each PostgreSQL instance, add the maximum connections of every application pool and worker, then leave capacity for maintenance, backup and administration. The [PostgreSQL sizing guide](../avance/dimensionnement-postgresql-hpa.md) describes the supplied settings and restricted monitoring interface.

Set capacity from a representative load for your deployment, then retain headroom for activity peaks, restarts, and maintenance. Measure repeated bursts with representative history, covering ingestion and export delivery; monitor CPU, PostgreSQL waits, and pools before changing resources or replicas. Endpoint count alone is insufficient: frequency of use and retained content directly affect requirements.

The [Keycloak sizing guide](https://www.keycloak.org/high-availability/single-cluster/concepts-memory-and-cpu-sizing) complements this assessment for the identity service. Resources for building images and agents must be planned separately from operating resources.

## Short load test with 8,000 endpoints

A three-minute Docker Desktop test used 8,000 simulated endpoints in one organization with 512,000 business events preloaded. The test limited PostgreSQL to 14 vCPUs and 8 GiB of RAM. The Go process, which hosted the API, projection workers, and load generator, had a limit of 10 vCPUs and 3 GiB. The API pools allowed 16 control, 8 ingestion, and 4 console connections.

The test processed 278 business events per second alongside 1,600 heartbeats per second, health reports and policy checks every 30 seconds per endpoint, and detection catalogue requests every 60 seconds. A total of 100 simulated console sessions made 10 requests per second combined. All 1,800 console requests succeeded. The highest console p95 was 506 ms and the highest p99 was 544 ms. All 48,000 health reports became visible less than five seconds after acknowledgement.

The load used business metadata, with content collection disabled during measurement. Use these figures as a reference for the measured test. Validate sustained load, historical data, recovery bursts, concurrent sign-ins and storage growth before using the configuration to size a real deployment.

The three resource samples collected during the short load showed up to about 8 GiB of PostgreSQL memory and 0.59 GiB for the Go process. The test data volume reached 6.0 GiB during the full run. In a separate cold-read test with 4,096,000 preloaded events, PostgreSQL reached its 8 GiB limit and the test volume reached 16.8 GiB. These footprints apply to the two test datasets and their storage path.

### Five-minute Enterprise test with a larger history

The November 30, 2026 Enterprise test used isolated HTTP handlers, synthetic credentials, schema `2026110563`, 4,096,000 preloaded business events, 8,000 simulated endpoints and 100 console sessions. PostgreSQL had an 18-vCPU limit. The API pools allowed 16 control, 12 ingestion and 4 read connections. The generator sent 83,400 business events, 480,000 heartbeats, 80,000 health reports, 80,000 policy requests and 40,000 catalogue requests. The database ended with 4,179,400 facts and the same number of receipts. Across 3,000 console reads, the highest p95 was 644 ms and the highest p99 was 783 ms.

On this configuration the threefold peak stopped after 15.07 seconds when the oldest pending Shadow update exceeded five seconds. The replay test stopped after 18.33 seconds when the generator queue filled. This result supports comparison at nominal load. Peak handling, replay capacity and sustained hardware sizing remain open for this version.

A second build on the same schema added an index for health-report deletion. On that build, the nominal run stopped after 36.97 seconds with seven missed requests and a full generator queue. At peak load, the oldest pending Shadow update reached 5.335 seconds. The replay run stopped after 15.73 seconds with three missed requests. Sustained capacity for 8,000 endpoints has yet to be demonstrated on this build.

On December 1, the build with the DLP retention fix completed the five-minute nominal test at 278 business events per second. Each of the 83,400 events had a matching receipt. Across 3,000 console reads, the highest per-route p95 was 764 ms and the highest p99 was 906 ms. Over 299 seconds of traffic, PostgreSQL used an average of 12.33 CPU cores. The API and synthetic load generator shared a container that averaged 7.24 cores.

At peak load, the oldest pending Shadow update reached 5.413 seconds, and the test stopped after 10.92 seconds. The catch-up run stopped after 9.78 seconds when the HTTP inventory check timed out while verifying visibility after acknowledgement. Sustained capacity remains unverified.

## Storage and retention

Plan persistent SSD storage for PostgreSQL. Its volume must cover application data, indexes, transaction logs (WAL), identity data, and the space needed for maintenance.

To estimate event volume, use the following formula:

**Active endpoints × events per endpoint per day × retention days × average database-stored size of an event.** The size of a transmitted OTLP message is distinct from this formula; it represents neither stored volume nor PostgreSQL growth.

Add retained content, inventories, audits, and indexes if they are not already included in that average size. Events and content can have different retention periods. Also plan space for images, installers, and operational logs.

Backups require separate storage and a verified restoration procedure. Keep free space for migrations and write peaks; purging data does not necessarily immediately reduce PostgreSQL volume size.

For example, 8,000 endpoints sending 1,000 events per day produce the following volumes. The content column illustrates a retained encrypted payload of 4 KiB for every event:

| Retention | Events | Encrypted content payload alone |
| --- | ---: | ---: |
| 30 days | 240 million | About 0.98 TB |
| 365 days | 2.92 billion | About 11.96 TB |
| 1,095 days | 8.76 billion | About 35.88 TB |

Here, 1 KiB is 1,024 bytes and 1 TB is 1,000,000,000,000 bytes. Adjust the content estimate to the actual collection settings, proportion of events with content, encrypted size and content retention. Measure compression on the stored encrypted data before including any saving.

Count detector health reports and inventory observations separately, using the actual number of active browsers and reporting frequency. Include reports without observations, their receipts, audit records and derived views. Increasing retention preserves eligible data already collected; it does not enable text collection or recreate deleted data.

The starting disk figures above do not size this workload. Measure stored bytes per event, include every index and replica, and budget WAL and separate backups. Include the projection worker in CPU and memory planning; it uses a separate, bounded database pool.

A storage test inserted 100,000 business events. Event metadata, receipts and their indexes grew by an average of 1,628 bytes per event on Community and 2,055 bytes on Enterprise. A separate sample of 10,000 encrypted prompts with 1 KiB of text added an average of 1,726 bytes per prompt on both editions.

At those rates, 240 million events would require about 391 GB on Community or 493 GB on Enterprise for metadata and receipts. Retaining a comparable prompt for every event would bring those estimates to 805 GB and 907 GB respectively (decimal GB). Budget projections, other event families, WAL, maintenance and backups separately.

## Storage throughput and headroom

Measure read and write throughput, IOPS and latency on the intended storage while ingestion, console reads, checkpoints, autovacuum and backups run together. Include backup destination writes and restoration separately when they share the host or storage path.

PostgreSQL I/O counters do not distinguish reads served by the operating-system cache from physical disk reads. Compare counter changes over the same interval and account for resets. See [PostgreSQL statistics](https://www.postgresql.org/docs/18/monitoring-stats.html).

Budget data, WAL, backups and maintenance space separately. Keep `fsync=on`, `full_page_writes=on` and `synchronous_commit=on`. WAL can exceed `max_wal_size` with delayed archiving or retained replication slots. See [WAL settings](https://www.postgresql.org/docs/18/runtime-config-wal.html).

A Docker Desktop or virtual-machine measurement describes that storage and cache path. Validate the intended production host with representative history and payloads before treating its CPU, RAM or disk resources as sufficient. Concurrent sign-ins, TLS, enabled exports and collection settings also affect the result.

## Docker deployment

For a production installation, configure TLS, DNS names, the SMTP relay, secrets, and persistent volumes. The supplied Compose file starts Keycloak in production mode (`start`) and provides a test mail server. Connect a production SMTP relay before going live.

## Endpoints equipped with the agent

Installation packages target **Windows x64** and **Linux x86_64**. The browser matrix and Windows/Linux service modes are detailed in [Technical architecture](architecture.md).

Plan space for binaries, local state, logs, and coexistence of the old and new version during an update. Endpoint memory requirements also include the browser and its extension. In Enterprise, account for enabled collection and filtering services.

The main offline queue defaults to **10,000 events and 8 MiB serialised**. It combines legacy and Shadow AI events; this limit does not apply to all agent memory or storage. The browser SYSTEM fallback cache remains separate, with its own limits of 1,000 events or health batches and 8 MiB. The four thresholds `queue.max_events`, `queue.max_size_mb`, `logging.max_file_mb`, and `logging.retained_files` can be adjusted in `milvago.toml`; by default, logs use one current file and five archives, rotating at 10 MiB. See [agent configuration](../avance/agent-configuration.md).

## Network and operational preparation

Endpoints must be able to reach Milvago's HTTPS URL. Browsers used for the console must also reach the identity provider. Plan DNS resolution and time synchronisation; keep PostgreSQL on a private network. Connections and ports are detailed in [Technical architecture](architecture.md).

Estimate incoming event payload bandwidth as **events per second × average transmitted bytes per event × 8** in bits per second. For example, 8 million events over eight active hours is about 278 events/s; at 1 KiB transmitted per event, event payloads alone require about 2.28 Mbit/s.

Add heartbeats, detector reports, HTTP/TLS overhead, responses, console use, exports, backups and update downloads on each affected link. Use transmitted bytes for the network budget and stored encrypted bytes for storage. Include event replay after an outage as well as ordinary traffic. Stage deployments across large fleets to limit transfer peaks.

Before production, check response times, storage growth, purge operations, backup restoration, and recovery after an outage. Use these results to adjust your environment's resources and monitoring thresholds.


For an existing 18.x cluster, read the [PostgreSQL 18.7 upgrade guidance](https://www.postgresql.org/docs/18/release-18-7.html#RELEASE-18-7-MIGRATION) before updating.
