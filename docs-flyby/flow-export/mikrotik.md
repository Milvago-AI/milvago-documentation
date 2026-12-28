---
sidebar_position: 5
title: MikroTik (RouterOS)
description: Export network flows from MikroTik (RouterOS) to Milvago Flyby
---

# MikroTik (RouterOS)

:::caution

This guide follows the [vendor documentation](https://help.mikrotik.com) and has not yet been validated on a physical device. Commands and menus can differ by version.

:::

## Prerequisites

- Administrator access to the router (WinBox, WebFig or CLI).
- Traffic Flow supports NetFlow v9 and IPFIX (RouterOS v7); do not use version 5 (not supported by the probe).
- The probe (`192.0.2.10`) is reachable from the router.
- The exporter source address `192.0.2.1` is assigned to the router and declared in the probe, in the assistant or on the **Network** page.
- The LAN is a bridge interface, here `bridge-lan`.

## Configuration

### 1. Enable Traffic Flow on the LAN interface only

```
/ip traffic-flow
set enabled=yes interfaces=bridge-lan \
    active-flow-timeout=1m inactive-flow-timeout=15s \
    cache-entries=128k
```

Do not leave `interfaces=all` (see below). Do not enable `packet-sampling`.

WinBox: IP > Traffic Flow > Settings.

### 2. Target (the probe)

NetFlow v9, UDP 2055:

```
/ip traffic-flow target
add dst-address=192.0.2.10 port=2055 version=9 \
    src-address=192.0.2.1 \
    v9-template-refresh=20 v9-template-timeout=10m
```

IPFIX instead, UDP 4739:

```
/ip traffic-flow target
add dst-address=192.0.2.10 port=4739 version=ipfix \
    src-address=192.0.2.1
```

- `v9-template-timeout=10m` (600 s) meets the template refresh requirement. The IPFIX target has an equivalent template option on some versions; check `?` on yours.
- `src-address` must match the declared exporter.
- Use `cache-entries` large enough for your connection count; if the cache fills, flows are lost.

## Making sure export is pre-NAT

- Traffic Flow reports on the interfaces you list. With `interfaces=bridge-lan`, packets are observed on the LAN side, where the workstation address is still present.
- Do **not** use `interfaces=all` or include the WAN interface: flows seen on the WAN interface carry the translated (masqueraded) address and would also duplicate traffic.
- If LAN ports are bridge ports, set the bridge itself (`bridge-lan`), not the individual ports.
- Known caveat: connections handled by FastTrack are not seen by Traffic Flow after the first packets, so volumes can be understated. Disable the FastTrack rule (`/ip firewall filter`) while the probe collects if the router can bear the load. Bridge hardware offload can also hide traffic from Traffic Flow; check on your model.

## Application and host names

This exporter has no application or host field: volume is attributed only to addresses exclusive to a service, and DNS evidence covers the rest.

## Verification

```
/ip traffic-flow print
/ip traffic-flow target print
/tool sniffer quick ip-address=192.0.2.10 port=2055
```

- The sniffer should show UDP packets from `192.0.2.1` to `192.0.2.10:2055` (or 4739).
- Look at a few captured payloads, or at `/ip firewall connection print`, to confirm workstation addresses are the ones in the LAN.

On the probe: **Inputs over the last 24 hours** on the overview shows packets, flows and templates for `192.0.2.1` within a few minutes.
