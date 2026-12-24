---
sidebar_position: 2
title: Conversations
---

# Conversations


In Enterprise, this screen shows browser conversations. Native application exchanges are available under [Agentic coding](./agentic-coding.md).

## Access this screen

In the sidebar, click **Monitoring**, then **Conversations**. This screen requires `conversations.read` and is unavailable to aggregate-only readers.

1. Use the compact search, period and **Add filter** controls described below.
2. Open a row to read its thread; load earlier messages when needed. Save or load a scope from **Views**.
3. Open **Reports and exports** for metadata exports and the synthesis report.

The conversation log gathers the Shadow AI exchanges observed on the organization's devices: who spoke to which service, from which device, with what outcome (observed, blocked, masked). It answers the "**what**" question that the overview leaves open after the "how much".

The information line under the title defines the grain of the reading: a conversation groups the records of a single exchange on a single device; a record without a conversation identifier remains isolated.

## The filter bar

The compact bar keeps metadata search, period, **Add filter** and **Views** above the results.

- Enter a metadata search, then press Enter or the arrow button. It does not search stored prompt or response text.
- Open **Period** for 24 h, 7 d or 30 d. **Custom** reveals both date/time bounds; the end must not precede the start.
- Use **Add filter**, choose a criterion, enter its regex, then **Apply**. **Device** searches the machine name; **Person** uses its pseudonymous attribution identifier.
- Each active criterion appears below the bar. Click it to edit, or use its remove button to remove just that value. Repeated values inherited from cartography remain separate. **Reset** clears the criteria and returns to the last 24 hours.
- **DLP and technical criteria** contains the DLP rule identifier, mode, consequence and outcome. Usage sensitivity is available in Enterprise.
- **Views** loads saved scopes and offers **Save this view**. A view can be shared with the organization; Owners and Admins can manage shared views.

Changing the applied scope returns the table to page one. Escape closes an editor without applying its draft; moving focus outside also closes it.

Open **Reports and exports** in the page header to choose JSON or CSV, export metadata or open the synthesis report. These actions use the same applied scope, including criteria inherited from cartography. Revealed identities still require the appropriate permission.

## Structured search

The search field and visual filters describe the same scope. **Every filter accepts a case-insensitive regular expression**, matched anywhere in the value. Without a field prefix, the search covers all searchable metadata: service, model, machine name, application, person alias or attribution identifier, action, record type, source, labels, technical references and retained DLP decisions. It does not search protected message content, attachment names or hidden personal identities.

```text
LT-COM
device:^LT-COM app:chrome|firefox
action:block|redirect
```

Enter `LT-COM` to search everywhere, or `device:^LT-COM` to search machine names only. The free search stays unqualified when filters are added. Quote values containing spaces. Different fields use AND; repeated values use OR. Use `=value` after an operator for a literal value. Existing literal links and saved views keep their scope. Select the period separately. Invalid drafts leave results unchanged.

Press Enter or the arrow to apply a nonempty draft. Clearing the search with the cross applies immediately, keeping the selected period and environment scope. Adding, editing or removing a visual filter updates the same query. Suggested values in the filter editor can be replaced by a regex.

| Operator | Regex |
| --- | --- |
| `service:` | Service |
| `model:` | Model |
| `device:` | Machine name regex; no UUID required |
| `device_id:` | Technical device identifier regex, for existing links and advanced use |
| `person:` | Pseudonymous person or OS attribution identifier regex |
| `action:` | Action regex, for example `block\|redirect` |
| `kind:` | Record type regex, for example `prompt\|response` |
| `attachment:` | Regex over `yes` or `no` |

Use `^` and `$` to anchor a match, `|` for alternatives and `[.]` for a literal dot. Groups, character classes and counted repetitions such as `{2,3}` are supported. Lookarounds, backreferences and inline flags are unavailable. Long or overly complex expressions are refused. Regex reads have a five-second server budget. Machine-name resolution is limited to 10,000 devices in the organization; an exceeded limit returns an error rather than incomplete results.

Technical fields `rule:`, `mode:`, `consequence:` and `outcome:` also accept regex. Enterprise also offers `sensitivity:` and the same filter bar in [Agentic coding](./agentic-coding.md).

## The table

Each row is a conversation, and the whole row opens it — with a real button in the first cell for keyboard navigation. Columns:

| Column | Content |
| --- | --- |
| **Tool / service** | the provider (open button) and the precise tool (browser or local application) |
| **Model** | the model used, and its reasoning effort where applicable; "Unknown" when nothing could be observed. **FREE** marks a session signed out of the AI service: "Signed-out session: the service uses its free tier and does not name the model." |
| **Device** | machine name, or "machine name unavailable"; a truncated 8-character device identifier is always shown, hover reveals the full identifier |
| **Person** | see the attribution rule below |
| **Last activity** | with the start time of the exchange |
| **Messages** | prompts + responses exchanged |
| **Attachments** | amber badge "With a file" — a document sent with the conversation |
| **Action** | red badge "N blocked", amber badge "N redirected", otherwise observed status |
| **Sensitivity** | Enterprise only (see below) |

For a browser exchange, the model and reasoning effort can arrive after the first message. If the device was offline, refresh the list once it reconnects. A missing value may mean the browser did not provide that information. Check the conversation again before exporting it.

![Milvago - The table](/img/docs/en/monitoring-conversations-03.png)

### The person attribution rule

The Person column applies the same rule in the list, in the filter and in the detail, and the formula is honest about what it knows:

