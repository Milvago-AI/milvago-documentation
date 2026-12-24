---
sidebar_position: 2
title: Device groups
---

# Device groups

## Access this screen

In the sidebar, click **Fleet**, then **Groups**. It requires `devices.read` and is unavailable to aggregate-only readers.

1. With `groups.manage`, click **New group**, enter the required name and optional description, then create it.
2. Open its name, click **Add devices**, select devices and confirm **Add (N)**. A device in another group moves to this group; failures are reported per device.
3. From the record, rename, remove, or delete and confirm. With `policy.manage`, open **Group policy**, save the required sections, and wait for the next sync. Open Data Loss Prevention to manage rules that apply to this group.

Device groups carry a common Shadow AI policy to several devices at once. They answer the question: how to apply the same override to a set of machines without retyping it device by device.

The information line under the title carries the two reading rules: "A group applies one Shadow AI policy to every device it contains. A device's own override still wins over its group."

![Milvago - Access this screen](/img/docs/en/fleet-groupes-01.png)

## Who sees what

| Action | Condition |
| --- | --- |
| See the groups and their pages | `devices.read` right |
| Create, rename, delete, assign devices | `groups.manage` and `devices.assign_group` rights |
| Set the group policy | `policy.manage` right |

Groups exist in both editions: a group is a fleet organization tool, not an inventory function.

## The policy chain

The effective policy of a device reads across three layers: **device > group > organization**. A group only overrides the sections it defines; the sections left in inheritance follow the organization. The override closest to the device wins: a device's own override wins over its group.

A device belongs to **only one group** at a time — no priority between groups to arbitrate. Removing it from a group returns it to the organization policy, and its history is preserved.

## The group list

The table carries four columns:

| Column | Content |
| --- | --- |
| **Name** | clickable to the group page |
| **Description** | free text, or "—" |
| **Devices** | number of member devices |
| **Actions** | "Rename" and "Delete" for those with the management right; "—" otherwise |

A counter displays the number of groups. Failing any group, the screen reads "No device group yet".

The "**New group**" button opens a two-field dialog: **Group name** (required) and **Description**. Two names do not differ by case only, and the description stays short — both bounds are checked on save.

![Milvago - The group list](/img/docs/en/fleet-groupes-02.png)

## The group page

The page opens from the group name in the list. It carries two tabs: **Details**, always present, and **Group policy** with the `policy.manage` right.

### Details

The Details card gathers the group identifier, its description and its device count. Below the card, the member device table repeats the columns of the device list — Device (clickable to its page), Platform, Status, Last contact — plus the "**Remove from group**" action, which returns the device to the organization policy.

The table offers 10, 20, 50, 100 or 200 devices per page and keeps the first, last and neighbouring pages within reach.

![Milvago - Details](/img/docs/en/fleet-groupes-03.png)

### Assign devices

The "**Add devices**" button opens a side panel listing the organization devices that do not yet belong to the group. Each row carries a checkbox, and a device already a member of another group displays that group's name: moving it is a change to see before committing it. The confirmation button carries its count — "Add (N)" — and stays inactive until something is checked.

This panel uses the same pagination; checked devices remain selected when changing pages.

Two empty states are stated as they are:

- no member device: "No device in this group";
- no candidate left: "All devices already belong to this group."

Assignment sends one request per device: a refusal is reported device by device ("Could not update: …") instead of interrupting the others. Reassigning to a device the group it already carries rewrites nothing.

Assigning a device to a group whose policy retains request and response text requires the same fresh second-factor verification as enabling it in Shadow AI.

### Group policy

**Shadow AI** keeps collection and service access settings, with section-level inheritance. Open **Data Loss Prevention** from this policy to edit the group DLP override. DLP inherits the whole policy from the organization or the applicable group; adopting a local override replaces that inherited DLP policy. See [Data Loss Prevention](../administration/data-loss-prevention.md).

In Enterprise, **Websites**, **Installed applications**, **Browser extensions** and **Model controls** are separate topics. Select the relevant topic and its inheritance checkbox. Switching topics keeps the draft; saving or discarding affects all policy changes in the draft. On a narrow screen, use the topic selector.

The section header displays the scope ("Group override") and the current revision. Each save produces a new revision; the installations receive it at their next synchronization, and the effective application is observed in Monitoring.

![Milvago - Group policy](/img/docs/en/fleet-groupes-04.png)

## Revisions and no-rollback

Each change on the group side — policy save, assignment, removal, deletion — produces a newer revision, and the effective policy of a device inherits it. A device never applies a revision older than the one it holds: moving from one group to another, then back, only grows. This rule prevents a device from being blocked on a policy outdated by an unfavorable set of dates.

## Delete a group

The confirmation carries the exact consequence: "The devices of a deleted group fall back to the organization policy. Their history is kept." The devices are detached first — each receives a fresh revision — then the group disappears with its policy. The group's device count appears in the confirmation. Deleting a group whose devices would then start retaining request and response text — the organization retains it, the group did not — requires the same fresh second-factor verification as assigning a device to such a group.

![Milvago - Delete a group](/img/docs/en/fleet-groupes-05.png)

See also: [Devices](postes.md), [Shadow AI](../administration/shadow-ai.md).

:::enterprise

[Browser extension blocking (Enterprise)](../administration/extensions-navigateur.md).

:::
