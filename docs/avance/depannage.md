---
sidebar_position: 8
title: Troubleshooting
description: Start from the symptom you see and find what to check.
---

# Troubleshooting

Start from what you see. Before asking for help, note the time, the organization, the device name and the exact message. Never send keys, provisioning files or conversation content.

## Sign-in and access

### Sign-in is refused after Google or Microsoft

`membership_required` means that the account has not been invited. Invite it in [Members](../administration/membres.md), then try again.

### No invitation or reset e-mail arrives

Check the SMTP server configuration and the spam folder. SSO and LDAP accounts receive no invitation: they sign in directly.

### A menu or a button is missing

The console hides what your role does not allow. Open **My profile → Effective permissions**, then compare with [Roles](../administration/roles.md). Community without a license also hides Roles, LDAP and SSO.

### The console asks for a code again

Sensitive actions need a recent second factor, even in a trusted browser. Enter the code: the console then resumes the action.

### The e-mail domain stays "Waiting for the DNS record"

Compare the published TXT record with the one displayed, name and value included, then wait for DNS propagation. See [SSO](sso.md).

## Devices

### The device does not appear

1. Check that the agent service is running and that the device can reach the public URL.
2. Check that this URL was confirmed in **Administration → Settings** before the download.
3. If the deployment key has changed since the download, download the package again.
4. Check the license device limit.

### The device stays pending

Approve it in **Fleet → Devices**, or review the approval mode in [Shadow AI](../administration/shadow-ai.md#device-approval). Until then it reports nothing and AI access stays closed on it.

### The device is no longer seen

Check that it is switched on and connected, then its status. A revoked device cannot be approved again: delete it, then reinstall the organization package. For a hybrid connection, see [this page](connexion-hybride.md).

### The browser extension is not reported

Open the browser with the managed profile and check that the extension is present and enabled. On Windows, Chrome requires a device joined to Active Directory or Microsoft Entra ID.

## Data

### No conversation appears

1. Widen the period and reset the filters.
2. Check that collection is enabled in the effective policy.
3. Check that the device is approved and the extension active.
4. Send a new message in a covered service, then wait for the next synchronization.

### The text of messages is hidden

The bubble gives the reason: reading not authorized, text not retained or identity not revealed. Text that was not retained cannot be recovered. See [Conversations](../monitoring/conversations.md#what-a-bubble-shows).

### An application is installed but shows no session

Installation does not prove collection. Read the collector status on the [device page](../fleet/postes.md#native-collectors).

### Loading is too long or the result too large

Shorten the period, add a filter, then retry. For periods over 31 days, use [historical requests](../administration/audit.md) when they are enabled.

### Rows are missing from Reports

Small groups are withheld to protect people. See [Reports](../monitoring/reports.md).

## Policies and protection

### A DLP rule has no effect

1. Check that the draft was published: a saved draft changes nothing on devices.
2. Check that the rule is **Active** and that **Inspect data** is ticked.
3. Check who the rule applies to and the selected websites, browsers or applications.
4. Check **Deployment** for the device.

See [Data Loss Prevention](../administration/data-loss-prevention.md).

### A policy change does not reach a device

Check the last seen date, then whether a group or device setting replaces the section. See [Configuration inheritance](../introduction/heritage-configuration.md).

### A paste is refused

The text exceeds the inspection limit or the clipboard has no plain text. Paste in several parts. See [In the browser](../administration/controle-navigateur.md#pasted-text).

### Sending is refused although no rule matches

Protection refuses text it cannot check. Check that the agent is running, then reload the page, in particular after an extension update.

## Server

### The console shows "License required"

Enter a valid license for this instance. See [Settings](../administration/parametres.md#license).

### `/readyz` returns `503`

Storage is not ready. Check PostgreSQL and the migration logs. Do not delete the volumes. See [Docker installation](../installation/docker.md#identify-the-failing-component).

### No agent can be downloaded

The public URL must be confirmed and the deployment key active. If the console reports that no verified release is available, the server administrator must add it.
