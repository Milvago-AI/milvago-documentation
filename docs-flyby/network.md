---
sidebar_position: 5
title: Network settings
description: Change DNS servers, resolvers, exporters and allowed networks
---

# Network settings

The **Network** page holds the addresses given in the [assistant](first-start.md#4-network). The rules for each field are the same.

![Network page](/img/flyby/en/network.png)

## Change an address

1. Open **Network** and edit the lists, one address per line.
2. Enter the administrator password.
3. Select **Save**.

The change applies within a few seconds, without a restart. The history is kept.

| Change | What to do |
| --- | --- |
| Add a DNS server | Save, then apply the [DNS configuration](dns.md) on it. |
| Remove a DNS server | Remove the configuration from it first. Otherwise the probe answers `REFUSED` to its queries. |
| Add an exporter | Save, then [turn on the export](flow-export/index.md). |
| Remove an exporter | Its new flows are ignored. What it already sent stays in the history for up to 30 days. |
| Restrict the interface | Include the network you are connecting from. The probe refuses a list that would lock you out. |

If you can no longer reach the interface, [reset the access](administration.md#recover-access).

This page is not available after a purge.
