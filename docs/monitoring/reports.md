---
sidebar_position: 6
title: Reports
description: Read, print and export the weekly report of AI usage.
---

# Reports

The report sums up AI usage week by week: what changed, what deserves a look and the figures behind it. It suits a security review or a management meeting. It names nobody and contains no request or response.

## Open the report

In the sidebar, click **Monitoring**, then **Reports**. You need the `reports.aggregate` permission. The screen exists in both editions, and it replaces the overview when the organization allows aggregate reports only.

1. Choose **1 week** or **4 weeks**. The report covers the latest published weeks and compares them with the same length of time just before.
2. Read **Key points**, then **To review**.
3. Under **Services**, click a service to see its teams or groups.

![Milvago - Weekly report](/img/docs/en/monitoring-reports-01.png)

## Read the report

- **Key points**: number of requests, change, first service, share of blocked requests and, in Enterprise, of sensitive requests.
- **To review**: five items at most. An item appears when a service is new, when its requests rise by at least 20% and 100 requests, when its blocked requests rise by at least 20% and 20 requests or, in Enterprise, when at least a quarter of its requests are sensitive. **View in Cartography** opens the service over the same period, if you have access to Cartography.
- **Requests per week**: the last 12 weeks.
- **Services** and **Teams** or **Groups**: totals and change. Teams come from the OIDC attribute set in [Privacy](../administration/confidentialite.md). Without it, the report uses the groups created under **Fleet**.

If a report is missing in either period, the page shows no comparison.

## Why some figures are missing

A figure is published only when it covers at least *k* distinct people. You set this threshold in [Privacy](../administration/confidentialite.md). A figure is also withheld when it would let someone work out the use of a smaller group by subtraction. This is why the total of the teams can be lower than the total of the service. **Fewer than 5 people** is not a zero.

Requests not linked to a person are not counted.

## When a week is published

A week runs from Monday to Sunday, in UTC. It appears about a day after it ends, and is never recomputed.

Hatched weeks were published before totals by service existed. They keep their previous format, cannot be compared and stay available as CSV. After an update, the page waits for the first detailed week.

## Print or export

- **Print or save as PDF** prints the displayed period.
- **Export CSV** requires `reports.export`. It downloads every published week. Choose the content first: totals by service, totals by service and team or group, or the detail by tool and model.

For an analysis by person, use [Cartography](cartographie.md).
