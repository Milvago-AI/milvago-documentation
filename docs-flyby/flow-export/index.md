---
sidebar_position: 1
title: Export network flows
description: Send NetFlow v9 or IPFIX records to the probe
---

# Export network flows

Flow export lets the probe measure traffic to AI services. It is optional: without it, the diagnostic relies on DNS only.

## Guides

| Platform | Application or host names |
| --- | --- |
| [FortiGate (FortiOS)](fortigate.md) | Yes, with application control |
| [Cisco IOS XE](cisco-ios-xe.md) | Yes, over IPFIX |
| [Palo Alto Networks (PAN-OS)](palo-alto.md) | Yes, with App-ID |
| [MikroTik (RouterOS)](mikrotik.md) | No |
| [pfSense](pfsense.md) | No |
| [OPNsense](opnsense.md) | No |
| [Other device](other.md) | Depends on the device |

:::caution

These guides follow each vendor's documentation and have not yet been validated on physical devices. Menus and commands can differ by version. Test on a pilot device first.

:::

In the examples, the probe is `192.0.2.10` and the exporter is `192.0.2.1`. Replace them with your own addresses.

## Requirements {/* #requirements */}

- **Format:** NetFlow v9 on UDP 2055, or IPFIX on UDP 4739. NetFlow v5 and sFlow are not supported.
- **Location:** export on the LAN side, before address translation (NAT). After NAT, the probe cannot count machines.
- **Source address:** it must match an exporter declared in the assistant or on the **Network** page.
- **Timers:** 60 seconds for active flows and 15 seconds for inactive flows. Send templates at least every 10 minutes.
- **Sampling:** none (1:1). With sampling, volumes are scaled and short connections may be missed. The report says so.
- **Fields:** source and destination addresses and ports, protocol, bytes, packets, start and end times, and TCP flags if available.

The probe keeps only totals for flows to AI services. It discards everything else in memory.

## Application and host names {/* #application-and-host-names */}

Most AI services run on shared infrastructure, so an address alone does not identify them. If your firewall adds the application or host name to its export, the probe can attribute volume, connections and machines to the service.

The probe compares each name with its catalog in memory. It discards any name that matches no service.

## Check that it works {/* #check-that-it-works */}

On the overview, look at **Inputs over the last 24 hours**. Packets, flows and templates should appear for each exporter within a few minutes.

| What you see | What to check |
| --- | --- |
| Nothing | The declared exporter address, the probe address, the UDP port and any firewall on the path |
| Packets but no templates | The template interval; wait for one full interval |
| An alert about export after address translation | Move the export to the LAN interface, before NAT |
| Fewer machines than expected | Sampling, or an interface that is not exported |
