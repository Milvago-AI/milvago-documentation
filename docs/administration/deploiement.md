---
sidebar_position: 9
title: Deployment
---

# Deployment

## Open deployment settings

There is no **Deployment** navigation entry. Click **Administration** > **Settings** > **Deployment key**; in Enterprise, you can also use **Administration** > **Organizations** > the relevant organization > **Deployment key**. You need `deployment_keys.read`.

1. Click **Generate a key**, **Rotate**, or **Revoke**, according to the displayed state.
2. Read the warning describing the effect on installers already distributed.
3. Confirm the action.
4. Verify the state and last rotation date in the panel; enrolled devices are unchanged.

This page describes how **devices** are enrolled: the deployment key that authorizes the enrollment, the installation files that deliver it, and what happens to a device after its installation. For the installation of the platform itself (server, database, images), see [Installing the components](../installation/composants.md).

## The deployment key

A deployment key authorizes a device enrollment. In Windows deployments, the key is in a separate provisioning file; the MSI has no organization secret. The current Linux RPM still carries the key. Each device receives its own credentials after enrollment. The panel in [Settings](parametres.md), and on each [organization](organisations.md) page in Enterprise, shows the key state, creation date, last rotation and installation count.

- **Generate a key** or **Rotate**: then download a new Windows ZIP. Previously distributed provisioning files and Linux RPMs can no longer enroll devices. Enrolled devices are unchanged.
- **Revoke**: no new device can enroll until a new key is generated. Enrolled devices are unchanged.

For a large rollout, allow up to **30 installation requests per minute per deployment key** on `POST /v2/install`. Retries count toward that limit. If the server returns HTTP 429, wait until the next minute before retrying with the same provisioning data. The device limit on your license still applies.

## If a device or installation file is lost

| What was exposed? | Action |
| --- | --- |
| One enrolled device | With `devices.revoke`, revoke that device in [Devices](../fleet/postes.md). Rotating the deployment key alone leaves its identity active. |
| A package or provisioning file containing the deployment key | With `deployment_keys.read`, `deployment_keys.revoke` and `deployment_keys.rotate`, select the affected organization and revoke the key to suspend new enrollments, or rotate it to resume with a replacement. Withdraw the old packages from distribution and download new ones before the next installation. |
| Both the device and the installation file | Take both actions. Review recent and pending enrollments in that organization. Revoke any unauthorized devices separately. |

With `audit.read`, open the affected organization’s [audit log](audit.md) and check the action, target and time. Keep keys and provisioning files out of support tickets.

## Downloading the agent

Confirm the **public HTTPS URL** in [Settings](parametres.md), then click **Windows ZIP**. One archive contains the immutable MSI, its matching PowerShell script, this organization's provisioning JSON, and a `README.md` with the installation command. The download requires `installers.download` and `deployment_keys.read`. If your account uses a second factor, the ZIP requires a verification less than 5 minutes old: the console asks for it again when needed, then the ZIP downloads automatically. An API key can never download it; the Linux RPM asks for no new verification. The ZIP and JSON contain a deployment token: protect them until they are deleted or the key is rotated or revoked.

Extract `milvago-windows-package.zip` into a restricted folder. In that folder, run the script as an administrator:

```powershell
powershell.exe -NoProfile -File .\milvago-windows-install.ps1 -MsiPath .\milvago-windows-installer.msi -ProvisionPath .\milvago-provision.json
```

The three paths in the command refer to files inside the ZIP. Keep them together after extraction. The two script parameters are required; running it without them prompts for `MsiPath` and `ProvisionPath`. The included `README.md` repeats the installation steps.

The script checks the MSI against its release hash, verifies the publisher's Authenticode signature when a signing certificate is configured, stages the MSI and JSON with SYSTEM/Administrators access, runs Windows Installer, then removes the staging files. Opening the MSI alone cannot enroll a new device because it contains no organization key. Local packages made before the signing certificate is available have no Authenticode signature; qualify them only in a controlled test environment.

Linux still downloads an organization-specific RPM. Manual and network approval continue to apply after installation. The browser extension must also be distributed.

