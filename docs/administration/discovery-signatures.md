---
sidebar_position: 17
title: Recognition catalogue
---

# Recognition catalogue

Use this guide when an application is missing from recognition or has a different public interface. Add or edit a signature, check it in the simulator, then review the change before publishing. Publishing affects future observations.

For an explanation of the results, return to [AI inventory](../monitoring/ai-applications.md).

## Extend the recognition catalogue

With `discovery.catalog.manage`, open **Recognition catalog**. Search or create a signature in the side panel. Use the visual editor, YAML or both; validate and simulate before saving. Review added, changed and removed signatures, provider destinations and VM candidate ports before publication. Publication requires a reason and fresh MFA in an interactive session.

The standalone example below is for simulation. Merge a new signature into the existing catalogue to retain its other definitions. `http_ports` supplies VM candidates; host recognition still uses actual observed ports, including custom ports.

```yaml
version: 1
revision: 1
http_ports: [11434, 18789, 8642, 32145]
http_paths: [/, /health, /v1/health]
providers:
  - id: openai
    hosts: [api.openai.com]
signatures:
  - id: example.worker
    application_id: example-worker
    name: Example worker
    revision: 1
    sources: [host_process, guest_process, container_process]
    state: executed
    condition:
      op: eq
      field: executable
      value: example-worker
    provenance: Internal catalogue
```

The **HTTP probe paths** field accepts one path per line, up to 32 paths of 256 characters. Use public health or identification routes. `http_paths` in YAML controls the same list; when omitted, only `/` is requested. Query strings, fragments, encoded paths, traversal and full URLs are refused. Probes send GET without credentials, follow no redirects and share a bounded request/time budget across paths and ports.

The built-in Hermes interface signature uses JSON health responses at `/health` and `/v1/health`; its candidate port is 8642, while observed custom ports remain eligible. A login or protected health response stays unidentified unless another source supplies evidence. An HTTP fingerprint establishes a recognized interface, not an attestation of the software.

The built-in catalogue recognizes OpenClaw, Hermes and Ollama, plus reviewed HTTP fingerprints for Open WebUI, LibreChat, Langflow, RAGFlow, SillyTavern, LobeHub, Dify, Aphrodite Engine, LM Studio, Onyx and Jan. These fingerprints use public identification, health, manifest or API-description pages. This is a selected adaptation of Julius, not its complete probe collection. Protected interfaces, changed branding, unavailable routes or truncated responses can prevent recognition.

Choose **All HTTP responses** in the visual editor when identification requires several routes. In YAML, `all_http_responses` must be the root condition, with 2–8 `all` response groups. Each group must contain exactly one direct `eq` on `http_path`, with a distinct literal path. Add all those paths to `http_paths`. All groups must match the same endpoint in one collection, with observations at most 60 seconds old; responses from different endpoints or previous collections are never combined. The example below shows the condition only; add the HTTP source and the recognized-interface state to its signature.

```yaml
op: all_http_responses
args:
  - op: all
    args:
      - {op: eq, field: http_path, value: /}
      - {op: eq, field: http_status, value: "200"}
      - {op: contains, field: http_body, value: "<title>Example</title>"}
  - op: all
    args:
      - {op: eq, field: http_path, value: /health}
      - {op: eq, field: http_status, value: "200"}
      - {op: contains, field: http_body, value: "example-worker"}
```

The global probe budget stays bounded when paths are added. Not every endpoint is necessarily queried on every collection, so missing responses mean insufficient evidence, rather than absence of the application. Changing the factory catalogue does not replace an already published custom catalogue: merge and publish the required signatures and paths explicitly.

Every exact HTTP path used by a signature must also appear in `http_paths`. Validation rejects a signature whose required route would never be requested. The factory uses 16 routes. Up to 32 routes are supported, leaving room for custom signatures. Update agents before applying an extended plan. Each collection still makes at most 128 requests; adding routes can reduce the number of endpoints checked in one pass.
