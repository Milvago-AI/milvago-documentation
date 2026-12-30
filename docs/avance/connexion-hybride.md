---
sidebar_position: 7
title: Verify the hybrid agent connection
---

# Verify the hybrid agent connection

Use this guide for a **Community or Enterprise pilot in an isolated environment**. The hybrid packages are still being validated. Leave production devices on their approved release.

Opening the console over HTTPS checks the browser’s connection to the console. The agent uses two other HTTPS addresses. Check both before you enroll a device.

## What to check with the network team

| Stage | Expected connection | What to verify |
| --- | --- | --- |
| First enrollment | The agent verifies the server and presents the organization’s deployment key. | Use the enrollment address and a current package for this organization. |
| After enrollment | The agent and server authenticate each other with mutual TLS (mTLS). | Use the operational address. Each device has its own certificate and private key. |

Both connections require TLS 1.3, the hybrid key exchange `X25519MLKEM768` and `TLS_AES_256_GCM_SHA384`. The strict profile rejects a classical-only exchange. The channel certificates use ML-DSA-87. The agent also checks two signatures on each signed policy document, Ed25519 and SLH-DSA. Short proofs for policy refreshes use Ed25519 and ML-DSA-87.

## Run a pilot

1. Ask the administrator who prepared the package for the two HTTPS addresses and ports. Check that the server certificate covers both hostnames. Allow outbound traffic to both addresses. If a proxy is required, use a CONNECT tunnel that preserves the TLS connection to Milvago.
2. On each API instance, check the [channel settings](../installation/variables-environnement.md). Set `MILVAGO_HYBRID_CONFIG` to the absolute path of the private configuration file and `MILVAGO_AGENT_CHANNEL_MODE` to `strict`. With an explicit mode, the API refuses to start if the configuration is missing. Restrict the file to the service account.
3. Install the matching signed package on one test device. In [Devices](../fleet/postes.md), check the organization and approve the expected device if approval is pending. Wait for a new contact after approval. Verify the policy synchronization and check each browser separately.
4. Repeat with a second device. In the isolated pilot, revoke the first device. Confirm that the server refuses its next authenticated request and the second device still synchronizes. An offline device can only learn of a revocation when it reconnects.

The organization has at most one active deployment key. Rotating it invalidates earlier installation files and leaves enrolled devices’ certificates in place. To retire one device, revoke that device. For a lost key or an expired certificate, follow [device recovery](../administration/deploiement.md). [Content key rotation](../administration/confidentialite.md) is a separate operation.

### Check the Enterprise inventory after an upgrade

Before changing versions, choose a test device with a known application from the signed catalog. Check that the device appears under [AI applications](../monitoring/ai-applications.md). Keep the server, bridge and collector on compatible versions, including during a rollback.

The hybrid collector requires both Ed25519 and SLH-DSA signatures on the application catalog. Policy updates can continue while the collector has no compatible catalog. It can still use a previously verified hybrid catalog until it expires. After the upgrade, check for a new observation on the test device. An existing row alone cannot confirm that inventory collection has resumed.

### Check browser policy during a server outage

Before revoking the first test device, use an isolated pilot to check each managed browser profile. Leave the local agent and the extension running throughout the test.

1. Choose two test pages that remain reachable independently of Milvago. After a successful policy sync, confirm that the browser opens the permitted page and blocks the other one as configured.
2. Interrupt only the test device’s connection to the pilot server while the signed policy is still valid. Open both pages again in new tabs several times, including after five minutes if the policy is still valid. Local refreshes cannot extend the signed expiry.
3. Restore the connection. In [Devices](../fleet/postes.md), verify a new contact from the same device, then check for a successful policy sync and repeat both page checks. If either result differs, pause the rollout and check the extension and the local agent.

Test expiry separately in Chromium. Choose a third test page on an AI service covered by the extension and allowed by your policy. Confirm it opens before the outage. Leave the pilot server disconnected until the signed authorization expires. At the next policy check, the extension should block that service. The permitted page outside the covered services should still open. Reconnect and confirm that the original rules apply again after synchronization. If the results differ, pause the rollout.

If an allowed AI service is blocked in Chromium while the device is still checking in, check the connection between the extension and the local agent. A recent device check-in only confirms contact with the server. Open the managed browser profile and confirm that the extension and local agent are from the same edition. Once they reconnect, repeat all three page checks before resuming the rollout.

