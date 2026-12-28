---
sidebar_position: 3.1
title: Data Loss Prevention
---

# Data Loss Prevention

Open **Administration → Data Loss Prevention** with `dlp.read`. Preparing changes requires `dlp.manage`; putting them into force requires `dlp.publish`. Manage prompt protection in **Rules**, reusable **Detectors**, **Dictionaries**, **Laboratory** and **Deployment**. Shadow AI keeps enrollment, collection, service access and discovery.

New organizations start with data inspection and DLP decision journaling enabled. Enterprise also enables native application inspection by default. No protection rule is activated automatically. Existing saved choices and legacy inspection settings are preserved on upgrade. These options do not enable prompt retention. In Deployment, the Device column shows the device name when your permissions and privacy settings allow it; alias and aggregate views keep their restrictions.

Use **Disable** in the rule list to stop evaluating a rule while preserving its name, condition, scope and consequence. **Activate** enables a disabled rule directly from the list. Both buttons update the draft: publish it to change what devices apply. Open the rule to adjust it or choose Simulation before testing. To remove a rule permanently, open it and choose **Delete rule**. Historical attribution remains available after disabling or deleting a rule.

## Create and apply a rule

The Rules table shows each rule's application, mode, consequence and priority. Search by name, mode or action. Click **New rule** or a rule's name to open its editor on the right. Saving adds that object to the draft of the policy; closing an edited form asks whether to discard your changes.

1. Name the rule and start in **Simulation**.
2. Under **Applies to**, choose the current **Organization**, **Device groups** or **Devices**. Open the target dropdown and search inside it; tick one or more groups or devices. Selections remain checked while searching or changing pages. The rule matches any selected target and executes once. An empty selection is invalid. Available names respect your access rights. On a group or device policy page, that policy already limits its application.
3. Define the **Condition**: text, a detector or an upload. Combine conditions with AND, OR, NOT or XOR. XOR means exactly one branch is true, even with more than two branches.
4. Define the **Scope** using the AI usage choices below.
5. Choose a **Consequence** compatible with the condition: log the match, warn and require confirmation, block, mask precise matches or replace a detected literal.
6. Select **Save changes**. The console shows "Draft saved. Publish to apply it."
7. Test the saved draft in **Laboratory**. Select **Publish draft** while the rule is still in Simulation, then check **Deployment**.
8. Set the rule to **Active**, save, and publish again.

Selected groups and devices appear as removable tags below the dropdown. Removing the last tag leaves an invalid empty selection; it never selects the entire organization.

The three icons at the top right select visual, language or side-by-side editing. Side by side is the default. Invalid language remains visible and prevents saving.

## Save a draft, then publish it

Saving never changes what devices apply. The policy in force stays unchanged until someone publishes the draft.

1. Edit rules, detectors, dictionaries or the options above the list, then save with `dlp.manage`. The server checks the policy and stores one draft for this organization, group or device.
2. Review the draft. Everyone with `dlp.read` on this scope sees it.
3. With `dlp.publish`, select **Publish draft**. The button is unavailable while you have unsaved edits. Publishing creates a new policy revision, which devices receive at their next synchronization.

You can therefore let one person prepare rules and another put them into force. The audit log records each step as `dlp.draft` and `dlp.publish`.

If someone publishes another version while your draft is waiting, **Review changes against the active policy** appears. Open it, compare the active policy with the draft, then select **Save** to base your draft on the current revision before publishing. Publishing the result replaces the active policy with your draft: copy into it any change you want to keep. If the server answers "Someone saved a newer version. Refresh the page, then make your change again.", another person saved first: reload the page.

![Milvago - A saved DLP draft waiting to be published](/img/docs/en/administration-data-loss-prevention-01.png)

## Choose where people use AI

**Applies to** answers who receives a rule. **Scope** answers where that person uses AI:

- **On the Web**: select AI websites, then browsers. Choosing ChatGPT and Chrome applies to ChatGPT in Chrome. Selecting several services and browsers covers every selected combination.
- **In a local application** (Enterprise): select the installed applications, such as Claude Desktop, Claude Code or Codex. Web browsers are selected separately.

