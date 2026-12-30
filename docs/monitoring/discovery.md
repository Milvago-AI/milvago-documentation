---
sidebar_position: 5
title: Discovery
---

# Web discovery

Open **Monitoring > AI inventory**. In **Add filter > Type**, enter `web`, or apply `type:web` in the search bar. Web observations require `policy.manage`. [AI inventory](./ai-applications.md) explains the same search syntax for software and services.

Web discovery shows known platforms reached and candidate domains beyond the providers already covered by your edition. Muted platforms and covered domains stay excluded. A web presence establishes that a host was reached; it does not mean Milvago collected its prompts, responses or conversation contents.

## Search the list

Use `service:gemini` for a partial domain match, `service:gemini|gpt` for alternatives, or `source:presence` / `source:candidate` to select an observation source. With `devices.read`, `device:^LT-COM` searches real device names. Without a prefix, search all available inventory metadata. **Enter** applies; clearing applies immediately.

Filtering and the exact total are computed before server pagination. **Next** keeps the query. There is no 500-domain or 256-platform cutoff in this searchable list. Limits on device detail dialogs remain separate.

The **Evidence** column distinguishes web presence from candidate classification. Expand its observation count for web details. Known platforms retain their OS-account count and, in Enterprise, blocked-attempt count. These are aggregate counts, not account identities.

## Review a candidate

On a writable instance, **Mark published candidate as promoted** is offered only for a domain present in the published catalogue. Publication is still required before promotion. **Ignore** and **Reconsider** update the classification and refresh the list. Use `state:ignored` to find ignored candidates. A read-only demo offers no mutation buttons.

Candidate classification is a review decision. It does not enable conversation collection or create a blocking rule.

To collect future candidates, open **Administration > Shadow AI > AI platforms**, enable **Discover candidate domains**, give a reason of at least eight characters, then save with fresh MFA. This also requires `privacy.manage`. An empty search result does not establish that discovery is disabled; the link in the empty state reports the saved setting and opens this configuration without changing it.

## Devices behind a service

The device list requires `devices.read` in addition to `policy.manage`; without it, the counts stay visible and the rows are plain text. Select a known platform to open the device list in either edition. Select a candidate domain in Enterprise to open its attributed devices. Community candidate counters have no device attribution, so their rows are plain text and do not match a device-name filter.

The dialog shows device names, observation counts and dates, with search and pagination. A known platform uses the organization's event-retention window. Candidate attribution uses retained detector reports, up to 30 days. Enterprise's older candidate counts can remain visible without an attributed device; the search does not assign them to a machine.

Open a device name to inspect its record. A presence, old observation or missing attribution is not proof of current execution, conversation capture or effective protection.
