---
sidebar_position: 3
title: Cisco IOS XE
description: Export network flows from Cisco IOS XE to Milvago Flyby
---

# Cisco IOS XE

:::caution

This guide follows the [vendor documentation](https://www.cisco.com/c/en/us/support/index.html) and has not yet been validated on a physical device. Commands and menus can differ by version.

:::

## Prerequisites

- Privileged EXEC access; a platform and licence that support Flexible NetFlow.
- The exporter source interface carries `192.0.2.1`, and that address is declared in the probe, in the assistant or on the **Network** page.
- The probe (`192.0.2.10`) is reachable from the router (VRF if applicable).
- Use `netflow-v9` on UDP 2055, or `ipfix` on UDP 4739.

## Configuration

### 1. Flow record

```
flow record FLY-RECORD-V4
 match ipv4 source address
 match ipv4 destination address
 match ipv4 protocol
 match transport source-port
 match transport destination-port
 collect transport tcp flags
 collect counter bytes long
 collect counter packets long
 collect timestamp absolute first
 collect timestamp absolute last
```

- On older releases the timestamp lines are `collect timestamp sys-uptime first` / `last`.
- For IPv6, create a second record with `match ipv6 source address`, `match ipv6 destination address`, `match ipv6 protocol` and the same transport/collect lines.

### 2. Flow exporter

```
flow exporter FLY-EXPORTER
 destination 192.0.2.10
 source GigabitEthernet0/2
 transport udp 2055
 export-protocol netflow-v9
 template data timeout 600
```

- `source` must be the interface whose address is `192.0.2.1` (a loopback is fine).
- For IPFIX: `transport udp 4739` and `export-protocol ipfix`.
- With a VRF, add `vrf <name>` under the exporter if the probe is in that VRF.

### 3. Flow monitor

```
flow monitor FLY-MONITOR-V4
 record FLY-RECORD-V4
 exporter FLY-EXPORTER
 cache timeout active 60
 cache timeout inactive 15
```

Repeat for IPv6 with `FLY-RECORD-V6` if needed.

### 4. Apply on the LAN interface

```
interface GigabitEthernet0/1
 ip flow monitor FLY-MONITOR-V4 input
```

If you created the IPv6 monitor, also add `ipv6 flow monitor FLY-MONITOR-V6 input` to the interface.

Flexible NetFlow is not sampled unless you configure a sampler; do not add one.

## Making sure export is pre-NAT

- Apply the monitor `input` on the **inside** (LAN) interface. Ingress features run before the NAT outside translation, so the workstation's own address is recorded.
- Do **not** apply it `output` on the outside interface, or `input` on the outside interface for the Internet side: those records carry translated addresses.
- Known caveat: the order of NetFlow and NAT in the pipeline can differ on some platforms and versions (for instance for inside-to-outside traffic on certain ASR/ISR models). If the probe raises "exports after address translation", compare the exported source addresses with a capture and move the monitor.

## Application and host names

Use Flexible NetFlow over IPFIX. In the flow record, add `collect application name` and, optionally, `collect application http host`. On the exporter, add `option application-table` so the probe can resolve application IDs to names.

## Verification

```
show flow monitor FLY-MONITOR-V4 cache
show flow exporter FLY-EXPORTER statistics
show flow interface GigabitEthernet0/1
```

- The cache shows source addresses that are workstation (private) addresses, not the NAT pool address.
- Exporter statistics show packets sent increasing and no send failures.

On the probe: **Inputs over the last 24 hours** on the overview shows packets, flows and templates for `192.0.2.1` within a few minutes.