For [Antigravity on Windows](antigravity.md), **Antigravity App**, **Antigravity CLI** and **Antigravity IDE** are separate choices. Select each client the rule should cover. Check its inspection and transmission-control status in **Deployment** before relying on protection; its presence in inventory is insufficient.

Choose all supported items or select individual ones. An empty selection is invalid; it never means all. Services and applications depend on your edition. An advanced existing scope is preserved and can be edited in the language view, or explicitly replaced with a simple scope. Missing required context remains unknown.

For example, replace Tomate with Carotte on ChatGPT in Chrome:

```text
WHEN prompt CONTAINS "Tomate" IGNORECASE
SCOPE channel = "browser" AND provider = "chatgpt" AND tool = "chrome"
THEN REPLACE "Tomate" WITH "Carotte" IGNORECASE
```

The language uses service identifiers such as `chatgpt`, rather than website domains. The visual editor supplies these identifiers from named choices.

Ordinary organization → group → device inheritance adopts one complete policy. A local policy replaces that optional inheritance. Mandatory Enterprise contributions, described below, remain in force.

## Detectors and dictionaries

Detectors use the same searchable list and right-hand form. Community starts with **no predefined detectors**: create your own literal text, regular expression or dictionary-based detector. Regular expressions and dictionary sizes are bounded.

Enterprise provides predefined email, telephone, IBAN, payment card, French social security number (NIR), United States Social Security Number (SSN), Canadian Social Insurance Number (SIN), Swiss social insurance number (AHV/AVS), IPv4, source code detectors, plus an editable medical terminology dictionary and its context detector. They remain available without enabling any rule or inspection. Explicit country names distinguish the identifiers. SIN and AHV/AVS include checksum validation; a match does not prove that a number was issued. Other patterns and the source-code/medical heuristics can produce false positives or miss content: test your examples.

Enterprise creates one disabled rule template for each predefined detector category. Precise detectors use masking, including IBAN and country-specific social insurance numbers; source-code and medical-term heuristics use blocking because they cannot provide precise redaction. Templates initially cover supported web browsers within the current policy scope and do not propagate to child organizations. Review the scope, then choose **Activate**. Custom detectors do not automatically create rules. Existing policies receive templates once, within the engine limits and space reserved for mandatory contributions. Saved edits survive restart; inspection and retention opt-outs remain unchanged. Default rules cannot be deleted: edit or disable them instead.

Select custom rules using their checkboxes, then choose **Delete selected rules** and confirm the names shown. The header checkbox selects custom rules on the current filtered page; selections remain when changing pages or searching. Clear the selection to start again. Default rules are marked with a lock and cannot be selected for deletion. The complete selection is deleted in one save; a failed save deletes nothing. Historical DLP decisions are preserved.

Create a **Dictionary** with one term or phrase per line. Only listed terms are detected; there is no exceptions field. Previously excluded terms remain outside the active list. Then create a detector, choose **Dictionary match**, select that dictionary and select exact text, Unicode variants or approximate matching. Several detectors can reuse one dictionary. Exact and Unicode dictionary matches can be masked; approximate matching supports detection, not precise masking. Update references before deleting a used dictionary or detector. Dictionaries and detectors alone never enforce a consequence: a rule must use them.

### Require several different expressions

Choose **Dictionary context** in a detector, select its dictionary and set **Minimum different expressions** (1 to 200). The detector counts different listed expressions present literally in the same text, ignoring letter case. It does not add repetitions or combine separate text values. With the expressions `alpha` and `beta` and a minimum of 2, `alpha alpha` does not match; `ALPHA beta` does. This is a vocabulary signal, not a diagnosis or a semantic analysis.

In Enterprise, **Medical terminology** is an editable dictionary under **Dictionaries**. **Medical vocabulary context**, under **Detectors**, refers to it with a default minimum of 2 different expressions. Edit the terms in the dictionary and the threshold in the detector; test the resulting rule in Laboratory. A contextual match supports observation, warning or blocking, not precise masking. Community can create the same kind of detector with its own dictionaries; it does not include the medical preset.

