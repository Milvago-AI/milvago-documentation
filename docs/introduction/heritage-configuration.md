---
sidebar_position: 5
title: Configuration inheritance
---

# Configuration inheritance

Milvago's Shadow AI configuration is read across three layers: **organization → device group → device**. Each layer only defines what it wants to change; an absent section is inherited from the layer above, and the derogation closest to the device wins.

![Milvago - Configuration inheritance](/img/docs/en/introduction-heritage-configuration-01.png)

## The principle: sections, not blocks

The configuration is not a single block but a **list of sections**: enrollment, collection, websites and, in Enterprise, installed applications, conversations in WSL, browser extensions and model controls. Inheritance is set **section by section**:

- a section **defined** at a level applies to everything below;
- a section **left in inheritance** follows the layer above;
- a lower layer can rewrite a specific section without copying the others.

A group that only wants to change **Websites** therefore defines only that section: collection and the rest keep following the organization.

[Data Loss Prevention](../administration/data-loss-prevention.md) follows a different rule: a group or device either inherits the **whole** DLP policy or replaces it. Mandatory rules set by a parent organization in Enterprise remain in force in both cases.

## What each level can define

| Level | Possible sections | Editing screen |
| --- | --- | --- |
| **Organization** | all, including Enrollment | Administration → Shadow AI |
| **Device group** | collection, websites; in Enterprise, installed applications, conversations in WSL, browser extensions, model controls | Fleet → Groups |
| **Device** | the same usage sections as the group | device page → Device policy |

These settings remain organizational by nature: **Enrollment** (who can join, from which network), **AI platforms** (names shown in Discovery and platform blocking) and signed agent updates. A group or a device can neither override nor weaken them — these are fleet decisions, not usage decisions.

A device belongs to only one group at a time: there is no priority to arbitrate between several groups. Removing it from a group returns it to the organization policy.

## Who sees the provenance

The editor displays the current scope ("Organization policy", "Group override", "Device override") and, for each inherited section, an "**Inherit · section name**" checkbox that names the screen the section comes from — the group on a device page, the organization on a group page. Provenance follows the **last writer**: a section inherited from the parent organization and then overridden by the group is attributed to the group.

![Milvago - Who sees the provenance](/img/docs/en/introduction-heritage-configuration-02.png)

## Revisions, in order

Each save produces a **newer revision**, and the effective policy of a device adds up the revisions of its layers. A device never applies a revision older than the one it holds: moving a device from one group to another, then back, only grows. This **no-rollback** rule guarantees that no assignment manipulation can put a device back on an outdated policy — for example re-imposing a block that had been removed.

Reassigning to a device the group it already carries rewrites nothing: the revision does not move and the agent sees no change.

## The full chain in Enterprise

:::enterprise

In Enterprise, the chain counts one more layer **above** the organization: the **parent organization**. A child organization can mark sections "Inherit" and receive them from its parent — see [Parent and child organizations](organisations-mere-fille.md). The effective chain of a device becomes: parent organization → organization → group → device, always section by section, and provenance names the originating screen.

Two rules complete the picture:

- single sign-on, the LDAP directory and verified e-mail domains are not inherited: each organization configures its own;
- the depth of the organization tree is bounded: an ancestry that is too deep is refused rather than read indefinitely.

:::

## Who can write what

| Policy | Required right |
| --- | --- |
| Organization policy | `policy.manage` |
| Group policy | `policy.manage` |
| Device policy | `policy.manage` |
| DLP policy, at any level | `dlp.manage` to prepare a draft, `dlp.publish` to publish it |

The right alone is not always enough: settings that expose content — enabling text collection, relaxing a privacy protection — require **fresh MFA authentication**, regardless of the level the change starts from.

See also: [Shadow AI](../administration/shadow-ai.md), [Device groups](../fleet/groupes.md), [Devices](../fleet/postes.md).

:::enterprise

[Browser extension blocking (Enterprise)](../administration/extensions-navigateur.md).

:::
