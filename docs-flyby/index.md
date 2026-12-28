---
sidebar_position: 1
slug: /
title: Milvago Flyby
description: Network diagnostic of Shadow AI, without an agent
---

# Milvago Flyby

Milvago Flyby is a free network probe that shows which AI services are used on a network without the organization's approval. It needs no agent on workstations. An IT partner can deploy it for a customer, or the organization can run it itself.

The probe collects for as long as you leave it running and keeps the last 30 days of history. You can generate a report at any time, in HTML or PDF, in English, French, Spanish or Brazilian Portuguese.

![Overview of Milvago Flyby](/img/flyby/en/overview.png)

## How it works

The probe reads two sources:

| Source | What you configure | What it shows |
| --- | --- | --- |
| **DNS** | Your DNS servers forward only the domains of known AI services to the probe | Which services are looked up |
| **Network flows** | Your firewalls or routers export NetFlow v9 or IPFIX to the probe | Measured volume, connections and machines, when they can be attributed to a service |

The probe returns DNS answers unchanged. It blocks nothing and redirects nothing. Its only outbound connections go to the DNS resolvers you declare.

You can start with DNS alone. Add flow export to measure traffic.

## What it does not show {/* #what-it-does-not-show */}

- who used a service, or what was sent;
- whether an account is corporate or personal;
- staff outside the network, or whose DNS does not go through your servers;
- services that are not in the [catalog](catalog.md);
- the volume sent to services on shared infrastructure, unless your firewall names the application or the host.

A detected service is not proof of use. A service that was not detected may still be in use.

## Flyby or Milvago AI

| | Milvago Flyby | Milvago AI |
| --- | --- | --- |
| Purpose | Diagnose AI use from the network | Monitor and govern AI use |
| Installation | One container and a network configuration | A server, with an agent and a browser extension on devices |
| Level of detail | Services, evidence, volume and a minimum number of machines | Devices, users, applications and conversations, according to your privacy settings and edition |
| Control | None | Signed usage rules applied on devices |

After a diagnostic, use [Milvago AI](/docs/) to act on what you found.

## Steps

For a first try, follow the [Quick start](quick-start.md). For a full deployment:

1. [Install the probe](installation.md).
2. [Complete the first-start assistant](first-start.md).
3. [Forward AI domains from your DNS servers](dns.md).
4. [Export network flows](flow-export/index.md), if you want measured traffic.
5. [Read the overview](overview.md), then [generate the report](report.md).
6. [Uninstall](uninstall.md) when the diagnostic is over.

Before you start, read the [privacy page](privacy.md) and inform staff as local law requires.
