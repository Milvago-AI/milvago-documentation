---
sidebar_position: 3
title: Glossary
description: Terms used in the interface and the report
---

# Glossary

| Term | Meaning |
| --- | --- |
| **App-ID, application control** | A firewall function that recognizes the application inside a connection |
| **Bypass** | A connection to an encrypted DNS resolver, which avoids your DNS servers |
| **Catalog** | The signed list of AI services and domains built into the probe |
| **Conditional forwarder** | A DNS server rule that sends the queries of one domain to a chosen address |
| **Evidence level** | How strongly the data supports the use of a service |
| **Exclusive address** | An address used by a single vendor, whose traffic can be attributed |
| **Exporter** | A firewall, router or switch that sends flow records |
| **Flow** | A record of a connection: addresses, ports, volume and times, without content |
| **IPFIX, NetFlow v9** | The two flow formats that the probe reads |
| **Kept** | Flows that concern an AI service or a bypass. The others are discarded in memory. |
| **Machine** | A workstation counted by a keyed fingerprint, never named |
| **NAT** | Address translation. After it, all machines appear under one address. |
| **Resolution** | A successful lookup of an AI domain. The probe counts one per service and per minute at most. |
| **Sanctioned** | Allowed by the organization |
| **Sampling** | Exporting only part of the packets. Volumes are then estimated. |
| **Shadow AI** | AI services used without the organization's approval |
| **Template** | The description of the fields that an exporter sends before its flows |
| **Upstream resolver** | The DNS server that answers the queries relayed by the probe |
