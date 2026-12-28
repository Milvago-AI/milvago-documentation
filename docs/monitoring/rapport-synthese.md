---
sidebar_position: 7
title: Synthesis report
description: Print or save a report of AI usage for the period and filters you choose.
---

# Synthesis report

The synthesis report summarizes AI usage over the period and filters displayed on the screen. It suits a security review or a management meeting. It contains metadata only: no request, no response and no file name.

It differs from [Reports](reports.md), which publishes fixed weekly figures without individuals. The synthesis report can list people, under the same name or alias as on the map.

## Create the report

1. Open [Cartography](cartographie.md) or [Conversations](conversations.md), then choose the period and filters.
2. Open **Reports and exports** and select **Synthesis report**. It opens in a new tab.
3. Check the period and **Applied filters** on the cover.
4. Select **Print or save as PDF**, then choose a printer or PDF in your browser's print window.

You need `events.read` and `exports.create` to open the menu, and `cartography.read` to read the report. It is unavailable when the organization allows aggregate reports only.

![Milvago - Cover of the synthesis report](/img/docs/en/monitoring-rapport-synthese-01.png)

## Read the report

- **Cover**: organization, period, filters, date and author.
- **Synthesis**: requests, responses, blocked requests, identified conversations, people, services, browsers or applications, models and, in Enterprise, sensitive events. **Unattributed** counts what could not be linked to a person. A chart shows requests per hour.
- **Rankings**: services, browsers and applications, models and people. Each table shows ten rows and groups the rest on one line.

![Milvago - Synthesis page](/img/docs/en/monitoring-rapport-synthese-02.png)

The figures are calculated when the page opens. Opening the report again later can give different figures; save the PDF to keep a version. Before sharing it, check whether it names people.

If the result is too large, shorten the period or add a filter, then open the report again.
