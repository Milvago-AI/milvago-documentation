---
sidebar_position: 1
title: Reference
description: Ports, container options, variables, limits and commands
---

# Reference

## Ports

| Port | Protocol | Use |
| --- | --- | --- |
| 53 | UDP and TCP | DNS relay |
| 2055 | UDP | NetFlow v9 |
| 4739 | UDP | IPFIX |
| 8443 | TCP | Web interface (HTTPS) |

## Container options {/* #container-options */}

| Option | Why |
| --- | --- |
| `--read-only` | The probe writes only to its data volume |
| `--cap-drop ALL --cap-add NET_BIND_SERVICE` | Port 53 without root. The probe does not start without this capability. |
| `--security-opt no-new-privileges` | No process can gain rights |
| `--memory 4g` | Memory limit. The probe adapts to it. |
| `-v flyby-data:/data` | All the data of the probe. One probe per volume. |
| `--restart unless-stopped` | Restart with the host |

The container runs as user `65532`. The image contains no shell.

## Environment variables {/* #environment-variables */}

The default values suit most networks. A wrong value prevents the probe from starting, and the log says which one.

| Variable | Default | Use |
| --- | --- | --- |
| `FLYBY_HTTPS_ADDR` | `:8443` | Listening address of the interface |
| `FLYBY_DNS_ADDR` | `:53` | Listening address of the DNS relay |
| `FLYBY_NETFLOW_ADDR` | `:2055` | Listening address for NetFlow v9 |
| `FLYBY_IPFIX_ADDR` | `:4739` | Listening address for IPFIX |
| `FLYBY_EVIDENCE_MIN_DAYS` | `2` | Days needed for **Confirmed by DNS resolution** (1 to 30) |
| `FLYBY_EVIDENCE_MIN_RESOLUTIONS` | `3` | Resolutions needed for the same level (1 to 1000) |
| `FLYBY_CORR_TOLERANCE` | `5m` | Time allowed between a DNS answer and a flow (up to `1h`) |
| `FLYBY_MAP_GRACE` | `6h` | Time an address is remembered after its DNS answer expires (up to `168h`) |
| `FLYBY_SELF_RESOLVE_EVERY` | `15m` | How often the probe looks up the catalog domains itself (`0` turns it off, otherwise `1m` to `24h`) |
| `FLYBY_DATA_DIR` | `/data` | Data directory |

Changing the evidence thresholds changes the reports. Their technical appendix shows the values used.

## Commands

Run them with `docker exec flyby flyby-cli <command>`.

| Command | Use |
| --- | --- |
| `version` | Print the version |
| `health` | Check that the probe answers. The exit code is not 0 if it fails. |
| `reset-password` | Set a new administrator password. Needs `docker exec -it`. Ends every session and lifts a lock. |
| `reset-ui-access` | Allow every network to reach the interface again |
| `export-unknown` | Print the service addresses of unknown type, in CSV |

## Limits

| Item | Limit |
| --- | --- |
| History | 30 days |
| Administrator accounts | 1 |
| Password | 12 to 128 characters |
| Organization name | 200 characters |
| Partner name | 100 characters |
| Partner contact details | 200 characters |
| Partner logo | PNG or JPEG, 512 KB, 2000 × 2000 pixels |
| Kept reports | 50 files or 64 MiB |
| Session | 30 minutes without activity, 12 hours in total |
| Failed sign-ins | Delays from the 5th, 15-minute lock at the 10th |
| Free space before an alert | 256 MiB |
| Interface certificate | 825 days, renewed at start-up during the last 30 |
| Flow formats | NetFlow v9 and IPFIX |
| Traffic linked to AI services | TCP and UDP, port 443 |
