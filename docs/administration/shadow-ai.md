---
sidebar_position: 3
title: Shadow AI
---

# Shadow AI

**Data and protection** groups collection, enrollment and management topics before **AI tool access**. Select a topic without losing the current draft.

## Open the page

Open **Administration → Shadow AI** with `policy.read`; changes require `policy.manage`. Choose a topic, edit the relevant fields and click **Save changes**. Switching topics keeps the policy draft; saving applies all changes in that draft. Platform discovery has its own save action.

This screen manages enrollment, collection and AI service access. Protected phrases, uploads, masking and replacements are configured in [Data Loss Prevention](data-loss-prevention.md).

Saved policies are signed and revised. Installations receive the new revision at synchronization; saved configuration and effective component availability remain distinct.

## The sections

| Group | Topic | Purpose |
| --- | --- | --- |
| **Data & protection** | **Enrollment & collection** | Which devices may report, and what is collected |
| | **Usage sensitivity** (Enterprise) | Which detected data marks a usage as sensitive |
| | **AI platforms** | Platforms named in Discovery and, in Enterprise, platform blocking |
| | **AI governance** | [Authorizations by device](ai-governance.md); requires `governance.read` |
| **AI access** | **Websites** | Observe, block or redirect the covered services |
| | **Installed applications** (Enterprise) | Observe or filter native AI applications |
| | **Browser extensions** (Enterprise) | [Block AI browser extensions](extensions-navigateur.md) |
| | **Model controls** (Enterprise) | Allow or deny models |

To choose between these controls, see [Control access to AI](controle-acces-ia.md).

## Enrollment & collection

### Device approval

"Choose how a new installation receives permission to report." Three modes:

- **Manual approval** — every installed device appears as pending and reports nothing until approved in Devices.
- **Automatic approval** — the device reports as soon as it enrolls.
- **Allowed networks and domains** — a list of rules, up to 50 (**Add rule** / **Delete rule**). Each rule carries a required **Network (CIDR)** and an optional **Machine domain (optional)**. A device is approved automatically when its connecting address, as seen by the server, is inside a rule's network and, when the rule names a domain, the machine declared that domain at enrollment.

  A request received behind a reverse proxy, an Ingress or a Gateway — carrying a `Forwarded`, `X-Forwarded-For` or `X-Real-IP` header — is never approved by network: the device waits for manual approval in Devices. Behind such an intermediary, use manual or automatic approval instead.

  Declared domains: an Active Directory DNS domain (Windows joined to an AD), an Entra ID tenant ID (Windows joined to Entra), or a Linux Kerberos realm (`realm join`, `default_realm` from `/etc/krb5.conf`). Matching is case-insensitive and exact, with no partial or suffix match.

  A domain never approves on its own: a rule always requires a CIDR, since the domain is declared by the machine itself and the server cannot verify it — someone holding the organization's installer on a machine outside the fleet could declare any domain. Rules written before this version (a plain network list) keep working as rules without a domain. Agents older than version 0.5.45 declare no domain: only domainless rules can approve them.

This section exists only at the organization level: neither a group nor a device redefines enrollment.

### Browser collection

- **Enable collection** — the usage in the browser. Devices stop collecting when they receive the updated policy.
- **Retain request and response text** — "Off by default. Enabling requires a second factor verified moments ago, never an API key. Reading requires a separate permission." The console then redirects to the second-factor verification and replays the change on return. Text retention is bounded by "Text retention (days)", from 1 to 1095. Turning content off stops new collection and removes queued text at the next policy refresh; it does not delete the metadata already received.
- **Retain submitted file names** — "Names only, never contents." They are collected where a file actually enters the composer — selection, drop, paste; a file added through a path the page does not expose stays invisible.
- **Restored values in AI answers (hours)** — when a rule masks a value before sending, the AI receives a label such as `[IBAN]`. Once its answer is complete, the person sees their own value again in place of that label, highlighted. Hovering over it explains that Milvago secured the information and offers **Copy the value**. The value stays in the memory of the browser, for 24 hours at most, and is erased when the browser closes; it is never sent to the AI or to Milvago. Set a shorter duration, or 0 to turn this off. This setting follows the usual inheritance: organization, group, then device. The site's own copy button still copies the label.

Text retention is counted from the event date. A delayed event can therefore be accepted as metadata while its text has already expired.

If you turn off browser collection while a device is offline, its first upload after reconnecting can still contain text or file names allowed by its previous policy. If collection is still paused, the server rejects that batch. The agent then removes the text and file names from its queue. When you enable collection again, the agent can send the remaining event metadata under the same enrollment. Resuming collection does not restore the discarded text or file names.

To pause DLP reporting as well, open **Data Loss Prevention**, clear **Report DLP decisions**, then select **Save policy**. See [Agent configuration](../avance/agent-configuration.md) for queue limits.

The section description carries the edition limit: "Community connects the extension to the open Rust bridge. Local application conversations remain an Enterprise capability."

The **Purge** button next to **Retain request and response text** opens a dialog to choose a cutoff date and confirm permanent deletion of older retained text. It is available with the right to purge content (`content.purge`, owner by default) and requires a recently verified second factor. Event metadata is kept.

## Websites

"The catalog and allowed domains come from the server. An enabled service does not imply exhaustive interface coverage." Each covered service carries:

- an activation switch;
- its domains, displayed as the catalog declares them;
- a **behavior**: Observe, Block, Redirect;
- when redirecting, a mandatory **redirect destination**.

