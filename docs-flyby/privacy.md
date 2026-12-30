---
sidebar_position: 2
title: Privacy and retention
description: What the probe keeps, for how long, and what it never records
---

# Privacy and retention

## Before you start

Inform staff and, where applicable, employee representatives, according to local law and your organization's rules. This page is not legal advice.

## What the probe keeps

| Data | Form | Kept for |
| --- | --- | --- |
| AI service addresses | Address and associated catalog domain | 30 days |
| Activity | Hourly totals per service | 30 days |
| Machines | Keyed fingerprints, never the address | 30 days |
| Queries outside the catalog | A count only | 30 days |
| Interface sign-ins | Time, result and source address of the administrator | 30 days |
| Declared network addresses | DNS servers, resolvers, exporters and administration networks | See [Purge](lifecycle.md#purge) |
| Database copy made by an update | Same data as the database | 7 days |
| Kept reports | HTML or PDF file | Until you delete them |

The secret behind the machine fingerprints stays in memory. It changes each time the probe restarts.

## What is never written to disk

- individual DNS queries and individual flows;
- domain names outside the catalog;
- application or host names that match no AI service;
- workstation addresses in clear, and machine names.

The probe cannot see who used a service or what was sent. It sends no telemetry.

Technical logs contain neither names outside the catalog nor workstation addresses in clear. Your container engine decides how long they are kept.

## Purge {/* #purge */}

You can delete the collected data at any time from the [Lifecycle page](lifecycle.md#purge). The table on that page lists what is deleted and what is kept.
