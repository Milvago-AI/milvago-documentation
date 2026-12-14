---
sidebar_position: 4
title: Demo instance
---

# Demo instance

An Enterprise demo lets visitors explore fictional activity and try configuration settings without saving them. Its synthetic fleet refreshes every five minutes.

![Milvago - Demo instance](/img/docs/en/avance-demo-instance-01.png)

## Try the configuration

Change switches, edit fields and explore the configuration drawers. Your changes remain in the current draft: **Save** and **Publish** are disabled. Validation and simulation previews do not save anything. Discard the draft or reload the page to return to the saved settings.


## Put the demo into service

1. From the Docker operations host, prepare the two demo variables in deployment secrets.
2. Start the dedicated `compose.demo.yaml` stack without exposing any service other than its proxy.
3. Open the public URL and sign in with the demo account.
4. Check that a modification action is refused and synthetic data is visible before sharing the URL.

## The two variables

| Variable | Effect |
| --- | --- |
| `MILVAGO_DEMO_READONLY` | prevents saving configuration or other persistent console changes, regardless of the caller’s role. Supported validation and simulation previews remain available without saving a draft. |
| `MILVAGO_DEMO_MCP_KEY` | demo MCP key displayed on the profile page — **and nowhere else**, and only if the instance is read-only: an instance that accepts writes can manufacture its own keys, and a client instance must never display a credential it did not create |

**Device ingestion** (`/v1`, `/v2`, `/v3`) remains deliberately out of the flag's scope: it is how the data arrives, and it requires a device credential that no visitor holds.

## The stack

`compose.demo.yaml` is a self-contained stack, distinct from the main compose: no published port except those of the **proxy**, no Community instance, and everything that is not the proxy is cut off from the Internet. Four layers enforce read-only:

1. **The edge**: browsing, signing out, switching organization and the explicitly supported draft validation/simulation requests are allowed. Configuration saves remain refused. Device ingestion, metrics, extensions and installers are not exposed publicly. The read-only MCP endpoint remains separately protected.
2. **The server**: `MILVAGO_DEMO_READONLY`.
3. **The role**: the demo account can read activity, retained fictional content, inventory, coverage and governance. It also has the permissions needed to open configuration and catalogue pages. These permissions do not override the demo server’s refusal to save changes.
4. **The identity**: password change and signup disabled — otherwise a visitor changes the shared password and locks out the following ones.

![Milvago - The stack](/img/docs/en/avance-demo-instance-02.png)

## No downloadable agent

The demonstration does not distribute an agent or deployment credential. Configuration pages let visitors try unsaved drafts with their permitted scope; shared configuration is never changed. Administration pages outside the demonstration role remain hidden.

## The demo data

The generator provisions what a device credential cannot reach, then speaks the **real agent protocol**: nothing is written into the event tables behind the server's back — sealing, classification, attribution and retention go through the code a client's fleet exercises.

- 30 days of history posted once, then a **wave every five minutes**: retention bounds the database, nothing is bulk-deleted.
- Content entirely invented (documentation ranges, example domains), therefore presented in clear text: the visitor sees the extent of what the product can retain.
- A synthetic default fleet of 25 devices, a quarter native (both collection channels side by side), without any person name.
- Twelve themes rotate over an hour — spike of blocked uploads, detected secrets, uncovered platform, denied model… — so a visitor who stays sees the **shape** change, not only the counters rise.

![Milvago - The demo data](/img/docs/en/avance-demo-instance-03.png)

## Agentic coding examples

In Enterprise, open **Monitoring → Agentic coding** to explore fictional Codex, Claude Code, Claude Desktop (including Agent) and Antigravity App, CLI and IDE sessions. The demo includes several exchanges per session, fenced code, token counters, attachments, refused requests, missing-content examples and a long session for browsing earlier messages. The content follows the device's language: English, French, Spanish or Brazilian Portuguese.

After updating the demo, rebuild and restart its **seeder** service. It adds the initial native examples to existing demo fleets without resetting their saved state or replaying browser history. Regular five-minute waves then continue adding varied sessions.

These examples demonstrate the session explorer, not a complete execution trace or proof of native-client support. Codex OTLP examples have requests and usage counters without response text. Antigravity examples remain fictional and do not qualify its collection or protection. No commands are run and no source files are modified by the example transcripts.

## Inventory and governance examples

Open **Monitoring → AI inventory** to explore fictional OpenClaw and Hermes observations, Ollama on a custom port, Docker Desktop containers and WSL environments. An image name is shown as an indication; an observed process is shown as execution. A guest without sufficient visibility remains unavailable, and a host DNS query is never presented as a connection from that guest. Open an event to see its details in the side panel.

The demo includes declared AI uses, review dates, risks and rules that allow a tool for the organization but deny it on one device. Declarations and authorizations remain separate from the technical observations.

The Enterprise WSL examples include fictional Claude Code and Codex requests and responses, the WSL badge and coverage for each client. They illustrate the separate WSL file reader. Codex OTLP examples elsewhere still contain requests and usage without response text. All transcripts are fictional and do not prove code execution or complete client coverage.