## After installation

An enrolled device asks for its approval according to the chosen mode, then receives the Shadow AI policy and its following revisions. The agent updates go through signed installers; the screen of a device exposes its update state, and the "Operations" section of [Shadow AI](shadow-ai.md) sets pilot fleet and paused versions when it is open to diagnostics.

:::enterprise

In multi-organization Enterprise, each organization carries **its own** deployment key. The administrator of a parent organization rotates or revokes it from the child's page, without switching to its context — this is the first block of this page.

The Enterprise Docker images embed the immutable MSI, its release-specific deployment script and a signed update manifest. The server serves the same MSI bytes to every organization. The build order, the keys and the check of the served fingerprint belong to the build procedures of the Windows agent.

:::

## Preparing a Mac for mutual TLS

Mutual TLS at first installation is still being validated on macOS. Keep the current package on production devices. For a test package that requires mutual TLS, check that the Mac can reach both HTTPS addresses, one for enrollment and one for the agent service.

Each Mac needs its own random 32-byte secret in the System keychain, under service `ai.milvago.device-key.v1` and account `community` or `commercial` for Enterprise. Restrict access to the authorized installer and service. Never store the organization's deployment key in this entry.

On a new Mac, a test package with automatic setup creates the local secret only if the entry is missing. During a repair or retry, the agent needs access to the original secret. If the keychain is locked or access is denied, check the permissions of the signed agent before retrying. Do not delete or replace the entry. If the secret is lost, follow the device certificate replacement procedure below.

If approval is pending, keep the local installation data. Approve the Mac in **Devices**, then retry the same package on that Mac.

## Replace a device certificate

This action is available on approved devices that already use certificate authentication. It requires `devices.approve` and `devices.revoke` and MFA verified within five minutes. It immediately disables the previous certificate and preserves the device history and the organization’s deployment key.

If the device key is lost or the certificate has expired, first restore access to the operating system’s protected key store. The agent must still have its encrypted state. If the state is missing, revoke the device and enroll it again.

1. On the device, run the agent with `request-recovery <state-directory>`. Keep the private key on the device. Transfer only the public JSON request over an authenticated channel.
2. Open the device details and select **Replace certificate**. Verify the origin and contents of the request directly with the operator. Paste the request, provide a reason, confirm and submit. If MFA is required, submit again after verification.
3. Select **Download certificate**. Within ten minutes of approval, pass the downloaded JSON to the agent on the same device through standard input with `finish-recovery <state-directory>`. Allow time for the agent to activate the certificate before the deadline.

| What happened? | What to do |
| --- | --- |
| You lost the request or the downloaded file | Run `request-recovery` again on the same device to retrieve the same request while its protected key is available. If you lost the response, ask the administrator for the authentic file. Automatic renewal pauses while the agent waits for the response. |
| The connection dropped during activation | Keep the local state and restore the mTLS connection. The agent retries a pending activation. In the [audit log](audit.md), look for `device.certificate.recover` followed by `device.certificate.activate` for the same device. Check that the device synchronizes its policy again. |
| The approval expired before activation | Verify the request again with the operator. Approve the same request again and import only the latest response. |
| The server returns `409 device_state_conflict` on approval | Stop and check the organization, device approval status and current certificate. A previous activation may already have succeeded. Do not edit the JSON or rotate the organization’s deployment key to resolve this conflict. |

To abandon the local request, run `discard-recovery-request <state-directory>`. This leaves any server decision and any activation already staged in place. If the recovery key is lost, restore the protected key store, discard the unusable request and start again. Never approve a discarded request.

## Repair a device using mutual TLS

A certificate-enabled agent needs the current deployment key for its organization and the device’s own certificate to confirm a repair. If the device is still registered, it keeps its identity. A revoked device stays blocked. If the device was deleted, a repair does not register it again automatically. Check the deletion with the administrator before provisioning it again.

Rotating the organization’s deployment key invalidates older installation files. It leaves existing device certificates in place. If a repair cannot be confirmed, check that you have the latest provisioning file, that the certificate is valid and that the agent can reach the mutual TLS endpoint.