To test revocation, use a separate test device that you can enroll again. Revocation is permanent for that device identity. Disconnect it while its authorization is valid, revoke it in the console and check the audit log. The device may continue to apply its last signed policy while offline. Reconnect it before the authorization expires. Once the server refuses access and Chromium checks the policy again, both AI test pages should be blocked and the unrelated page should still open.

This checks navigation. Check request inspection separately before relying on it.

### Check Firefox updates

If the Linux or macOS pilot uses the hybrid agent’s local update service, Firefox must support TLS 1.3 with `X25519MLKEM768` and trust the local certificate authority installed for that device. The service refuses classical key exchange. Test each managed Firefox profile before rolling out the package.

In `about:addons`, check that the extension for your edition is active and that its version matches the signed XPI supplied with the package. Check again after restarting Firefox. If the update fails, verify the browser’s TLS policy and the local certificate installation. Keep certificate validation enabled. A recent contact in the console only confirms the agent’s connection to the server.

### Check automatic certificate renewal

When a valid device certificate has seven days or less left, the agent tries to renew it during policy synchronization. Keep the device online and check that it can reach the operational mTLS address.

If the server returns HTTP 503 while preparing the certificate, the agent can continue to use its current certificate until it expires. It waits one hour before the next automatic attempt, even if the agent restarts. Check again after the next policy synchronization once that hour has passed. Keep the device’s protected state and the organization’s deployment key unchanged.

In the [audit log](../administration/audit.md), look for `device.certificate.stage` followed by `device.certificate.activate` for the same device. Confirm that a policy synchronization succeeds after activation. If the certificate expires or the device loses its key, use [device recovery](../administration/deploiement.md).

### Rotate the authority that signs device certificates

Use this procedure for a planned change in the pilot. If you suspect a key compromise, remove trust in the affected issuer immediately and use device recovery. Keep the organization’s deployment key and the server’s TLS root unchanged.

- Prepare a separate ML-DSA-87 authority for the organization. Its certificate must remain valid for more than 30 days. In the organization’s entry, replace `issuer_der` and `issuer_pkcs8` with the new certificate and private key.
- Add a `previous_issuer` object to the same entry. Include only `issuer_der` with the old public certificate in Base64 DER and `retire_at` with an absolute RFC 3339 timestamp in UTC. Choose a deadline within 30 days and no later than the old certificate’s expiry. Keep the old private key out of the configuration.
- Coordinate the restart of all API instances before renewing devices. On each supported agent, run `renew-certificate` with the path to its protected state directory under the service account. Verify a new authenticated policy synchronization on every device. Remove `previous_issuer` and restart all instances once the transition is complete.

The previous authority can verify existing credentials until the deadline. The new authority signs every renewal. A device that misses the deadline needs recovery.

### Rotate the server TLS root

Plan a maintenance window for this pilot. Finish any pending activation or recovery first. Keep the two HTTPS endpoints, the organization, the policy keys and the device certificates unchanged.

- Obtain the old and new SHA-384 fingerprints through a separate trusted channel. Each fingerprint covers the complete DER certificate and has 96 lowercase hexadecimal characters without separators. Use a new ML-DSA-87 key and keep its private part offline.
- Pause agent synchronization. If the agent has a built-in root, prepare the signed build pinned to the new root for this operation. Switch all API instances to the new root and its matching server certificate. An agent that still trusts only the old root will be offline until migrated.
- Run the following command as the service account with access to the device key. Replace each placeholder and pass only the new public DER certificate on standard input.

`agent rotate-server-root STATE_DIR OLD_SHA384 NEW_SHA384 < new-root.der`

Restart the agent. Verify a fresh authenticated policy synchronization and the same device identity. On failure, check the fingerprints, the installed build, the server clock and both HTTPS endpoints. Retry after correcting the cause. Never replace `state.bin` with a backup to undo the change.

## If synchronization stops

| Symptom | Next check |
| --- | --- |
| Console available, enrollment fails | Check the device clock, both DNS names, the certificate chain and the package’s organization. Keep the device’s encrypted state. |
| HTTP 403 on the public agent route | In strict mode the public API refuses agent traffic. Check the package and both dedicated addresses. The `migration` mode keeps the public route available for older agents only during a planned transition. |
| `503 policy_pending` | Let the agent retry. If refusals persist, stagger installations and check the [signing queue and alerts](dimensionnement-postgresql-hpa.md). A retry does not extend the cached policy’s validity. |
| Recent device contact, silent browser | Open the managed browser profile and check the extension for this edition. See [browser checks](../fleet/postes.md). |

For certificate trust, proxy settings and reinstallation checks, see [Agent configuration](agent-configuration.md).