Existing medical rules keep their identity, mode and scope. Historical rules using the old medical detector for masking retain that detector, labeled **Medical terminology (legacy detector)**. Editing the new dictionary does not alter those legacy rules or past decisions. Review them separately if you want them to use the editable dictionary.

Before activating a rule based on a customized context, update the targeted agents and check Deployment. The original medical vocabulary and threshold remain compatible with older agents. If an agent later loses support for a customized context, affected active protection blocks within its existing scope and requests an update; unsupported simulation or observation does not invent a vocabulary match.

## Choose a consequence

- **Log the match** allows sending and records the matching rule when decision journaling is enabled. It displays no message and asks for no confirmation. Use it to follow a particular condition rather than treating every ordinary allowed send as an alert.
- **Warn and require confirmation** displays your message and waits for the person to confirm before sending. Cancelling does not authorize transmission. A new text or policy needs a new check. This option requires a scope limited to supported web browsers and an updated agent and extension.
- **Block** refuses sending. Its message can explain the reason.
- **Mask** replaces precise matches of a detector required by the condition with the chosen label. It does not hide a window or modify file bytes. Approximate dictionary matches and broad source-code or medical heuristics cannot provide precise masking.
- **Replace** offers literal terms required by the condition, with the same case and whole-word settings. Enter the replacement. An attachment-only condition does not identify text to replace.

For AND, a required positive match can provide a transformation target. OR and XOR offer only targets required by every alternative; NOT does not identify text to transform. The language editor follows the same checks. Existing advanced rules remain visible for review.

All matching rules still run. Confirmation never overrides a block. An audit-only rule with missing context remains nonblocking; an active preventive rule with missing required context blocks.

## Mandatory parent rules · Enterprise

For an organization-wide rule in its source organization, tick **Apply to child organizations**. It applies to every current and future descendant, even with a local organization, group or device policy. Only the source organization can edit, disable or delete it. Group/device-targeted rules cannot be propagated this way.

Inherited mandatory rules appear separately with their source organization and open read-only. The ordinary rule remains editable in its source organization. A parent block wins over any confirmation or transformation. Masking retains precedence over overlapping replacements; other overlapping replacements follow ancestor authority first, then priority within that organization. Local priority cannot reverse the parent's transformation.

Publishing checks combined policies, target capabilities and native inspection consent. A change exceeding the engine's limits is refused in full. Validation is bounded to 1,024 organizations and 4,096 scopes per change; exceeding this limit refuses the change rather than applying part of it. Native inspection is never silently enabled in an opted-out scope. Enable it explicitly or restrict the parent rule to browsers. Moving a device does not remove the contribution. Incompatible controls remain closed and are reported separately from applied protection.

The Enterprise laboratory evaluates your saved draft together with the mandatory rules, or the policy in force when there is no draft. Save your changes before testing. A draft that switches this scope to inheritance, or exceeds 128 rules once combined with the mandatory ones, cannot be tested before publication.

## How simultaneous rules behave

Every enabled rule evaluates the original input. A matching rule never stops evaluation of the others. Simulation records its result without modifying the text. A block wins; masking wins over overlapping replacements. A smaller priority number wins other overlapping transformations; stable rule identifiers break equal-priority ties. Independent transformations can both apply. They run once, followed by final verification, so replacements do not cascade into another round of replacements. A relevant active protection with unavailable required context fails closed.

## Test and deploy

The laboratory runs in your browser and does not send sample text to Milvago. Supply the AI website and browser or local application, and the target identifiers when testing a group/device rule. Compare the actual policy decision with the preview of simulation rules as active. Changing the sample or context clears the previous result.

Inspection, decision reporting and prompt retention are separate settings. **Inspect native application content** is an explicit Enterprise opt-in. Migration does not start requesting native text when it was previously forbidden. Collection settings and content-reading permissions still govern retained prompts.

Deployment separates engine readiness from actual control of transmission. Saved, pending, applied, update required and unavailable describe different states. An applied engine alone does not prove that a send can be stopped. Active rules targeting an incompatible or unqualified native component are refused; keep them in simulation until supported. Older agents preserve compatible migrated protections or close an affected service when they cannot enforce a changed active policy.

