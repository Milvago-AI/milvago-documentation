---
sidebar_position: 2
title: Docker installation
---

# Install Milvago Community

This page covers Milvago Community. For Enterprise, see [Enterprise installation](enterprise.md).

## 1. Prepare the server

Use a Linux server with Internet access, Bash, `curl`, and a `root` account or permission to use `sudo`. The `curl` command must be available before you run the command below.

For shared access, choose the address people will use to open Milvago, such as `https://milvago.example.com`. Configure its DNS and an HTTPS reverse proxy that forwards requests to the Milvago server's private IP address on port **4020**. Allow that connection through the server firewall. The installer configures the application URL; it does not create DNS records or issue your HTTPS certificate.

Make sure the server clock is synchronized, particularly before configuring two-factor authentication.

With installer 1.0.3 and later, an existing Docker command is checked before installing prerequisites or Docker packages. Under WSL, a Docker command found under `/mnt/` is rejected with instructions to enable **Docker Desktop > Settings > Resources > WSL integration** for that distribution. If `docker --version` fails, repair or remove the existing command before retrying. A working Linux Docker command is preserved; missing Docker or Compose can still be installed on supported distributions.

### Production operation

The installed profile runs Keycloak with `start` in production mode behind the HTTPS reverse proxy you provide. Keep the proxy in front of port `4020`, preserve the `Host` header, and send `X-Forwarded-Proto: https`.

Mailpit is disabled in the installed profile. It is available only through the `development-mail` profile for intentional development use; it is not a production mail service. Configure a real SMTP server during setup or later in **Administration > Settings**, then send a test message before relying on member invitations or password-reset email. Without SMTP, those messages are unavailable.

On every installer run, an already-running development Mailpit service is stopped without deleting its captured messages. The installer removes only the factory SMTP configuration (`mail:1025` with `no-reply@milvago.test`); it preserves SMTP settings configured by an operator.

The gateway and development-mail containers run as `65532:65532` with all Linux capabilities dropped; the gateway adds only the capability required to bind its port. Use a dedicated sudo-capable installation account that is not a member of the `docker` group. Keep volume ownership specific to the service that owns each volume. Rootless Docker is not promised by this installation. Docker `userns-remap` is not enabled or qualified yet: test host-network readiness probing and volume ownership before enabling it.

### Backups and recovery

The installer does not yet configure automatic off-site backups or point-in-time recovery. Before relying on an instance for operational data, establish and test a recovery procedure covering PostgreSQL, the identity service and the instance's private configuration and encryption keys. Keep backup copies away from the server and restrict access to the keys.

