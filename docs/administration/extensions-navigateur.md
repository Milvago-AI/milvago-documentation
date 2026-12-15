---
sidebar_position: 9
title: Block AI browser extensions
tags: [Enterprise]
---

# Block AI browser extensions

In **Administration → Shadow AI → Browser extensions**, the **Browser extensions** block lets an administrator disable the targeted official Claude and ChatGPT extensions. Access requires `policy.manage`.

1. Enable **Block Claude in Chrome**, **Block ChatGPT browser control**, or both.
2. Select **Save changes**.
3. Wait for the approved device to synchronize, then for its browser to refresh its machine policies. Restart the browser if needed.
4. Check **Device feedback**. A failed or stale report must be investigated before treating the device as protected.

Both switches are off by default. Blocking also targets extensions installed **before Milvago Enterprise**: the existing extension must become unusable, and a new installation must be refused after the browser consumes the policy. It does not depend on the Milvago browser extension being loaded.

## Reading device feedback

The table shows the extension/browser, status and **What to do**. **Check the agent** means that support has not been reported; it does not prove whether the browser is blocking anything. Updating the web application alone does not update the device agent. Install or repair the updated Enterprise agent with the **Milvago Native Collector** service.

**Technical details** contains the reported revision, expected revision and diagnostic code. A missing report is shown as **Not reported**, rather than revision zero. These are configuration revisions, not extension versions. Feedback refreshes every 30 seconds and concerns saved settings only. Aggregate reporting shows counts without device names or technical details.

Device feedback is paginated: use **Next** and **Previous** to inspect further devices in the selected organization, group or device scope. Aggregate counts cover the whole selected scope, rather than the visible page.

## Exact targets and browser coverage

| Switch | Official extension | Chromium identifier |
| --- | --- | --- |
| Claude | Claude in Chrome | `fcoeoabgfenejglbffodgkkbkcdhcgfn` |
| ChatGPT | ChatGPT, published by OpenAI | `hehggadaopoacecdllhhajmbjkdcmajg` |

The ChatGPT target is the browser-control extension, not ChatGPT search. Third-party extensions with similar names are outside this catalog.

Machine policies cover Chrome, Edge, Chromium, Brave, Vivaldi and Arc on their available Windows/Linux platforms. Arc is not supported on Linux. Qualification depends on the browser build and its policy sources; **Policy written** is not evidence of browser enforcement.

Firefox reports **Not applicable — no official target**. No official Firefox equivalent of either target has been verified. Its built-in AI panel is outside these controls. The Firefox policy merge engine is retained for verified future targets.

## Organization, group and device

Use the same **Browser extensions** topic in **Fleet → Groups** or the device policy editor. Priority is **device > group > organization**, with optional parent-organization inheritance.

The **Browser extensions** section inherits as a whole. Clear its inheritance checkbox to define both switches locally; select it again to follow the higher level. A device exception can therefore allow an extension blocked by its group. See [Configuration inheritance](../introduction/heritage-configuration.md).

## Status, removal and troubleshooting

- **Policy written**: machine settings were written and read back. This does not confirm that every browser profile has consumed them.
- **Pending**: the report belongs to an older effective revision.
- **Check the agent**: this device has not reported support for the new component.
- **Unavailable**: a write, policy conflict or recent report is missing. Check the reason and the browser's policy page.
- **Not applicable**: blocking is disabled, no official target, or no platform support.

The privileged **Milvago Native Collector** service applies the signed machine-bound policy. The agent keeps its existing privileges. A network outage does not automatically remove an adopted block. Turning collection off does not turn these controls off.

To unblock, turn the relevant switch off and save at the effective scope. Milvago restores its previous entries without overriding later administrator changes. An external GPO, MDM or browser-cloud restriction may still apply. On Linux, conflicting `ExtensionSettings` documents are reported rather than silently replaced.

To remove the Enterprise native collector on Linux, run `sudo python3 uninstall-native.py` from the package before removing its files. This also stops native collection and restores the collector’s browser policy entries; unresolved conflicts prevent silent removal. To change extension blocking alone, use the switches instead. Windows removal performs compensation through the installer.

An administrator/root account can change machine policies or stop services. These controls do not claim protection against such an account, unknown extension identities, or unqualified browser distributions.

Browser extension controls are integrated into the existing Enterprise native collector: **Milvago Native Collector** on Windows and **milvago-collector.service** on Linux. There is no additional browser-policy service. Upgrading an earlier installation with a separate helper stops and removes that helper while preserving its protected policy journal and adopted restrictions.
