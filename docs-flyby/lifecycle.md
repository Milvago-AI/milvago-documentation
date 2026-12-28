---
sidebar_position: 6
title: Collection and data
description: Collection state, kept reports and purge
---

# Collection and data

The **Lifecycle** page shows the state of the collection, keeps reports on the probe and purges the data.

![Collection and data page, with two kept reports](/img/flyby/en/lifecycle.png)

## Collection state

| State | Meaning |
| --- | --- |
| **Collection in progress** | The probe records. The page shows the start date and the oldest date kept. |
| **Collected data purged** | The probe relays DNS but records nothing more. |

There is no stop button and no end date. The probe keeps the last 30 days and deletes older data as it ages.

## Keep a report {/* #keep-a-report */}

1. Under **Keep a report**, choose the language and the format.
2. Select **Keep the report**.

The report appears under **Kept reports**. Select its name to open it, or **Delete** to remove it. The probe keeps 50 files or 64 MiB at most. When the space is full, delete reports before you keep another.

Kept reports stay after a purge.

## Purge {/* #purge */}

:::danger

A purge cannot be undone. Download or keep the reports you need first.

:::

1. Under **Purge**, tick the confirmation box.
2. Enter the administrator password.
3. Select **Purge the collected data**.

![Page after a purge: the collection has ended and only kept reports remain](/img/flyby/en/lifecycle-purged.png)

| Deleted | Kept |
| --- | --- |
| Activity, counters, addresses and fingerprints | Kept reports |
| Organization name and partner details | Administrator account and certificate |
| Sanctioned tools and their history | DNS servers, upstream resolvers and allowed networks |
| Declared exporters and sign-in journal | Catalog |

After a purge, the probe records nothing more. It keeps relaying DNS until you [remove the DNS configuration](dns.md#remove-the-configuration). To run a new diagnostic, start with a new data volume.
