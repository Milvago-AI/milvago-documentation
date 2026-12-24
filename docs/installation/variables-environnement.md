---
sidebar_position: 5
title: Environment variables
---

# Environment variables

All server configuration goes through the environment: the console never reads one and nothing is set at runtime. A missing or invalid variable stops the server with the exact message of the problem — no silent fallback. Required variables also depend on the process role.

## Process roles

`MILVAGO_ROLE` selects the process responsibility. Its default value, `all`, preserves the combined process for existing deployments. In Kubernetes, separate the roles and mount only the secrets needed by each pod.

The installer and the source initializer with `--start` select the compact layout through
`compose.compact.yaml`: one-shot migration, API and separate background workers. The API
receives no `MIGRATION_DATABASE_URL` or `BOOTSTRAP_EMAIL`. Keep this overlay in subsequent
manual Compose commands; a base-file-only command selects the compatibility layout.

| Value | Responsibility | Notes |
| --- | --- | --- |
| `all` | API, maintenance, Enterprise exports, and migrations | compatibility mode; combines the relevant role secrets |
| `migrate` | migrations and initialization | uses `MIGRATION_DATABASE_URL`; runs as a Job before the API |
| `api` | HTTP, console, and agents | receives neither a migration URL nor an initialization identity |
| `exports` | Enterprise exports | serves no console and runs no migration |
| `maintenance` | maintenance work | serves no console and runs no migration |
| `partitions` | Prepare and retire storage partitions | one migration connection; no HTTP listener or encryption keys |
| `projector` | Rebuild presence counters from retained metadata | separate PostgreSQL login; no HTTP listener or content/session keys |

## Required by role

| Variable | Role |
| --- | --- |
| `DATABASE_URL` | runtime PostgreSQL connection |
| `MIGRATION_DATABASE_URL` | database-owner connection for `all`, `migrate` and `partitions`; never give it to the projection worker |
| `PROJECTOR_DATABASE_URL` | dedicated PostgreSQL connection, required only by `projector` |
| `APP_URL` | HTTP or HTTPS origin of the application; HTTPS enables secure cookies |
| `OIDC_ISSUER` | Keycloak issuer (HTTP or HTTPS) |
| `OIDC_CLIENT_ID` / `OIDC_CLIENT_SECRET` | OIDC client of the console |
| `SESSION_KEY` | encryption root of the OIDC session tokens (AES-256-GCM, 32 bytes in standard base64) |
| `CONTENT_KEYS` | roots of the sealed content, format `version:base64` (`1:<32 bytes base64>,2:…`); the highest version seals, earlier ones only open |
| `POLICY_SIGNING_KEY` | Ed25519 seed for signing policies and catalogs (32 bytes in base64) |

`DATABASE_URL` and `CONTENT_KEYS` are required by `all`, `api`, `migrate`, `maintenance` and `exports`. `APP_URL`, OIDC configuration, `SESSION_KEY`, and `POLICY_SIGNING_KEY` are required by the API. `migrate` also requires `APP_URL`, and `maintenance` requires the OIDC issuer. In Milvago Enterprise, `migrate` also requires `OIDC_ISSUER`, unless the MCP server is disabled (`MILVAGO_MCP`). The `exports` role is accepted only in Milvago Enterprise and needs neither console session secrets, nor a migration URL, nor an initialization identity.

The `partitions` process needs only its migration connection. The `projector` process needs only its dedicated connection and role settings: do not mount OIDC, session, content or policy-signing secrets into it. Its database permissions allow metadata reads and derived-state writes; they do not allow source-event changes or reads of retained message content and identities.

The managed stacks provision this login before migration. For an external PostgreSQL deployment, ask the database administrator to run `deploy/postgres-projector.sql` before starting `migrate`. Supply the non-secret psql variables `projector_role` and `database_name`, and supply the credential through the `MILVAGO_PROJECTOR_PASSWORD` environment variable. The script preserves an existing credential and refuses an administrative role, memberships or an incompatible connection limit. In Enterprise, the supplied Compose files set `DB_PROJECTOR_ROLE=milvago_commercial_projector` and use `COMMERCIAL_PROJECTOR_PASSWORD`; Community uses `DB_PROJECTOR_PASSWORD`.

