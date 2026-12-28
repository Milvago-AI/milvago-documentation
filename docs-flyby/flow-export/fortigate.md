---
sidebar_position: 2
title: FortiGate (FortiOS)
description: Export network flows from FortiGate (FortiOS) to Milvago Flyby
---

# FortiGate (FortiOS)

:::caution

This guide follows the [vendor documentation](https://docs.fortinet.com) and has not yet been validated on a physical device. Commands and menus can differ by version.

:::

## Prerequisites

- Administrator access to the FortiGate (CLI or web UI).
- The probe address (`192.0.2.10`) is reachable from the FortiGate. A policy or route may be needed if it sits behind another interface.
- The exporter source address (`192.0.2.1`) is declared in the probe, in the assistant or on the **Network** page.
- FortiOS exports NetFlow v9 on UDP 2055. Use that, not IPFIX.

## Configuration

### 1. Global NetFlow settings

```
config system netflow
    set collector-ip 192.0.2.10
    set collector-port 2055
    set source-ip 192.0.2.1
    set active-flow-timeout 1
    set inactive-flow-timeout 15
    set template-tx-timeout 10
end
```

- `active-flow-timeout` is in minutes (1 minute = 60 s).
- `inactive-flow-timeout` is in seconds.
- `template-tx-timeout` is in minutes (10 = 600 s). The packet-based `template-tx-counter` may also be set; whichever limit is reached first triggers a resend.
- Depending on the version, the collector may be configured under `config collectors` instead of `collector-ip`/`collector-port`; the `source-ip` option may be named `interface-select-method` / `interface` instead. Check `set ?` on your build.
- On a multi-VDOM unit, these settings belong to the management/root VDOM; check the documentation for your version.

### 2. Enable the sampler on the LAN interface

```
config system interface
    edit "port1"
        set netflow-sampler rx
    next
end
```

`port1` is the LAN-side interface. Values: `disable`, `tx`, `rx`, `both`.

Web UI: Network > Interfaces > edit the interface; the NetFlow option is not shown in all versions, so use the CLI when in doubt.

Do not enable a sample rate other than 1:1. Do not enable the sampler on the WAN interface.

## Making sure export is pre-NAT

- Use `set netflow-sampler rx` on the LAN interface. `rx` records traffic as it enters the FortiGate, before the source NAT applied by the firewall policy, so workstation addresses are preserved.
- Avoid `tx` or `both` on the WAN interface: those flows carry the translated address.
- With `both` on the LAN interface, return traffic is also exported (still internal addresses); this is accepted but doubles the volume. `rx` alone is enough for a first pass.
- Known caveat: confirm in your version that sessions handled by hardware offload (NP/SoC acceleration) are still exported on the interface. If volumes look low, test with offload disabled on the relevant policy.

## Application and host names

NetFlow v9 already carries the application ID (IE 95) and sends the application table as options, so there is nothing to add to the collector settings. The firewall policy should have an Application Control profile for applications to be identified.

## Verification

On the FortiGate:

```
diagnose test application sflowd 3
```

The command can vary by version. Check that the collector counters increase.

Optionally capture to confirm traffic:

```
diagnose sniffer packet any "host 192.0.2.10 and udp port 2055" 4 10
```

On the probe: **Inputs over the last 24 hours** on the overview shows packets, flows and templates for `192.0.2.1` within a few minutes. No "exports after address translation" alert should appear.
