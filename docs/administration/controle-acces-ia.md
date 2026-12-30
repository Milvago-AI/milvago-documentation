---
sidebar_position: 3.3
title: Control access to AI
description: Choose between observing, blocking or redirecting websites, platforms, applications, extensions and models.
---

# Control access to AI

Milvago offers several access controls. Each one stops something different, and none replaces the others.

| You want to | Use | Edition |
| --- | --- | --- |
| Block or redirect a covered service such as ChatGPT or Claude in the browser | [Websites](#block-or-redirect-a-website) | Community and Enterprise |
| Prevent any other known AI platform from opening in the browser | [AI platforms](#block-an-ai-platform) | Enterprise |
| Filter the communications of an installed application | [Installed applications](#control-an-installed-application) | Enterprise |
| Prevent a program from launching | [Executable blocking](ai-governance.md#executable-blocking-in-enterprise) | Enterprise |
| Disable the Claude or ChatGPT browser extension | [Browser extensions](extensions-navigateur.md) | Enterprise |
| Allow only some models | [Model controls](shadow-ai.md#model-controls) | Enterprise |
| Let people use a service but protect data | [Data Loss Prevention](data-loss-prevention.md) | Community and Enterprise |

Viewing these settings requires `policy.read`; changing them requires `policy.manage`. Start by observing: [Discovery](../monitoring/discovery.md) and [Cartography](../monitoring/cartographie.md) show what a block would affect.

## Block or redirect a website {/* #block-or-redirect-a-website */}

1. Open **Administration → Shadow AI**, then **Websites**. For a group or a device, open its policy from **Fleet**.
2. Find the service and choose its behavior: **Observe**, **Block** or **Redirect**.
3. For a redirect, enter the HTTPS address where people should go.
4. Select **Save changes**. Devices apply the new revision at their next synchronization.

[In the browser](controle-navigateur.md#blocked-or-redirected-services) describes what people then see.

## Block an AI platform {/* #block-an-ai-platform */}

:::enterprise

The **AI platforms** list contains known platforms that Milvago recognizes without reading their pages. In Enterprise you can block them for the whole organization.

1. Open **Administration → Shadow AI**, then **AI platforms**.
2. Search for a name or a domain.
3. Tick **Block** on the platform's row. The change takes effect at once, without **Save changes**, and devices receive it at their next synchronization.
4. Check the **Blocked** badge and the counter above the list.

![Milvago - AI platforms and their Block option](/img/docs/en/administration-acces-ia-01.png)

- Chrome shows its error page and Firefox a blank page. Tabs already open change at the next policy refresh.
- Each attempt appears in Discovery as a blocked visit.
- A platform hosted under a path, such as `github.com/copilot`, is blocked under that path only.
- The server refuses a block that would also cut a service covered by **Websites**.
- Clear **Block** to restore access. The audit log records `detection.platform.blocked` and `detection.platform.unblocked`.

Blocking applies to the organization: a group or a device cannot have an exception, and an API key cannot change it. The box to the left of the name does something else: it hides the platform from Discovery without blocking it.

:::

## Control an installed application {/* #control-an-installed-application */}

:::enterprise

1. Open **Administration → Shadow AI**, then **Installed applications**. For a group or a device, open its policy from **Fleet**.
2. Tick the application: Claude Code, Claude Desktop, Claude Desktop (Code), Codex, or Antigravity App, CLI or IDE.
3. Choose its **Behavior**: **Observe** collects the authorized activity; **Block** requests filtering of its communications.
4. Select **Save changes**, then check the status reported by the device.

![Milvago - Installed applications](/img/docs/en/administration-acces-ia-02.png)

Claude Desktop no longer separates Chat and Cowork: every conversation comes under **Claude Desktop**, including when Claude runs code or works on files in it. **Claude Desktop (Code)**, formerly Claude Desktop Agent, covers only the Code tab and Cowork sessions that remain separate. Turning it off does not exclude work done in a conversation.

**Block** works only where the client and its version are qualified. Do not assume that an application is protected because **Block** is selected: check the [device page](../fleet/postes.md#native-collectors). It does not prevent the application from launching either; use [executable blocking](ai-governance.md#executable-blocking-in-enterprise) for that.

**Conversations in WSL** is a separate choice for Claude Code and Codex. It requires text collection, and the client must be set to **Observe**. See [Agentic coding](../monitoring/agentic-coding.md#conversations-in-wsl).

:::

## If access is not blocked

1. Check that the policy is saved and that the device is **Approved** and recently seen.
2. On the device page, check whether the section is inherited or replaced by a group or device setting.
3. Check that the Milvago extension is active in the browser being used.
4. For an application, read its collector status.

See [Troubleshooting](../avance/depannage.md) for other symptoms.
