---
sidebar_position: 2
title: Overview
description: Findings, evidence levels, charts, inputs and alerts
---

# Overview

The overview shows what was found over 24 hours, 7 days or 30 days. It reloads every 30 seconds.

![Overview, with the finding, the alerts, the three figures and the detected services](/img/flyby/en/overview.png)

The screenshots show fictional data from a probe that has been running for a short time.

## The finding

The title gives the number of unsanctioned AI services. The line below splits it by [evidence level](#evidence-levels). Services that were not seen on the first day of the history are named there too.

Choose the period at the top right. **Generate the report** opens the [Report](report.md) page.

## The three figures

![Volume sent, machines and DNS bypass](/img/flyby/en/overview-facts.png)

| Figure | Meaning |
| --- | --- |
| **Sent to unsanctioned services** | Measured volume. The note says for how many services it could be measured. |
| **Machines** | The highest number of machines seen on a single service. It is not a total. |
| **DNS bypass** | Connections to encrypted DNS resolvers, which avoid your DNS servers |

## Detected services

![Detected services, with their evidence, activity, volume and machines](/img/flyby/en/overview-services.png)

Services **To review** come first, then the **Sanctioned** ones.

| Column | Meaning |
| --- | --- |
| **Evidence** | The evidence level, over the whole history kept |
| **Activity** | One cell per hour or per day. The shade is relative to the service's own peak: do not use it to compare two services. |
| **Resolutions** | Successful lookups, one per minute at most, and the number of days |
| **Sent** | Volume sent, then received |
| **Machines** | Number of machines, then connections |

Use **Sanction** or **Remove** to change the status of a service. See [Sanctioned tools](tools.md).

### Evidence levels {/* #evidence-levels */}

| Level | Meaning |
| --- | --- |
| **Confirmed by traffic** | Connections were measured to addresses used only by this service, or your firewall named the service in its flow export. |
| **Confirmed by DNS resolution** | The service was looked up on at least 2 days or at least 3 times, with no traffic proof. No volume is given. |
| **Isolated hint** | Fewer lookups than that. |

The evidence level and the first trace use the whole history kept, whatever period you select.

### Read the values

- **"—"** means that no volume could be attributed. It does not mean zero.
- **Resolutions** are a minimum, because DNS caches hide some lookups.
- **Machines** are a minimum over the last 30 days. The count is the highest reached between two restarts of the probe.
- **"At least N"** means that some machines could not be counted.
- **"Not measurable"** means that the export happens after NAT, that too few flows have arrived to tell, or that the service was seen only from public IPv4 addresses. A single workstation using AI can also look like NAT.
- **Not seen on the first day of the history kept** does not always mean new. Once 30 days are kept, an older trace may have been deleted.

## Activity chart

Select a measure above the chart. The current hour or day is marked, because it is still growing.

![Chart of the volume sent to AI services](/img/flyby/en/overview-chart-sent.png)

| Measure | Shows |
| --- | --- |
| **Resolutions** | Lookups of AI services |
| **Volume sent** | Measured volume sent to AI services |
| **Bypass** | Connections to encrypted DNS resolvers |
| **Flows** | All flows received from the exporters. Use it to check that they work without a break. |
| **Outside the catalog** | DNS queries that should not reach the probe. The normal value is zero. |

## Inputs over the last 24 hours {/* #inputs */}

This section tells you whether the probe receives data.

![Inputs, with the DNS counters, the configuration check and one line per exporter](/img/flyby/en/overview-inputs.png)

| Item | Meaning |
| --- | --- |
| **Latest query from a declared DNS server** | If it stays old, check the [DNS configuration](dns.md). |
| **Configuration check** | Time of the last test with `flyby-test.milvago.ai` |
| **Packets, Flows** | What the exporter sent |
| **Kept** | Flows that concern an AI service or a bypass |
| **Templates** | Must be at least 1. Without a template, flows cannot be read. |
| **Sampling** | **none**, or the rate, for example `1:100` |
| **Last seen, Latest flows (hour)** | Time of the last packet, and hour of the last flows |

## This diagnostic

The last section shows the organization, the diagnostic identifier, who runs it, the catalog revision and the sanctioned tools. The same identifier appears in the report.

## Alerts {/* #alerts */}

Alerts appear above the figures. They matter for the diagnostic: the report repeats those that affect the measurements.

| Alert | What to do |
| --- | --- |
| No DNS query for more than 6 hours | Check the [DNS configuration](dns.md) with the test domain. |
| Queries outside the catalog | Check that your DNS servers forward only the AI domains. |
| No upstream resolver answers | Check the resolvers on the **Network** page and the path from the probe. |
| No declared DNS server or resolver is usable | You entered the probe's own address. Correct the **Network** page. |
| No flow for more than 6 hours | Check the exporter and the network path. |
| Export after address translation | Move the export to the LAN side, before NAT. |
| Flow records lost | Check the receive buffer, the load on the host and the network path. Volumes and machines are minimums. |
| Breaks in the flow numbering | An exporter restarted or was silent. The missing amount cannot be measured. |
| Datagrams that could not be decoded | Normal for a few minutes after a restart. If it continues, check the format and the template interval. |
| Small receive buffer | [Raise `net.core.rmem_max`](installation.md#prepare-the-host) on the host, then restart the container. |
| Catalog older than 30 days | [Update the probe image](administration.md#update-the-probe). |
| Domains added by an update | Apply the [DNS configuration](dns.md#after-a-catalog-update) again. |
| Less than 256 MiB free | Free space on the volume. |
| Machine limit reached | The affected counts are minimums. |
