---
sidebar_position: 6
title: pfSense
description: Export network flows from pfSense to Milvago Flyby
---

# pfSense

:::caution

This guide follows the [vendor documentation](https://docs.netgate.com/pfsense) and has not yet been validated on a physical device. Commands and menus can differ by version.

:::

## Prerequisites

- Administrator access to the pfSense web UI.
- Internet access on the firewall to install the package (or an offline package source).
- The probe (`192.0.2.10`) is reachable from pfSense.
- The exporter source address `192.0.2.1` (the pfSense address from which the export leaves) is declared in the probe, in the assistant or on the **Network** page. The source follows the routing table; use the interface that owns that address, or a floating/outbound route if needed.
- pfSense has no built-in NetFlow exporter; the `softflowd` package is used.

## Configuration

### 1. Install

System > Package Manager > Available Packages > search `softflowd` > Install.

### 2. Configure

Services > softflowd:

| Setting | Value |
|---|---|
| Enable | checked |
| Interface(s) | **LAN** (internal interface only) |
| Host | `192.0.2.10` |
| Port | `2055` (NetFlow v9) or `4739` (IPFIX) |
| Netflow version | `9` (or `10` for IPFIX, if offered) |
| Sampling | none / 1:1 (leave empty) |
| Flow tracking level | full (needs source/destination IP, ports, protocol) |
| Max flows | large enough for the connection count (for example 8192 or more) |

Save, then apply. Timeouts:

- If the form exposes expiry settings, set the maximum flow lifetime (active timeout) to 60 s and idle expiry to 15 s.
- If it does not, add the equivalent softflowd options in the package's extra-options field if present (`-t maxlife=60 -t general=15 -t tcp=15`), or accept the package defaults and note that long-lived flows will be reported late. The package defaults may exceed the recommended timers.
- softflowd resends v9/IPFIX templates frequently (every few packets), so the 10-minute template rule is met.

### 3. Firewall rule

If the probe is behind another interface, make sure outbound UDP from pfSense to `192.0.2.10` on the chosen port is allowed (rules for traffic originating from the firewall itself are not required by default).

## Making sure export is pre-NAT

- softflowd captures packets on the interface it is bound to. Bind it to **LAN**: packets there carry the workstation's own address, because outbound NAT happens on the WAN interface.
- Do **not** bind it to WAN, or to both: WAN flows show the translated address and the probe would raise "exports after address translation".
- Known caveat: if LAN is a bridge or VLAN parent, select the interface that actually carries the IP addresses of the workstations (the bridge or the VLAN interface), not its member ports.

## Application and host names

This exporter has no application or host field: volume is attributed only to addresses exclusive to a service, and DNS evidence covers the rest.

## Verification

- Status > Services: `softflowd` is running.
- Diagnostics > Packet Capture: interface LAN (or the egress interface towards the probe), protocol UDP, port 2055 (or 4739); confirm packets from `192.0.2.1` to `192.0.2.10`.
- Shell (optional): `softflowctl dump-flows` (if present) lists active flows with private source addresses.

On the probe: **Inputs over the last 24 hours** on the overview shows packets, flows and templates for `192.0.2.1` within a few minutes.
