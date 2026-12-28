---
sidebar_position: 6
title: Frequently asked questions
description: Short answers for administrators and partners
---

# Frequently asked questions

## Does Flyby block AI services?

No. It observes only. To apply usage rules, use [Milvago AI](/docs/).

## Can it see what employees type?

No. It never sees the content of a connection. It counts lookups, connections and volume.

## Can it name the people or machines involved?

No. It counts machines with keyed fingerprints and never shows an internal address. It does not know user names.

## Does it send data to Milvago?

No. Its only outbound connections go to the DNS resolvers you declare. There is no telemetry.

## Does it need flow export?

No. DNS alone shows which services are looked up. Flows add volume, connections and a number of machines.

## Why does ChatGPT have no volume when Claude has one?

Some services use addresses reserved for them: their traffic can be measured. Others share addresses with many sites. Their volume appears only if your firewall [names the application or the host](flow-export/index.md#application-and-host-names).

## How long should it run?

Long enough to cover normal activity, for example a few full working weeks. The probe keeps 30 days at most.

## Can one probe cover several sites?

Yes, if their DNS servers and exporters can reach it. The report does not separate the sites. Use one probe per site to compare them.

## Can one probe be used for several customers?

No. A probe holds one diagnostic. Use a new container and a new volume for each organization.

## What happens if the probe stops?

Name resolution continues through your usual resolver. The diagnostic has a gap for that time. See [If the probe stops](dns.md#if-the-probe-stops).

## Can I add an AI service to the catalog?

No. The catalog is part of the image and is signed. You can [share unknown addresses](administration.md#help-improve-the-catalog) with Milvago.

## Does it see staff who work from home?

Only if their DNS or traffic goes through your network, for example over a VPN that uses your DNS servers.