After migration, keep the `projector` service running. Restarting it resumes durable pending work; do not reimport events or reuse a migration credential to resolve a permission error.

:::warning
`SESSION_KEY` and `CONTENT_KEYS` have distinct roles **by design**: the session is disposable (a rotation costs re-logins), the sealed content is durable. A `CONTENT_KEYS` entry equal to `SESSION_KEY` is refused at startup.
:::

## With a default value

| Variable | Default | Role |
| --- | --- | --- |
| `DB_RUNTIME_ROLE` | `milvago_runtime` | PostgreSQL role of the runtime (RLS in Enterprise); format `^[a-z_][a-z0-9_]{0,62}$` |
| `DB_PROJECTOR_ROLE` | `milvago_projector` | restricted PostgreSQL login used by migrations and the projection worker; must differ from `DB_RUNTIME_ROLE` |
| `MILVAGO_PROJECTOR_CONNECTIONS` | `2` | projection connections per process, from 2 to 4; a new login has a global limit of 4 across processes, while an existing valid limit is preserved |
| `STATIC_DIR` | `../console/dist` | console bundle served by the same binary |
| `LISTEN_ADDR` | `:4020` | HTTP listening port |
| `COMMUNITY_ORG_NAME` | `Milvago` | name of the Community organization created at startup |
| `PUBLIC_URL` | value of `APP_URL` | public origin shown to the agents (origin only: no path, no query, no fragment) |
| `OIDC_INTERNAL_URL` | — | OIDC issuer as seen from the internal network, if different |
| `EDITION` | fixed at compile time | must match the compiled composition of the binary, otherwise refused at startup |
| `BOOTSTRAP_EMAIL` | empty | address of the first account, created automatically by `all` or `migrate` ("automatic mode"). Left empty, the [first installation](premiere-installation.md) wizard creates this account instead of an import. |
| `OIDC_ADMIN_CLIENT_ID` / `OIDC_ADMIN_CLIENT_SECRET` | — | required for profile, invitation, directory and SSO operations by the `api` or `all` roles (with an existing Keycloak, grant this service account `manage-identity-providers` and `view-identity-providers`, and give the console client the `basic` scope, which carries `auth_time`), for the [first installation](premiere-installation.md) wizard, and for Keycloak maintenance checks; not required at startup and not used by exports |

## Optional `MILVAGO_*`

| Variable | Effect |
| --- | --- |
| `MILVAGO_INSTALLER_DIRECTORY` | directory of the MSIs and manifests served to the devices; updates are served next to the installers |
| `MILVAGO_UPDATE_PUBLIC_KEY` | verification key of the update manifests (32 bytes base64), separate from the policy signing key |
| `MILVAGO_HYBRID_CONFIG` | Absolute path to the private hybrid channel configuration for the API. Restrict the file to the service account. Use only in an isolated test environment until each target platform has been validated. |
| `MILVAGO_AGENT_CHANNEL_MODE` | With `MILVAGO_HYBRID_CONFIG`, the default is `strict`. Agent requests to the public API receive HTTP 403. Use the dedicated hybrid enrollment address, then the mutual TLS address. Set `strict` explicitly to prevent startup if the configuration is missing. Use `migration` only while older agents need the public API. Both modes require the file. Leaving both variables unset keeps the legacy service. |
| `MILVAGO_PUBLISHER_V2` | Public Ed25519 and SLH-DSA verification keys for the signed packages. Required when the hybrid API serves installers. Use the same trusted value for the server and the agent build. |
| `MILVAGO_PREVIOUS_UPDATE_PUBLIC_KEY` | Previous public release key, only during a planned transition. Requires the active release key and the independent publisher keys. |
| `MILVAGO_VAULT_KEY` | Vault wrapping key shared by the server processes, 32 random bytes in Base64. See [Before enabling the organization vault](../administration/confidentialite.md). |
| `MILVAGO_SETUP_TOKEN` | one-time token of at least 32 characters that opens the [first installation](premiere-installation.md) wizard while `BOOTSTRAP_EMAIL` is empty; the server keeps only its SHA-256 digest, never logged |
| `MILVAGO_SHADOW_METRICS` | closes `GET /api/shadow/metrics` on the instance if `0`/`false`/`off`/`no`; open by default |
| `MILVAGO_MCP` | closes the Enterprise MCP server if `0`/`false`/`off`/`no`; served by default (the absence of the variable is the normal state) |
| `MILVAGO_DEBUG` | opens the detection catalog editor and its write routes if `1`/`true`/`on`/`yes`; publication remains subject to the root Owner and a fresh MFA — this is a noise setting, not a security boundary |
| `MILVAGO_DEMO_READONLY` | refuses every console mutation, whatever the role (unsupervised demo instance); device ingestion remains deliberately out of scope |
| `MILVAGO_DEMO_MCP_KEY` | MCP key displayed on the profile page of a demo instance — kept only if `MILVAGO_DEMO_READONLY` is active: an instance that accepts writes never displays a key it did not serve |
| `MILVAGO_PUBLISHER_URL` + `MILVAGO_PUBLISHER_CREDENTIAL` + `MILVAGO_PUBLISHER_PUBLIC_KEY` | connection to the publisher service: all three values are provided together; see [Connect to the publisher service](../avance/service-editeur.md) |
| `MILVAGO_METRICS_TOKEN` | deliberate token that exposes the metrics route beyond the console |
| `MILVAGO_OTEL_HTTP_HOSTS` | allowed OTLP HTTP hosts, comma-separated; each entry is strictly validated (host only, no user, path, query or fragment) |
| `MILVAGO_EXPORT_CA_FILE` | PEM file (≤ 1 MB) of root authorities for the export destinations; must contain at least one usable certificate |

