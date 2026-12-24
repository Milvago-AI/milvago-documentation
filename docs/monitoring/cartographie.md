---
sidebar_position: 3
title: Map
---

# Request map

The map helps you understand which people and applications use each AI service, and which models are observed. Access **Monitoring > Cartography** with the `cartography.read` permission. Aggregate-only readers use Reports instead.

## Explore a service

1. Choose the period. **Refine filters** opens the other criteria.
2. In **Guided view**, choose a service card. It shows requests, people, applications, identified models and the blocked count.
3. The service opens in four columns: **People → Browsers / applications → Service → Models**.
4. Select a person, application or model to narrow the view. Select the same value again to remove it. Search the people list or show more entries when needed.
5. Open **Observed paths** to inspect exact combinations and their counts. The columns are summaries; they do not imply that every person used every application or model.
6. **View these requests** or a path's **Journal** opens Conversations with the current period and selection. **All services** returns to the overview.

The guided view includes all flows returned for the period, without a ten-person display window. An unknown model stays **Unattributed**; it is never guessed.

If loading times out or the result is too large, shorten the period or refine the filters, then retry. A map containing more than 10,000 distinct paths is refused explicitly; Milvago does not display a truncated map as a complete result.

## Options and full diagram

**Advanced options** contains the people picker, **Hide people (overall usage)** and saved views. Hiding people groups usage by applications, services and models; person identifiers are omitted from path links.

**Full diagram** retains the ribbons and side filters for cross-analysis. Ribbon width represents requests. This diagram displays up to ten people at once; its counters and people picker identify the window. Switching view clears the selection while retaining filter exclusions. Applied exclusions remain indicated and can be reset.

An OS account is informational, not a verified person. The attribution explanation and separate navigation count are available in Advanced options. Navigations and inventories are never converted into requests.

## Reports and exports

Open **Reports and exports** for the [synthesis report](rapport-synthese.md) and JSON/CSV export. This menu requires `events.read` and `exports.create`. They use the current period, selection and exclusions. Revealed identities require the corresponding permission and verification.

If no requests match, the page shows an explicit empty state. Enterprise also exposes detected sensitivity; Community does not expose that indicator.
