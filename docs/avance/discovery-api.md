---
sidebar_position: 7
title: Discovery API and MCP
---

# Discovery API and MCP

`GET /api/discovery/inventory`, `GET /api/detection/candidates` and the known-platform device detail return `window_days` for current web presence: `min(31, event_retention_days)`. This bounds current counters, independently of the retention of stored observations. It does not change local software state or candidate review decisions.

Supplying observation dates to the current inventory or candidates endpoint returns HTTP **409** with `error: "async_required"`; dates are never silently ignored. Use `POST /api/history/jobs` with the inventory family and follow the authenticated job and its pages. Historical capabilities and current permissions still apply. Interactive event, conversation, cartography and export periods longer than 31 days also return `async_required`; identified detail endpoints retain access across the configured retention.

This reference is for administrators automating discovery queries or connecting an assistant. Give the API key or MCP connection only the permissions needed for the intended action. See [AI inventory](../monitoring/ai-applications.md) to interpret the observations.

## Unified inventory search

The device lists behind a platform or a candidate domain require `policy.manage` and `devices.read`.

Environment details and local provider destinations also require `devices.read`. Without that permission, global search omits these details and the environment filter is unavailable; web-service search retains its separate `policy.manage` permission. With `identity=aliases`, local environment details and local provider destinations are excluded from the search, so they cannot reveal a real device name indirectly.

`GET /api/discovery/inventory` returns `items`, the exact matching `total` and `next_cursor`. Each source is authorized separately: `discovery.read` for local discovery, `policy.manage` for web observations and `events.read` for Enterprise native inventory. Individual visibility is required. A key without any authorized source receives 403.

Use parameters `app`, `service`, `device`, `vendor`, `type`, `environment`, `source`, `state` or `query`. Declare every regex field with a repeated `regex` parameter. For example: `?service=gemini%7Cgpt&regex=service&device=%5ELT-COM&regex=device&limit=50`. `device` means the displayed device name and requires `devices.read`; without that permission, `query` does not inspect device names. `identity=aliases` searches aliases only.

Keep the same filters with the returned cursor. Page size is 1–100. Fields allow up to 20 values of 200 UTF-8 bytes each; `query` allows one value of 100 bytes. Regex validation and the five-second read budget apply before results are returned. Name resolution fails explicitly beyond 10000 devices. A limit or timeout returns an error, not partial results. Missing vendor or attribution metadata remains unknown. This HTTP read does not add a new MCP tool.

## API and MCP {/* #api-and-mcp */}

[API keys](../mon-profil/cles-api.md) keep only the intersection of their own permissions and their creator’s current rights. Existing custom roles and keys are not automatically expanded.

| Action | Permission and endpoint |
| --- | --- |
| Read applications, environments, activity, evidence, visibility and runs | `discovery.read`; `GET /api/discovery/applications`, `GET /api/discovery/environments`, `GET /api/discovery/events`, `GET /api/discovery/evidence/{id}`, `GET /api/discovery/coverage`, `GET /api/discovery/runs`. Device details additionally require `devices.read`. |
| Download a Linux or Windows collector binding | `discovery.manage` and `devices.read`; `GET /api/discovery/devices/{id}/system-binding`. Requires individual device visibility; contains public binding data only. |
| Review an application | `discovery.manage`; `PUT /api/discovery/applications/{id}/review`. |
| Configure sources | `discovery.manage`; `GET`/`PUT /api/discovery/settings`. Saving requires an interactive session, reason and fresh MFA. |
| Edit, validate, simulate and publish the catalogue | `discovery.catalog.manage`; `GET`/`PUT /api/discovery/catalog/draft`, `POST /api/discovery/catalog/compile`, `POST /api/discovery/catalog/evaluate`, `POST /api/discovery/catalog/publish`. Publication requires an interactive session, reason and fresh MFA. |
| Request or cancel collection | `discovery.run`; `POST /api/discovery/runs` or `POST /api/discovery/runs/{id}/cancel`. Already approved sources remain the limit. |
| Aggregate summary | `reports.aggregate`; `GET /api/discovery/summary`, subject to the effective anonymity threshold. |

