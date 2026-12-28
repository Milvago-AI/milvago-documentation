---
sidebar_position: 7
title: OPNsense
description: Export network flows from OPNsense to Milvago Flyby
---

# OPNsense

:::caution

This guide follows the [vendor documentation](https://docs.opnsense.org) and has not yet been validated on a physical device. Commands and menus can differ by version.

:::

## Prerequisites

- Administrator access to the OPNsense web UI.
- The probe (`192.0.2.10`) is reachable from OPNsense.
- The exporter source address `192.0.2.1` (the OPNsense address from which the export leaves) is declared in the probe, in the assistant or on the **Network** page.
- Use NetFlow v9 (UDP 2055) or IPFIX (UDP 4739) if offered by your version; v5 is not supported by the probe.

## Configuration

Reporting > NetFlow > Capture tab:

| Setting | Value |
|---|---|
| Listening interfaces | **LAN** (internal interface only) |
| WAN interfaces | the Internet-facing interface (used by the capture to determine direction) |
| Version | `9` (or IPFIX if listed) |
| Destination | `192.0.2.10:2055` (or `192.0.2.10:4739` for IPFIX) |
| Egress only | unchecked |
| Capture local | unchecked unless you need traffic of the firewall itself |

Notes:

- Add the destination as `address:port`. Several destinations may be listed, separated by commas; do not keep an unused collector.
- Click Apply and check that the capture service is running.
- The active/inactive timeout and template interval may not be configurable in the web UI. If they are not, accept the defaults, then check on the probe that templates arrive regularly (**Inputs over the last 24 hours** on the overview); if the interval is above 10 minutes or flows are reported late, raise it with the vendor documentation for your version.
- Sampling is not offered in the UI; leave it that way.
- The Reporting > NetFlow > Cache tab (local data aggregation) is not needed by the probe; it can stay disabled.

## Making sure export is pre-NAT

- The capture follows the interfaces under "Listening interfaces". Select **LAN** only. Packets observed on LAN still carry the workstation address, as source NAT applies on the Internet-facing interface.
- Do **not** select the WAN interface as a listening interface: flows there show the translated address and the probe would raise "exports after address translation".
- Known caveat: if several LAN-side interfaces or VLANs exist, select each of them (not their parent port).

## Application and host names

This exporter has no application or host field: volume is attributed only to addresses exclusive to a service, and DNS evidence covers the rest.

## Verification

- Reporting > NetFlow > Capture: the service shows as running.
- Interfaces > Diagnostics > Packet Capture: interface towards the probe, host `192.0.2.10`, port 2055 (or 4739); packets from `192.0.2.1` should appear.
- Probe **Inputs over the last 24 hours** on the overview: packets, flows and templates for `192.0.2.1` within a few minutes; no "exports after address translation" alert.