:::enterprise

The Community package builds only the ChatGPT and Claude adapters: its factory catalog and its execution never name the other services. Enterprise covers nine providers — ChatGPT, Claude, Mistral Vibe, Copilot, Gemini, NotebookLM, DeepSeek, Perplexity, Grok.

### Model controls

In Enterprise, open the dedicated **Model controls** topic under **AI access**. "Service restrictions take precedence. These rules refine allowed or denied models for each platform." Each platform, per channel (Browser or Local application), carries a rule — "No restriction", "Allow all except listed", "Deny all except listed" — and, where applicable, a list of up to 100 model identifiers, one per line. "Unverifiable Unknown or Auto models are blocked while a restriction is active."

In the updated Enterprise extension for managed Chrome and Firefox, denying `example-pro` also blocks `EXAMPLE-PRO`, `example-pro-latest`, `example-pro-0613` and `example-pro-2026-12-21`. A suffix made of digits and hyphens must contain at least one digit. Add `example-pro-mini` separately to block it. An allowlist requires an exact match, including case.

For Gemini in a managed Chromium browser or Firefox, enter `gemini-auto` exactly to let users choose automatic routing with an allowlist, or to block that choice with a denylist. This identifier lets Gemini choose the underlying model. To require a specific model, list only the model identifiers you approve in the allowlist. An unlisted automatic choice is blocked while either restriction is active.

An "Applied device status" table lists, per device and platform, the state (Needs update, Pending, Applied, Unavailable), the expected revision and any reason: "Saved rules remain distinct from revisions actually applied." The device appears there under its real name for a reader holding `devices.read` outside aggregate-only reporting; other readers see the device alias. In aggregate-only reporting, the table only counts devices per platform, channel and state, without naming a device. Observing the name of the model that answered remains open to both editions; the decision to allow or deny a model is Enterprise.

Use **Next** and **Previous** to inspect further devices. A page with no model restrictions describes only those devices. In aggregate-only reporting, counts cover the whole fleet before the privacy threshold is applied.

System-level confinement (WFP on Windows, SELinux on Linux) only covers registered executables at their installed path. A copy of the executable placed elsewhere is not confined.

:::


## Usage sensitivity {/* #usage-sensitivity */}

:::enterprise

Choose which detected categories mark an event as sensitive in Conversations, the Cartography and exports.

1. Under **Browser usage sensitivity**, check the categories for AI websites.
2. Under **Local application sensitivity**, check those for installed applications.
3. To use **Medical data**, enter your words under **Medical terms**: one term per line, at most 100, 60 characters each. An empty list detects nothing.
4. Select **Save changes**.

![Milvago - Usage sensitivity](/img/docs/en/administration-shadow-ai-07.png)

This setting only classifies: it neither blocks nor masks anything. To protect the data, use [Data Loss Prevention](data-loss-prevention.md). The change applies to events received afterwards; earlier events keep their classification. A group or a device can have its own choice.

:::

## AI platforms

In Community, a short message below the presence notice explains: “With Milvago Enterprise, you can block access to these AI platform URLs.”

This section is set **at the organization level**: Discovery is read there, and the platforms it is allowed to name are chosen there. It carries these distinct settings:

- **Discover candidate domains** — "When enabled, request bodies are inspected locally in memory to detect structural signals. They are not retained by discovery." The switch writes to the privacy settings: it requires `privacy.manage`, a fresh MFA and a written reason of at least 8 characters, kept in the audit log. Off by default, the Discovery screen stays empty with the notice that refers here.
- **The list of known platforms** — grouped by category (General assistants, Coding assistants, Multi-model aggregators…), with search and the count "Platforms: N · hidden from Discovery: N". Unchecking a platform **hides it from Discovery**: "Presence only: these platforms are reported as reached, and nothing is read from their pages. Hiding one keeps recording the visits and removes it from Discovery, so showing it again brings its history back." Hiding does not traverse the signed catalog: it is a reading choice, not a detection change, and it produces no new policy revision.
- **Block** (Enterprise) — prevents a listed platform from opening in the browsers of the organization's devices. It takes effect without **Save changes**. See [Block an AI platform](controle-acces-ia.md#block-an-ai-platform).

A platform the edition already captures never appears in the list: the server only sends what this edition does not capture fully, and a captured platform cannot reach Discovery.


## Operations

Under the diagnostic flag of the instance, the "Updates and pilot devices" section configures **signed updates**: activation, share of the pilot fleet, identifiers of pilot devices, paused versions. Without an announced signed delivery chain, the switch is inert with the notice "No signed update delivery chain is reported as operational." Turning it off carries its own warning: "Signed updates are off: agents stay on their installed version, including when a security fix is published."

A "Server-reported status" block shows the announced state and the signed versions available.

## Inheritance and derogations

The policy is read in cascade: **organization → device group → device**. At the organization level, every section can be **enforced** on the descendants that inherit; a group or a device can derogate section by section, the derogation closest to the device winning. See [Configuration inheritance](../introduction/heritage-configuration.md), [Device groups](../fleet/groupes.md) and [Devices](../fleet/postes.md).

:::enterprise

[Browser extension blocking (Enterprise)](extensions-navigateur.md).

:::

For device-specific authorization, review dates and exceptions, see [AI authorizations and NIST](../administration/ai-governance.md). **Locations** groups observations by device; **Evidence** shows how recognition was established and can be filtered by the selected location.