Lists accept `limit` up to 100 and return continuation cursors. Environment details require `device_id`; pass `scope` to select the exact environment. Relationships return `relations_next_cursor` for the next request’s `cursor`.

Enterprise MCP exposes bounded read tools with the `discovery_` prefix, plus `discovery_compile` and `discovery_evaluate` for pure validation and simulation. It cannot enable sources, execute collection, publish a catalogue or change review decisions. Its device and privacy checks are the same as the API’s. The `discovery_system_binding` MCP tool exports the same public Linux or Windows binding with `discovery.manage`, `devices.read` and individual device visibility.

`GET /api/discovery/coverage?device_id=…` filters visibility sources for one device before pagination, including missing reports. Enterprise MCP accepts the same optional `device_id` argument on `discovery_coverage`. Keep the device filter when using the returned cursor. These reads still require `discovery.read`, `devices.read` and individual visibility.

## Device authorization and NIST

`GET /api/discovery/applications/{id}/locations` groups complete device locations with `discovery.read`, `devices.read` and individual visibility. `GET /api/discovery/applications/{id}/instances?device_id=…` filters evidence for one device. Locations include separate current presence and execution assessments.

| Action | Permission and endpoint |
| --- | --- |
| Read the NIST coverage profile | `discovery.read`; `GET /api/ai-governance/framework`. |
| Read effective device authorization | `discovery.read`, `devices.read` and individual visibility; `GET /api/ai-governance/effective?device_id=…&application_id=…`. |
| Read policy or decision history | `governance.read` and individual visibility; `GET /api/ai-governance/policy`, `GET /api/ai-governance/history`. |
| Validate a YAML/JSON draft | `governance.manage`; `POST /api/ai-governance/validate` with `source`. No save or publication. |
| Publish a document | `governance.manage`; `PUT /api/ai-governance/policy` with `revision`, `document` and `reason`. Interactive session, individual visibility and recent MFA required. |
| Read device exceptions | `governance.read` or `ai.governance.approve`, `devices.read` and individual visibility; `GET /api/ai-governance/exceptions?device_id=…`. |
| Approve or revoke an exception | `ai.governance.approve`, `devices.read` and individual visibility; `POST /api/ai-governance/exceptions` or `POST /api/ai-governance/exceptions/{id}/revoke`. Interactive session, reason and recent MFA required. Approval also requires `device_id`, `rule_id`, current policy `revision` and `expires_at`. |

Enterprise MCP adds `discovery_locations`, the optional `device_id` argument to `discovery_instances`, and read-only `ai_governance_framework`, `ai_governance_policy`, `ai_governance_effective` and `ai_governance_history`. It does not publish rules or approve exceptions. See [AI authorizations and NIST](../administration/ai-governance.md) for precedence, evidence limits and exception expiry.

Delegated exception approvers do not need `governance.manage`. With `ai.governance.approve`, `devices.read` and individual visibility, `GET /api/ai-governance/approval-options?device_id=…&application_id=…` returns only the applicable exception options and their revision. Reading device exceptions accepts either `governance.read` or `ai.governance.approve`, together with `devices.read` and individual visibility. Approval never grants publication rights.

## Declared AI systems registry

`governance.read` and individual visibility are required to read `GET /api/ai-governance/systems`. The result contains `revision` and `document`, whose version 1 contains a `systems` list. Save the complete document with `governance.manage` and `PUT` on the same endpoint, including its current `revision` and a `reason`; this requires an interactive session and recent MFA. API keys cannot edit the registry.

`POST /api/ai-governance/systems/validate` accepts a YAML or JSON string in `source`, with `governance.manage`. It validates the format without saving. The registry supports 128 declarations, 16 values per list and a total document limit of 256 KiB. Groups and devices are checked within the organization when saving.

Enterprise MCP provides the read-only `ai_governance_systems` tool with `governance.read` and the same visibility checks. There is no MCP operation to edit the registry. Registry changes keep authorization policy revisions and device exceptions unchanged.