## Changing the release key in a hybrid test environment

Keep the publisher keys unchanged during this operation. Set `MILVAGO_UPDATE_PUBLIC_KEY` to the new public key. Set `MILVAGO_PREVIOUS_UPDATE_PUBLIC_KEY` to the public key still trusted by older agents. The previous key can only announce the new key until the signed announcement expires. A new release must be signed with the active key. Both documents require the additional publisher signatures.

Check that a pilot device accepts the new version. Remove the previous key after all devices have switched. A device that missed the transition needs a trusted package with the current key. This operation preserves the organization’s deployment key. Keep all private release and publisher keys offline.

On macOS, the privileged installer also checks the release key in its protected local configuration. Plan a trusted replacement package if this key changes. The server requires a separate signed runtime manifest for each Mac architecture. A missing or mismatched proof blocks that update.

## Keycloak features to disable

"Milvago disables the Keycloak features it does not use and that a self-registered client could turn on to obtain tokens without a redirect address: `KC_FEATURES_DISABLED=device-flow,ciba,token-exchange-standard`. An existing identity provider serving Milvago must apply the same setting."

## Check sign-in after upgrading Keycloak

With [Keycloak 26.8.2](https://www.keycloak.org/docs/26.8.2/upgrading/), an existing account with two-factor authentication may receive HTTP 503 after entering a valid password. If Keycloak reports HTTP 401 for a call to its administration API, check the service client before changing any user credentials.

1. In the Keycloak administration console, select the affected realm. Open **Clients**, select `milvago-management` or the service client configured by `OIDC_ADMIN_CLIENT_ID`, then open **Client scopes**.
2. Confirm that this is the confidential service account client with interactive sign-in disabled. Assign the built-in `kc-admin-api` scope as a default for this client only. Leave `milvago-console` and the realm defaults unchanged.
3. Repeat this check in each affected organization realm. If Enterprise creates separate realms, use the matching installer to update `milvago-provisioner` in `master`. Keep its role limited to `create-realm`.
4. Once the service has obtained a new token, sign in from a browser without a trusted device cookie. Enter the second factor, open the audit log, sign out, then sign in again. Check for `session.login` and `session.logout`. Keep two-factor authentication enabled throughout.

## Startup refusals are safeguards

The configuration is validated as a whole: roots of exactly 32 bytes, positive and unique `CONTENT_KEYS` versions, content keys distinct from `SESSION_KEY`, HTTP or HTTPS origins, well-formed OIDC issuer, well-formed database roles. A configuration defect is an error, not a silent substitution by a root of another use.
