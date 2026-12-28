---
sidebar_position: 2.5
title: Agentic coding
tags: [Enterprise]
---

# Agentic coding

## Access this screen

In Milvago Enterprise, open **Monitoring → Agentic coding**. You need `events.read`; aggregate-only readers cannot access individual sessions. **Conversations** shows browser exchanges. This page groups native application sessions: Codex, Claude Code, Claude Desktop (including Agent) and Antigravity App, CLI and IDE. Claude Desktop sessions can also concern general-purpose tasks.

## Find and read a session

1. Use the same search, **Period**, **Add filter** and **Views** controls as [Conversations](./conversations.md#structured-search). For example, `app:codex|claude-code device:^LT-COM` filters native sessions by application and machine name. Without a prefix, the search covers all searchable metadata. The native application and environment scope remains active when search criteria are cleared.
2. Select a session in the left list. The journal shows the latest retained exchanges in chronological order. **Load earlier messages** goes further back; **Show more recent exchanges** returns toward the latest exchanges when browsing a long history. A session that matches the filters opens its retained history, including exchanges outside the chosen period.
3. Expand long content to read it. Code blocks preserve indentation and display numbered lines vertically. Long blocks show a compact preview; **View all code** expands the block and **Collapse code** returns to the preview. These are captured text, not proof that a command ran or a change was applied.
4. Open **Session information** for the person or pseudonym, device, model, activity dates and available token counters. An entry's information button opens its event detail. Identity reveal and content access retain their existing permission and audit requirements.

The address identifies the selected session and its filters. On a narrow screen, use **Sessions** to return to the list. **Refresh** keeps the selected session. Saved views and JSON/CSV exports use the current native scope; the synthesis report opens that same scope.

## Interpret missing information

An installation does not prove collection or protection. Collection depends on the effective policy and supported client. Text that was not retained, reading that is not authorised and an identity that has not been revealed are distinct states. Missing token counts are unknown, not zero.

The Codex OpenTelemetry collection path reports requests and available token counters, without response text. Its separate WSL conversation reader can retain prompt and response text when explicitly enabled. Antigravity availability depends on variant, version and operating system; its detection alone establishes neither collection nor protection. This screen does not add support for an unqualified integration.

The journal shows retained requests and responses, not a complete execution trace. It does not reconstruct tool calls, shell commands, modified files, task success or private reasoning. Attachment names only identify attachments; they are not a list of changed files. No additional collection is enabled by opening this screen.

## Conversations in WSL

This Enterprise option follows new Claude Code and Codex exchanges in WSL 2, using the Milvago agent on the Windows device. Software discovery and conversation collection are independent permissions.

Use a compatible Windows agent, WSL 2.6.3 and Python 3.9 or later in the distribution. The Windows user must have a signed-in session and the distribution must already be running. The reader uses its configured default Linux account and that account's conversation files on the Linux ext4 filesystem. An administrator can check these prerequisites without installing Milvago inside the distribution. A newer WSL version needs explicit Milvago support; do not downgrade WSL just to clear a collector warning.

In **Administration → Shadow AI**, enable collection and text storage, then open **Installed applications**. Set the relevant client to observation, enable **Collect new conversations in WSL**, select Claude Code and/or Codex and save. On a group or device, check whether the section is inherited before creating an override. An unavailable option requires a compatible server and agent. Retain only the clients and devices covered by your organization's collection policy.

Collection starts at the end of the files already present. Previous history is excluded, including after reactivation or an interruption that requires a new starting point. Some messages around activation or interruption can be omitted. Once the status has settled, send a new prompt to check collection. The reader retains visible prompt and response text; image blocks, tool results and private reasoning are omitted.

In device details, each client has a WSL status and its last check date. **Checked** means the last check completed; **Starting from now** establishes the starting point. **Partial coverage** or **Collection limit reached** means the journal can be incomplete. **No supported conversation files** calls for checking the selected client's Linux account and local conversation storage. **Unavailable** or **No recent check** calls for checking the agent, Windows session, running distribution, Python and supported WSL version. An unavailable collector does not prove that no AI software is running.

Use **View these events** to open that device, client and WSL scope. The WSL badge and event detail identify this origin in **Agentic coding**. Its active filter remains visible and can be cleared without losing the other filters. Existing content and identity permissions still apply.

Disable the WSL option, deselect a client or revoke text storage to stop its collection. Pending WSL messages are purged when the agent receives the change; content already delivered follows the platform's retention and purge rules. These records come from local conversation logs. Users can modify those files: a recorded prompt does not independently prove delivery to a provider. DLP inspects the recorded activity afterwards and cannot prevent its transmission through this reader.

The first line completed after a new starting point can be omitted to avoid reconstructing a message that began earlier. For a collection check, start a new conversation after activation.

## If Claude Desktop exchanges are missing

Open the device details and check the Claude Desktop collector status. An unqualified version requires an updated detection catalog that explicitly supports the installed version. An unavailable store requires checking the supported Windows installation and its user profile; a format error requires updating Milvago or reporting the compatibility issue. Do not enable text storage merely to clear an error: retaining prompt and response text requires its own policy permission.

After collection is enabled or restored, create a new Chat conversation to verify a prompt and its response. Earlier conversations and interrupted collection periods are not imported. The Code tab uses a separate telemetry path and the Claude Desktop Agent policy; a working Chat collector does not establish Code or Cowork coverage. For local Code sessions, Anthropic documents [managed OpenTelemetry settings](https://code.claude.com/docs/en/monitoring-usage#administrator-configuration). Cowork configuration in the Anthropic admin console applies only to Cowork.

For the meaning of each collector status, see [Devices](../fleet/postes.md#native-collectors).

## DLP decisions

A DLP badge counts events with recorded rule evidence. Open an event to read the frozen rule name, identifier and revision, mode, consequence and outcome. Prepared, observed transmission, cancellation, blocked and detected after transmission are different states. A blocked attempt may be isolated from a conversation. Filters by rule, mode, consequence and outcome also apply to saved views and exports. Older events without evidence remain unattributed; keeping decision metadata does not grant access to prompt text. See [Data Loss Prevention](../administration/data-loss-prevention.md).
