---
sidebar_position: 6
title: Audit log
---

# Audit log

## Open the page

In the sidebar, click **Administration**, then **Audit log**. You need `audit.read`.

1. Click **Refresh**.
2. Verify that the table reloads, or that it reports no entries are visible.

The audit log answers the question "**who did what**" on the platform. It traces the administrative actions: role change, access removal, policy change, device deletion, key rotation, privacy change — the latter with the written reason that authorized it, shown in the **Reason** column.

Access requires the `audit.read` permission — among the built-in roles, only the Owner carries it; without it, the screen shows "Owner access required".

## The table

Select the affected organization and refresh the log. It shows up to 200 actions, most recent first. Compare **Date**, **Actor**, **Action** and **Target**. **Reason** appears when the action includes a written explanation, such as a certificate replacement. An older action can fall outside this list while still being retained.

| Action | What it confirms |
| --- | --- |
| `deployment_key.rotate` | Deployment key created or replaced |
| `deployment_key.revoke` | Deployment key revoked |
| `device.revoked` | Device revoked |
| `device.certificate.stage` | Certificate prepared for enrollment or renewal. Check for activation on the same device. |
| `device.certificate.recover` | Replacement certificate issued. Confirm that the device reconnects. |
| `device.certificate.activate` | Device certificate activated on the server. Check the next policy synchronization. |
| `privacy.content_key.rotated` | New content key activated |
| `vault.discovery.rewrapped` | A batch of private discovery data migrated |
| `vault.migration.complete` | Vault migration finished for the key version in **Target** |

![Milvago - The table](/img/docs/en/administration-audit-01.png)

## Audit retention

The database prevents edits to existing entries. For an active organization, scheduled cleanup removes entries only after the configured retention period. In Enterprise, deleting an organization also removes its log.

To check the retention period, read `audit_retention_days` in `GET /api/settings`. The default is 730 days. The settings API accepts 730 to 1095 days with `settings.manage`. Shortening retention requires a signed-in person and recent MFA.
