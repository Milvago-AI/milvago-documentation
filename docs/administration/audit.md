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

Audit entries cannot be edited. PostgreSQL also refuses deletion before the configured audit-retention period, including when the caller supplies a forged purge date. Deleting an organization removes its own audit entries with its other data.

**Retention** is configured in **Administration > Settings > Organization**, from 730 to 1095 days. The default remains 730 days. Reducing it requires a recent second factor and is audited; the database always enforces the 730-day minimum. Increasing it does not recover entries already purged. To check the retention period, read `audit_retention_days` in `GET /api/settings`.

## Historical requests

When your administrator has enabled historical requests, **Historical requests** appears above the audit table and below Conversations. Availability follows your current permissions: `audit.read` for audit entries, or `events.read` with individual access for Shadow AI event metadata.

If detector health history is also enabled, **Historical requests** appears below **AI inventory** for profiles with `policy.manage` and individual access. It shows retained detector reports and counters for the selected providers. Stored message content, personal identities, and candidate domains are unavailable in these results.

If DLP history is enabled, choose **DLP decisions** under **Historical requests** below **Conversations**. This requires `events.read` and individual access. Filter by device, event, channel, action, transmission, rule, mode, consequence or outcome. Rule filters must match the same decision. Expand a decision count to see the recorded rule revision and its outcome. Inspected text and personal identities are not included. If a page is too large, use more specific filters.

With DLP history enabled, the interactive journal (`GET /api/dlp/decisions`) covers up to the last 31 days within retention. Use a historical request for earlier decisions. When an API response has a `next_cursor`, continue with `before` even if that page has no matching items.

If discovery history is enabled, choose **Discovery events** under **Historical requests** below **AI inventory**. You need both `discovery.read` and `devices.read`, with individual access. You can filter by application, scope, entity, device, or event kind. The page shows retained event metadata and identifiers. It excludes raw evidence and decrypted device names.

If inventory history is enabled, choose **AI inventory** in the same panel. You need `policy.manage`, `discovery.read`, and `devices.read`, with individual access. Choose an interval in UTC, starting at or after the displayed availability date. Results distinguish Web services from native applications and show distinct devices, native instances, observed states, and first and last observations. A provider filter selects Web services only. In Enterprise, additional tool observations require `events.read`. History cannot reconstruct observations that were never collected or were erased.

If conversation history is enabled, choose **Conversations** below the conversation view. This requires `events.read` and individual access. Filter by provider identifier, device UUID, device name or alias, message kind, tool, model, action or attachment presence. Enterprise also supports usage sensitivity. Enter one value per line: values in one field are alternatives and different fields are combined. Select **Regular expression** beside a field for case-insensitive extended expressions, with at most 20 patterns of 200 bytes per field. Use `unknown` for unnamed models. Device expressions match UUIDs. The attachment filter applies to each record, rather than keeping every message in a conversation. Person UUID filters remain available with identity access. The literal metadata search covers provider, tool, model, accessible device names and public actor aliases. To search all accessible metadata, select **Regular expression** beside **Metadata search**. Enter one case-insensitive pattern of at most 100 bytes. It also searches event and device identifiers, public attribution, labels, attachment state and DLP rule, mode, consequence and outcome. Each field is searched separately, so anchors apply to individual values. Other selected filters still apply. Retained message text and protected identity names are excluded. A prepared selection becomes unavailable if an identity association or DLP decision needed to select it expires. Prepare another request to refresh the selection. Opening protected details rechecks the original criteria against current metadata and the currently accessible device name.

**Actor attribution** searches the pseudonymous identifiers used in the interactive view. Enter a pseudonymous person identifier, an `os:` system-account identifier, or `unknown`, one alternative per line; regular expressions must be explicitly selected. This metadata search does not enable opening identity names. Revealed-person filters and protected identities keep their authorization and verification requirements. Expired identity links are treated as `unknown`. Prepared selections stay frozen: prepare another request to refresh them. If an identified association used by a selection expires, that result becomes unavailable. History selected while already anonymous remains readable within business retention. Protected details check the current actor again when opened.