Transcript and telemetry observations after transmission are labelled **Detected after transmission**: they cannot prevent the original send. Antigravity protection requires a supported [Windows App or CLI deployment](antigravity.md) with current transmission control. Discovering an installation is not evidence of capture or protection. Supported text surfaces are inspected; uploaded file bytes, images, OCR and document extraction are outside this inspection.

When a dedicated DLP policy applies, a paste must fit one complete local inspection of 32 KiB in UTF-8. Longer pastes are refused so a condition spanning the text cannot be missed between fragments. An opaque upload route without a verified transfer-specific authorization is blocked; confirming a file picker alone does not qualify every subsequent upload transport.

For contextual DLP, the final request must expose one complete text group exactly matching the authorized submission. Changes to whitespace, fragments, independently approved pasted chips, compressed or otherwise unreadable prompts, and paste-to-attachment transfers without verified content and upload context are refused. A supported service does not mean every transfer format is qualified. In aggregate Deployment views, a status count appears only when it covers the configured minimum number of distinct devices.

## Identify the rule behind a decision

[Conversations](../monitoring/conversations.md) and [Agentic coding](../monitoring/agentic-coding.md) show the recorded rule name, identifier and revision, mode, consequence and outcome. Prepared, observed, cancelled, blocked and detected-after-transmission states remain distinct. A blocked attempt may have no conversation identifier. Renaming or deleting a rule does not rewrite historical attribution; old events without evidence remain unattributed.

Filter by rule, mode, consequence and outcome; saved views and JSON/CSV exports keep these criteria. Decision metadata follows event/identity purges and retention, at most 30 days for endpoint events and no longer than your organization's shorter retention. Keeping metadata does not grant access to prompt text.

## REST and MCP integration

API keys use the same permissions as the console:

| Operation | REST |
| --- | --- |
| Read the organization policy in force | `GET /api/dlp/settings` |
| Read a group or device policy in force | `GET /api/groups/{id}/dlp` or `GET /api/devices/{id}/dlp` |
| Read/save a draft | `GET` / `PUT /api/dlp/draft`, `/api/groups/{id}/dlp/draft` or `/api/devices/{id}/dlp/draft` |
| Publish a draft | `POST` on the same draft address followed by `/publish`, with its `version` |
| Save and publish in one call | `PUT` on the policy address |
| Compile/evaluate | `POST /api/dlp/compile`, `POST /api/dlp/evaluate` |
| Deployment/decisions | `GET /api/dlp/status`, `GET /api/dlp/decisions` |

Reading requires `dlp.read`. Saving a draft, compiling and evaluating require `dlp.manage`. Publishing, including a direct `PUT` on the policy address, requires `dlp.publish`. Drafts carry a `version` and the policy a `revision`: an outdated value returns HTTP 409. Decisions require `dlp.decisions.read` and individual visibility. The policy domain is `endpoint`.

Enterprise MCP exposes `dlp_settings`, `dlp_group_policy`, `dlp_device_policy`, `dlp_status`, `dlp_decisions`, `dlp_compile` and `dlp_evaluate`. These tools read or compute without saving or activating a policy. API/MCP evaluation sends the supplied sample to the Milvago server. This integration manages endpoint protection; it does not filter Milvago REST responses or unrelated MCP results. Organization isolation and content/identity permissions continue to apply. See [API keys and MCP](../mon-profil/cles-api.md).

The immutable policy archive holds up to 10,000 versions per organization. If full, new revisions are refused while the existing policy remains usable. Retention cleanup removes expired unreferenced versions.

For a mandatory rule, Monitoring also shows its source organization, original rule identifier and frozen revision. Later parent edits do not change this origin.

In Enterprise, organization saves accept `descendant_rules`, an array of local organization-wide rule identifiers. An empty array removes propagation. Read responses distinguish editable `policy` from read-only `effective_policy` and `mandatory` contributions. Do not send inherited contributions back as local rules.