1. A **verified OIDC association** names the person, with the mention "Verified person".
2. Failing that, the **OS account** behind the browser or the tool is displayed *for information only* — and said as such. For a native tool, it is the profile collected by the application.
3. Failing that, if the server knows a person exists without saying who (pseudonymity), the cell reads "Pseudonymised"; with no lead at all, "Unattributed". The word "Unattributed" does not denote a masked account: it denotes the total absence of a lead.

A tool present on a device never allows inferring its user.

## The thread of a conversation

Opening a conversation unfolds a full-screen dialog: summary of the exchange (person, tool, model, start, last activity, number of messages) at the top, then the messages rendered from oldest to newest, as the exchange took place.

![Milvago - The thread of a conversation](/img/docs/en/monitoring-conversations-04.png)

- The thread **loads by pages**: "Load earlier messages" goes back in time. Each page is an independent request — if an identity reveal right expires, later pages no longer carry the revealed data, instead of a buffer that would keep it beyond its expiry.
- The message text is **plain** text, selectable and copyable, never rewritten or interpreted. A click on the bubble opens its detail, unless text is being selected (otherwise highlighting to reread would open a dialog on release); the focused bubble also opens with Enter or Space, and its small detail icon remains keyboard accessible.

### What a bubble shows

- **HIDDEN REQUEST / HIDDEN RESPONSE**, with the cause named: "reading not authorized" (missing right), "text not retained" (text collection is disabled or the content was purged), "identity not revealed".
- The **attachments** are listed with an icon per type — read from the file name extension, the only information available: no file byte is ever read.
- A send **accompanied by a file** produces two records (the file goes to the provider as soon as it is attached); on display, the attachment joins the bubble of its message — a display fold only, each record keeping its timestamp and its detail.
- A **blocked** bubble carries the reason of the refusal, named and not raw:
  - "Protected word found" — the text contained a protected phrase set to Block;
  - "File refused by policy" — **Block file uploads** stopped a file; the file name appears only when file names are retained;
  - "Local control unavailable" — the extension could not verify the send (local agent unreachable, text that differs from the inspected one, policy not yet received): it refuses rather than letting the text leave unchecked;
  - "Model denied by policy" and "Model could not be identified" — model controls, an Enterprise capability.

  One refused send produces one blocked record: the extension completes the record of the send it stopped instead of adding a second one.
- The **navigations** appear as landmark lines in the thread, clickable to their detail. A visit to a blocked or redirected service is recorded as a blocked or redirected navigation, with the reason "Service blocked by policy" or "Service redirected by policy". See [In the browser](../administration/controle-navigateur.md) for what the person sees.

![Milvago - What a bubble shows](/img/docs/en/monitoring-conversations-05.png)

### The detail of a record

The detail concerns only one direction — a send **or** a response — and its title names it. It gathers: timestamp, person, device, source (browser or local application), service and model, action, refusal reason where applicable, platform, character count, detected categories, attachments, applied policy revision, URL, conversation and correlation identifiers.

Data loss prevention (DLP) acts on messages sent to the AI service. Retaining an assistant's reply is a separate setting. Privacy settings from earlier policies can mask the stored copy.

The stored text, if any, is displayed with the notice **"This content read has been audited."**: every consultation of a stored text is traced. Without an explicit reading right, the screen shows a box saying so instead of an empty frame.

<img className="mv-doc-image--compact" src="/img/docs/en/monitoring-conversations-06.png" alt="Milvago - The detail of a record" />

### Reveal an identity {/* #reveal-an-identity */}

When a person appears under an alias, an authorized reader can show their identity for a limited time.

1. Open the detail of an event that carries the alias. You need `identity.reveal`, a permission given only to owners by default.
2. Under **Reason for this change**, explain why you need the identity, in at least 8 characters.
3. Select **Reveal identity for 15 minutes** and verify your second factor if asked.
4. Check **Identity visible until**. After that time, the alias returns.

The reason and the access are recorded in the audit log. Rotating the aliases ends every active reveal. Nothing can be revealed when the identity link has expired or when the organization uses aggregate reports only: see [Privacy](../administration/confidentialite.md).

## Exports and pagination

- The **exports** contain the metadata corresponding exactly to the current filters; any texts require an explicit reading right, and every consultation is audited. Exporting requires `events.read` and `exports.create`. With `identity.reveal`, **Export identity** offers **Pseudonymous aliases**, the default, or **Include active identity reveals**, which adds only the identities currently revealed. The mention appears under the table, not buried in a disclaimer.
- The **pagination** is numbered (first and last pages always reachable, ellipsis on jumps) with a page-size selector at the top right and the total result count. At zero results, the screen suggests widening the period or removing a filter.

![Milvago - Exports and pagination](/img/docs/en/monitoring-conversations-07.png)

:::enterprise

The filter and the column of **usage sensitivity** are reserved for Enterprise: Community never displays them, in the log as in the map. In Enterprise, a sensitive event carries an amber badge, and masked contents carry the labels of the masking rules that detected them. Choose the categories in [Shadow AI](../administration/shadow-ai.md#usage-sensitivity).

:::

## DLP decisions

A DLP badge counts events with recorded rule evidence. Open an event to read the frozen rule name, identifier and revision, mode, consequence and outcome. Prepared, observed transmission, cancellation, blocked and detected after transmission are different states. A blocked attempt may be isolated from a conversation. Filters by rule, mode, consequence and outcome also apply to saved views and exports. Older events without evidence remain unattributed; keeping decision metadata does not grant access to prompt text. See [Data Loss Prevention](../administration/data-loss-prevention.md).

When historical requests are enabled, the workspace below this view prepares Shadow AI event metadata over longer periods. It uses its own UTC dates and literal search; it does not reuse the conversation filters. See [Historical requests](../administration/audit.md) for limits, expiry and access rules.