**DLP criteria** also filter historical conversations by rule identifier, mode, consequence and outcome. Each field accepts one literal value or one expression of at most 100 bytes. All DLP criteria must match the same retained decision. Prepared results keep their selection; prepare another request to refresh outcomes that have changed. Protected text, identities and DLP details are checked again when opened. Expired matching evidence makes the result unavailable instead of extending it through an unrelated policy.

**Device name or alias** matches the names available to your current profile. Literal values match the complete name without distinguishing case. Names are resolved when the request is accepted: the request keeps that device selection even if a device is renamed later. Prepare a new request to refresh it. No matching name produces empty results. Name matching supports up to 10,000 retained device records in the organization; use device UUIDs if this limit is exceeded.

Open a ready result and click its message count. Messages are read from newest to oldest, up to 128 at a time; **Next page** continues and **First messages** returns to the first page. Protected text and identities are loaded separately through **Open text** and **Open identity**, when allowed before preparation and still authorized now. They follow the same verification, retention and temporary-display rules described below. A **DLP decisions** button opens the retained detail for that message without inspected text. The detail disappears after at most 30 seconds. If its evidence expires, prepare a new request; an expired decision must not be interpreted as an absence of DLP.

1. Click **New historical request** and choose the data to prepare.
2. Select the start and end dates in UTC. The start is included and the end is excluded. A request can span at most 1,095 days; it cannot recover data already erased or outside the current retention period.
3. For audit or Shadow AI events, optionally enter a literal metadata search. For detector health reports, optionally enter comma-separated provider or device identifiers. Health periods use when the server received the report, in UTC.
4. Click **Prepare results**. The request moves from **Queued** to **Preparing**, then **Ready** or **Failed**. You can continue using the console while it runs.
5. Open a ready request and click **Read page**. Each page is authorized again and reads currently accessible records. Results may change or disappear after a retention change, erasure or loss of access; this is not an immutable archive.

For detector health, expand **Providers** in a result row to read the navigation, prompt and response counters. If a page is too large, prepare a request for fewer providers. Extending the retention period does not bring back expired reports.

Results are available for 24 hours from acceptance. Keep the request identifier and use **Open request** to reopen your own request during that period. The list shows only requests opened during this visit; changing account or organization clears it. A request identifier does not grant access to another account's results.

**Cancel request** stops access to the results. Reserved capacity becomes available after background cleanup, which can take longer than cancellation. If the request limit is reached, wait for cleanup or expiry before retrying.

## Opening retained event text

For Shadow AI events, select **Allow opening retained text** before preparing the request. This option requires `content.read` in the same organization and a recent second factor. In a ready result, click **Open text** on a prompt or response. In pseudonymous mode, the associated identity must also have an active reveal authorization. The text must still be retained; preparing a request does not extend content retention.

Text is loaded only when opened and is displayed for at most 30 seconds, or until you leave the window. Reopen it to check access again. Each successful read is audited. If another verification is required, use **Verify in a new tab**, return to the original tab, click **Refresh session**, and retry. Your search remains in the original tab and is not saved for automatic replay.


## Historical identities and person filters

When identity history is available, select **Allow opening retained identities** for a Shadow AI event request. This requires `identity.reveal`, individual access and recent MFA. An optional list of person UUIDs limits the request to their retained associations. In pseudonymous mode, reveal each selected person through the usual identity controls before preparing or reading the request.

Result pages contain event metadata. Click **Open identity** on a row to load the associated name and operating-system account separately. The identity is displayed temporarily, for at most 30 seconds, and disappears when the window loses focus. Every successful identity disclosure is audited. Expired associations remain unavailable even if the retention period is subsequently increased; an existing request does not preserve a right to read them.

The identity option is unavailable until the administrator has installed the required identity-retention controls. Device identifiers remain available in metadata independently of personal identity disclosure.
