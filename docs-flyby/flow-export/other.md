---
sidebar_position: 8
title: Other device
description: Export network flows from a device without a dedicated guide
---

# Other device

Your firewall, router or switch has no guide here? It can work with Flyby if it exports **NetFlow v9** or **IPFIX**. Look for "NetFlow", "IPFIX" or "flow export" in the vendor documentation.

:::caution

Milvago has not validated these settings on every device. Test on a pilot device first.

:::

## Settings to apply

| Setting | Value |
| --- | --- |
| Collector address | The probe address, for example `192.0.2.10` |
| Format and port | NetFlow v9 on UDP `2055`, or IPFIX on UDP `4739` |
| Source address | The address declared on the **Network** page, for example `192.0.2.1` |
| Interface | The LAN side, before NAT |
| Active timeout | 60 seconds |
| Inactive timeout | 15 seconds |
| Template interval | 10 minutes at most |
| Sampling | None (1:1) |

Export both directions of the traffic, and IPv6 if your network uses it. If the device lets you choose the fields, include those listed in the [requirements](index.md#requirements).

## Application and host names

If your device can add them to its export, turn on one of these fields:

| Field | Number |
| --- | --- |
| Application name (`applicationName`) | 96 |
| Application identifier (`applicationId`), with the table that gives the names | 95 |
| HTTP host (`httpRequestHost`) | 460 |

Without them, volume is attributed only to addresses used by a single service. DNS covers the rest.

## If the device cannot export

- **NetFlow v5 or sFlow only:** the probe does not read these formats. Check whether an update adds NetFlow v9 or IPFIX.
- **Another device on the path:** export from an internal router or switch that sees the traffic before NAT.
- **No export possible:** use [DNS alone](../dns.md). The diagnostic lists the services looked up, without volume or machine count.

## Check that it works

1. Declare the exporter on the **Network** page, or in the assistant.
2. Turn on the export, then open a few websites from a workstation.
3. On the overview, look at **Inputs over the last 24 hours**. Packets, flows and templates should appear within a few minutes.

If nothing appears, see the [table of checks](index.md#check-that-it-works).
