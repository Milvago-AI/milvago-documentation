---
sidebar_position: 4
title: Palo Alto Networks (PAN-OS)
description: Export network flows from Palo Alto Networks (PAN-OS) to Milvago Flyby
---

# Palo Alto Networks (PAN-OS)

:::caution

This guide follows the [vendor documentation](https://docs.paloaltonetworks.com) and has not yet been validated on a physical device. Commands and menus can differ by version.

:::

## Prerequisites

- Administrator access to the firewall (web UI or CLI), and a way to commit.
- PAN-OS exports **NetFlow v9 only**; use UDP 2055. IPFIX is not available on this platform.
- The probe (`192.0.2.10`) is reachable from the firewall.
- The address the firewall exports from (here `192.0.2.1`) is declared in the probe, in the assistant or on the **Network** page.
- No sampling: export every flow (1:1). If sampling is ever applied, volumes are scaled and short connections may be missed; the report says so.
- The LAN interface is a Layer 3 interface (for example `ethernet1/2`). NetFlow is not available on every interface type (for example Layer 2 or tunnel interfaces); check the documentation for your version.

## Configuration (web UI)

### 1. NetFlow server profile

Device > Server Profiles > NetFlow > Add:

- Name: `FLY-NETFLOW`
- Template Refresh Rate: 10 minutes (and the packet counter, if offered, left at its default)
- Active Timeout: 1 minute (= 60 s)
- Export Enterprise Fields: leave it off, unless you want App-ID (see the section on application and host names below)
- Servers > Add: name `probe`, NetFlow Server `192.0.2.10`, Port `2055`

PAN-OS has no separate inactive timeout setting; flows are also exported when a session ends.

### 2. Assign the profile to the LAN interface

Network > Interfaces > Ethernet > `ethernet1/2` > Config (or Advanced) > **NetFlow Profile** = `FLY-NETFLOW` > OK.

### 3. Exporter source address

By default the export leaves from the interface the route to the probe selects. To force `192.0.2.1`, set a service route: Device > Setup > Services > Service Route Configuration > Customize > NetFlow > choose the source interface/address. Then commit.

## Configuration (CLI sketch)

```
set shared server-profile netflow FLY-NETFLOW export-enterprise-fields no
set shared server-profile netflow FLY-NETFLOW template-refresh-rate minutes 10
set shared server-profile netflow FLY-NETFLOW active-timeout 1
set shared server-profile netflow FLY-NETFLOW server probe host 192.0.2.10 port 2055
set network interface ethernet ethernet1/2 layer3 netflow-profile FLY-NETFLOW
commit
```

Syntax varies by version; use `?` completion to confirm.

## Making sure export is pre-NAT

- Assign the NetFlow profile to the **internal (LAN) interface** only, so flows are observed on the LAN side where the workstation address is still present.
- Do **not** assign it to the Internet-facing (untrust) interface: records there carry translated addresses.
- Known caveat: records contain the original addresses as seen on the ingress interface; confirm on your version that the source address field is the pre-NAT one (see Verification). If NAT fields are exported as extra elements, the probe uses only the standard source/destination address fields listed in [Export network flows](index.md#requirements).

## Application and host names

In Device > Server Profiles > NetFlow, tick **PAN-OS Field Types**. The profile then exports the App-ID (field 56701). The CLI sketch above leaves enterprise fields off: turn them on to export App-ID (check the exact option name on the device).

## Verification

- On the firewall, confirm the profile is listed on the interface (Network > Interfaces) and that the commit succeeded.
- Capture `udp port 2055` traffic from `192.0.2.1` on the probe side. The source addresses inside the flow records must be workstation addresses.
- On the probe, **Inputs over the last 24 hours** shows packets, flows and templates for `192.0.2.1` within a few minutes. No "exports after address translation" alert should appear.
