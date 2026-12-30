---
sidebar_position: 4
title: Privacy
---

# Privacy

## Open the page

In the sidebar, click **Administration**, then **Privacy**. You need `privacy.read` to view the settings and `privacy.manage` to change them. Alias rotation requires `identity.rotate`.

1. Change the relevant settings.
2. Enter a reason of at least 8 characters.
3. Click **Save** and complete MFA verification when requested.
4. Back in the console, verify that the new values are displayed; they are applied without re-entering the fields.

The Privacy screen answers the question "**how far the platform identifies people**". It sets pseudonymization by default, the aggregation of reports, the retention of identity links and the publisher shares. Access requires `privacy.read` ("View privacy settings") or `identity.rotate` ("Renew aliases"); changes require `privacy.manage` ("Manage privacy").

Every change requires a **written reason** of at least 8 characters — "This reason is kept in the audit log." — and a **recent multi-factor authentication**: when it is missing, the server refuses and the console redirects to the verification, then applies the change on return without asking to re-enter it.

![Milvago - Open the page](/img/docs/en/administration-confidentialite-01.png)

## The settings

- **Pseudonymous by default** — shows an alias by default in individual views. An authorized identity reveal can still be possible.
- **Aggregate reports only** — enables aggregate reports and disables individual access to usage.
- **Aggregation threshold** — from 1 to 100: report groups below the distinct-person threshold are hidden.
- **Identity link retention days** — from 7 to 1095 days for the person-to-event association; after that, identity reveal is impossible.
- **Reason for extended retention** — justifies event retention set in Settings beyond 180 days. It is required above that duration and does not change it.
- **OIDC team claim** — the exact OIDC team claim name, not a team name; it distributes reports.

The person-to-event link expires independently of event retention. Event metadata remains available until the organization’s event-retention period ends. Retained text follows the collection retention setting; extending a duration cannot restore information already purged.

:::enterprise

**Enforce for child organizations** — a parent organization can enforce only pseudonymization, aggregate mode, the threshold and identity link retention across its descendants. Sharing and alias rotation remain specific to each organization. The enforced fields are locked in child organizations.

:::

![Milvago - The settings](/img/docs/en/administration-confidentialite-02.png)

## Rotating the aliases

An alias links events from the same person without showing their name. Rotation changes the aliases of **the currently selected organization**, for example after a pseudonymous export has been shared. It does not propagate to child organizations or delete events.

The **alias rotation** recalculates the pseudonyms of all people and revokes the active identity reveals. It requires `identity.rotate`, a written reason, a recent second factor, and carries its own warning: "Recalculate aliases and revoke active reveals. Rotation does not guarantee anonymity; previously exported data and correlations remain possible." The confirmation reads "Aliases recalculated: N. Active reveals revoked."

## Identity lift, elsewhere in the console

Rotation is only one side of the balance: a person with `identity.reveal` can show an identity for 15 minutes from the detail of an event. The reason is mandatory and the action is audited. Once the identity link has expired, the identity can no longer be revealed. See [Reveal an identity](../monitoring/conversations.md#reveal-an-identity).

## Publisher sharing

The **Publisher sharing** panel is visible with `privacy.read` and editable with `privacy.manage`. Each choice is separate:

- **Automatically import the publisher catalogue** — imports the signed catalogue when a connection is configured. This choice appears only for the root organization and applies to the whole instance. It does not send telemetry on its own.
- **Share detector health** — organization-specific consent that shares aggregate detector status by provider and revision, without conversation text.
- **Share fleet counts** — organization-specific consent that shares two numbers: enrolled devices, and devices active in the last 30 days, without device names.

Previews and statuses are reserved for the instance owner.

See [Connect to the publisher service](../avance/service-editeur.md) for server configuration.

## Before enabling the organization vault

Back up the database and test recovery in an isolated environment. Stop older services that can write to the database. Use your secret manager to provide the same `MILVAGO_VAULT_KEY` to the migration service and all server processes. Generate 32 random bytes, encode them in Base64 and keep a separate backup. Never reuse a deployment key or an existing content key.

Keep the wrapping key separate from the keys used for signing, historical reports and the recovery journal. Before retiring a legacy content key, check the retention period for private discovery data and test the oldest backup you still need. The rotation counter alone does not confirm that all retained data can be read without that key.

After activation, the server refuses to start if the wrapping key is missing or incorrect. If this happens, restore the original secret and check access to it before restarting the services. Keep legacy keys available during migration and for older backups.

## Rotate the content encryption key

The **Content encryption key** panel appears when the server uses the organization vault and you have `settings.manage`. Check the selected organization and the current key version. Rotation preserves your deployment key, aliases and enrolled devices.

1. Check that the database backup and a separate backup of the wrapping key are recoverable.
2. Enter a reason of at least eight characters. Select **Rotate content key**. The server requires MFA verified within five minutes and records the reason in the audit log.
3. Refresh the panel. New writes use the new key immediately. The server re-encrypts existing values in batches. The counter shows values changed during this rotation. You can rotate again once processing finishes.

In both Community and Enterprise, if private discovery data still uses an earlier key, run the server migration service again with the same vault key and the original content keys. The service resumes from the last committed batch. Leave the application account’s database permissions unchanged. Refresh the panel after the next maintenance cycle and check that processing has finished. If you shortened retention, check that the scheduled purge has processed older observations before you retire any key.

If progress stalls for ten minutes, check the maintenance and database logs. Keep the previous keys. Recovery requires the matching database, wrapping key and any legacy content keys. Replacing a lost wrapping key with a new one cannot recover the contents.
