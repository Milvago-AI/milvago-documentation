---
sidebar_position: 3.5
title: In the browser
description: What a person sees in the browser when the Shadow AI policy inspects, masks, refuses or blocks.
---

# In the browser

[Shadow AI](shadow-ai.md) controls service access; [Data Loss Prevention](data-loss-prevention.md) owns text inspection and upload rules. The browser extension and local agent apply these policies on supported surfaces. This page describes what a person sees and what the console records.

In Community, sends and pastes are inspected on **ChatGPT** and **Claude**. Visits to the other known AI platforms are still recorded.

:::enterprise

Enterprise inspects sends and pastes on the nine covered providers and adds model controls.

:::

## When a send is inspected

When an applicable active DLP policy requires inspection, the extension holds supported sends until the local agent has checked the text. The rule defines the consequence and any message shown to the person.

- **No match**: the send goes through as typed. Simulation reports matches without changing or blocking text.
- **Block**: the send is refused with the rule’s message. When decision journaling is enabled, Monitoring identifies the actual rule and its revision.
- **Mask or replace**: the inspected text is transformed. A rule requesting interactive review shows the transformed text with **Confirm and send** and **Cancel**; only the approved text is sent. Mask labels can be numbered, for example `[EMAIL1]` and `[EMAIL2]`.
- **Inspection unavailable**: an applicable active protection refuses text it cannot check, for example when the agent is unreachable, input exceeds its limit or the request differs from the inspected draft. Monitoring distinguishes unavailable inspection from a rule match.

## Pasted text

Under the same conditions, and as long as the policy has not been received, text pasted or dropped into the message box is inspected **before it is inserted**:

1. The "Checking pasted text" notice appears: "The pasted text is checked locally before it is inserted."
2. If items are masked, the "Confidential information" notice shows the masked text with **Confirm and paste**. **Cancel** inserts nothing.
3. The inspected text is inserted in the message box, then sent like any draft.

The size limit depends on the policy:

- without a dedicated [Data Loss Prevention](data-loss-prevention.md) policy, a paste can reach 192 KiB;
- with one, the whole paste must fit a single inspection of 32 KiB in UTF-8, so that a rule spanning the text is not missed.

Above the limit, the "Paste refused" notice asks to paste in several parts. A clipboard without plain text is refused with a request to paste the content as plain text. Only one paste is checked at a time.

Limit: text that the page itself writes through the browser clipboard API is not intercepted.

## Files

- With **Block file uploads**, a file added to the composer is refused with the "File refused" notice. The record is a blocked send with the reason "File refused by policy", carrying the file name only when file names are retained.
- A send (Enter or button) made while a file is still being checked waits for that check to finish, then goes through the text inspection as usual. It is no longer lost.

## Blocked or redirected services

- **Block**: the service page is replaced by the Milvago notice "Service blocked" — "This service is blocked by your organization." — with the service domain. Chrome, Edge and Firefox show the same page.
- **Redirect**: the page goes to the **redirect destination**. The destination must be an HTTPS URL without credentials, port, query or fragment. A destination that is itself blocked or redirected is treated as a block.
- **Tabs already open** on a service that becomes blocked or redirected switch to the notice or to the destination at the next policy refresh, without being reloaded.
- **Back to normal**: when the service is allowed again, or moves from Block to Redirect, the tabs showing the notice return to the service or follow the redirect. This return records no new visit.

:::enterprise

An [AI platform blocked by address](controle-acces-ia.md#block-an-ai-platform) does not show the Milvago notice: Chrome displays its own error page and Firefox a blank page.

:::

Each blocked or redirected visit is recorded as a navigation with the reason "Service blocked by policy" or "Service redirected by policy" (see [Conversations](../monitoring/conversations.md)).

## Notices

- Milvago notices use red for a blocked action, amber for masked text and green for an allowed service. The message and available actions explain the decision without relying on colour alone. Pending checks and confirmations use a neutral appearance.
- Open the Milvago extension from the browser toolbar to choose **Appearance → System, Dark or Light**. System follows your device's setting; an explicit choice also applies to notices inside web pages. The masked text preview is read-only. **Cancel** keeps the original draft and returns focus to the message box.

- Notices follow the language of the page, then the language of the browser: English, French, Spanish or Portuguese. An English page therefore shows English notices even in a French browser.
- After an extension update, a tab opened before the update shows "Extension updated: reload the page to send." at each attempt, instead of losing the send silently.
- In Community, notices are signed "Secured by Milvago Community".