A persistent Docker volume survives container replacement; it does not protect against loss of its host. PostgreSQL physical recovery restores the entire cluster, including the identity database when it shares that cluster. See [PostgreSQL recovery](https://www.postgresql.org/docs/18/continuous-archiving.html). This can also roll back account changes, sessions and MFA credentials. Keep application traffic stopped until current access revocations and deletion decisions have been reconciled. A successful backup check alone does not establish that recovery is safe.

## 2. Run the installer

```bash
curl -fsSL https://get.milvago.ai | bash
```

No GitHub account, token, or registry login is required. This address serves the latest published installer; each installer pins an exact server version and image digest.

The installer checks the required utilities, including `tar`, `gzip`, and CA certificates. It can install missing prerequisites through `apt-get`, `dnf`, or `yum`, and install Docker Engine and Compose on supported distributions. It may ask for your `sudo` password. This does not guarantee compatibility with every Linux distribution or version.

The server image is public. The installer verifies its cosign signature and checks the Community agent bundle's SHA-256, signed Ed25519 update manifests, and expiration before making agent downloads available.

Each generated release installer also pins the installation helpers and image-verification public key. It checks their contents before using them. An update refreshes these managed files while preserving the base Compose file, PostgreSQL initialization script and existing private configuration. Keep customizations in a separate override; do not edit the managed helpers or replace their verification key.

## 3. Choose local or public access

At the prompt:

```text
Milvago public URL [http://localhost:4020]:
```

For shared access, enter the full public address:

```text
https://milvago.example.com
```

The `https://` or `http://` prefix is required. You may include a port, but no path, query string, or fragment. An invalid URL stops the installer with an explanatory message. It does not add a protocol automatically. This public mode binds the gateway to the host network on port `4020`; keep the HTTPS reverse proxy in front of it.

Leave the prompt blank for a local installation. It uses `http://localhost:4020` and binds port `4020` only to `127.0.0.1`. An explicit `http://localhost:4020` or `http://127.0.0.1:4020` selects the same local mode. Local mode opens no additional host ports; the application and identity service remain internal.

Open a local installation in a browser on the server itself. From another computer, create an SSH tunnel first, then open `http://localhost:4020` locally:

```bash
ssh -L 4020:127.0.0.1:4020 user@server
```

The prompt reads from the terminal even when the script is piped into Bash. If there is no controlling terminal and no URL was supplied, the installer selects local mode.

### Provide the URL directly

To skip the URL prompt, supply it to Bash in the same command:

```bash
curl -fsSL https://get.milvago.ai | MILVAGO_PUBLIC_URL=https://milvago.example.com bash
```

Replace the example address with your own. The same validation applies. This skips the URL question; it does not suppress any required `sudo` authentication. Without a terminal, `MILVAGO_PUBLIC_URL` is required.

For non-interactive local installation, set the variable to an empty value:

```bash
curl -fsSL https://get.milvago.ai | MILVAGO_PUBLIC_URL='' bash
```

The localhost default is available starting with installer version `1.0.2`.

On a later run, the installer preserves the configured URL. It stops if a supplied URL, including a switch between local and public mode, conflicts with it; change it in **Administration > Settings** instead.

## 4. Complete setup

When installation finishes:

1. Open the URL printed by the installer.
2. Read `MILVAGO_SETUP_TOKEN` from the private `.env` file at the path printed by the installer. A fresh installation normally uses `$HOME/milvago-community`. When run from an existing Milvago checkout, the installer can use that directory. An absolute path in `MILVAGO_DIR` takes precedence.
3. Enter this setup token in the browser wizard and complete the configuration, including creation of the administrator account. This is a Milvago setup token, not a GitHub token.
4. Follow [Install the components](composants.md) to enroll your first device.

Keep the `.env` file private: it contains the instance's generated secrets.

## Install a specific version

To choose a release explicitly and verify its downloaded files before execution, use its exact version URL. For server **1.0.5**, which uses Community agent and extension **0.6.4**:

```bash
mkdir -p milvago-install && cd milvago-install
release_url=https://github.com/Milvago-AI/milvago-server/releases/download/v1.0.5
curl -fLO "$release_url/install-private.sh"
curl -fLO "$release_url/SHA256SUMS"
curl -fLO "$release_url/release.json"
sha256sum --check SHA256SUMS
bash install-private.sh
```

Run the installer only if both checksum checks report `OK`. The filename `install-private.sh` is historical; these downloads require no GitHub credentials.

## Updating an existing installation

The installer and source initialization with `--start` use the compact process layout.
The API, maintenance, presence projection and partition maintenance run separately;
Enterprise also has its export process. A one-shot `migrate` service prepares storage and
initializes the instance before the API starts. The API has no migration credential.
PostgreSQL and Keycloak must become healthy before initialization proceeds.

The managed profile stores Keycloak in a separate PostgreSQL cluster. During an update, the installer stops the application, identity service and storage workers before preparing or transferring identity data, then verifies that step before starting Keycloak. Preserve the `database`, `identity-database` and `identity-state` volumes together with the instance’s private configuration and encryption keys. If identity preparation fails, keep traffic closed, correct the cause and rerun the same installer. Do not delete these volumes or bypass the identity check.

For manual Compose operations, include `compose.compact.yaml` after the base file and
before the generated private override. Preserve the same environment file. The installer
manages the compact overlay; keep customizations in a separate override file. If migration
fails, inspect the `migrate` service logs, correct the cause and rerun the same installer
or initialization command. Committed checkpoints and database volumes must be retained.

This layout runs on one host. With one API and the supplied worker and identity pool limits,
reserve 67 PostgreSQL connection slots for Community or 71 for Enterprise, including the
operator and startup allowances. Adding replicas or overlapping replacements requires a
new connection budget; these counts do not establish a supported fleet size.

Schedule a maintenance window. The installer and the local initialization command with `--start` drain the old API and storage workers before provisioning the projection login and starting the new version. Existing session keys, content keys, identity configuration and database volumes are preserved. Missing projection credentials are generated separately; existing projection credentials are not rotated.

Storage preparation can take longer than an ordinary restart. Migration has a 30-minute deadline, and the managed installer waits for that phase before reporting readiness. If startup reaches its deadline, inspect the migration logs and restart the same configuration; committed migration checkpoints are retained. Bring all API and storage processes to the same release before reopening traffic.

If database-role validation fails, correct that role or the supplied credential and rerun the update. Do not delete the database volume or give the projection worker a database-owner credential. For external PostgreSQL, have the database administrator perform the role-provisioning step described under [Environment variables](variables-environnement.md).

Use `/health/live` to check that the application process is alive and `/readyz` to check storage readiness. When projection is configured, readiness also checks its required database structures and indexes. If `/readyz` returns `503` after database maintenance, inspect PostgreSQL and migration logs, then follow the update procedure above to rerun migration with the matching release. Preserve database volumes and existing credentials.

### Identify the failing component

- If `/health/live` responds but `/readyz` returns `503`, the process is running but storage is not ready. Check the migration result and PostgreSQL availability before reopening traffic; preserve the database and migration state.
- In Enterprise, a successful readiness check does not activate the license. A business route returning `402 license_required` requires a valid Enterprise license for this instance, entered through setup or **Administration > Settings > License**.
- A gateway `504` means that it did not receive an upstream response in time. From the private service network, compare the API response with the gateway response. If the API responds normally, inspect the proxy's upstream address and connectivity. If it is also slow, inspect PostgreSQL waits, storage latency and API admission before increasing timeouts.

## Enable optional history sources

If you already use historical requests with the compact layout and `compose.historical.yaml`, enable the sources you need in that profile’s environment file. All five options are off by default and can be enabled independently.

- `MILVAGO_HISTORICAL_HEALTH=true` for detector health reports.
- `MILVAGO_HISTORICAL_DLP=true` for DLP decisions.
- `MILVAGO_HISTORICAL_DISCOVERY=true` for discovery events.
- `MILVAGO_HISTORICAL_INVENTORY=true` for AI inventory.
- `MILVAGO_HISTORICAL_CONVERSATIONS=true` for conversation history.

Use the same release and environment file for the API, migration jobs and all historical workers. The historical profile runs `schema-migrate` to prepare storage before `migrate` initializes the instance. Wait for both jobs to succeed before restarting the API, `historical-worker`, `historical-maintenance` and `identity-maintenance`. If either job fails, keep traffic stopped, inspect its logs and retry the same configuration. Preserve the database volumes and the historical profile’s separate keys and credentials. The API still uses its restricted database login.

Schedule the discovery migration during a maintenance window. It takes database locks on the partitioned discovery journal while recording admission provenance.

The historical worker, historical cleanup and identity-retention maintenance each use one PostgreSQL connection. Include all three in the compact layout’s connection budget. The identity-maintenance process has no identity or content decryption keys. See [Historical requests](../administration/audit.md) for the console and access rules.

`HISTORICAL_JOB_RESERVATION_BYTES` sets the logical storage budget reserved by each new historical request. It defaults to 16 MiB (`16777216`) and accepts an integer from 1 MiB to 64 GiB, within the actor, organization, and global limits already configured for the historical profile. For example, `268435456` reserves 256 MiB per request. This does not allocate that amount of RAM. Allow additional disk space for indexes, WAL, and backups; the logical quota does not measure total disk usage. Increasing this value does not raise the stored profile limits and can reduce the number of requests admitted concurrently.
