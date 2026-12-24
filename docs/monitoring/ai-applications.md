---
sidebar_position: 4
title: AI inventory
---

# AI inventory

Web presence counts and their device drill-down cover the last **31 days at most**, or the organization's event retention when shorter. The screen displays this window separately from storage retention. Local software describes current state. This does not reduce retention or delete older observations.

For an observation period or older retained data, choose **New historical request**. The form opens without submitting a task; select the period and prepare the results explicitly. Availability depends on your permissions and the instance's historical task configuration. Interactive event and conversation lists accept periods of at most 31 days; longer periods return `async_required`. Identified details remain accessible according to their retention and permissions.

Use this screen to find AI software and services on your devices: agent harnesses, applications and inference engines. Check what Milvago observed and when, then decide whether the software or service is allowed in your organization.

Open **Monitoring > AI inventory**. Local discovery is available in Community and Enterprise with `discovery.read`. Device locations, environments and evidence also require `devices.read` and permission to view individual data under the effective privacy policy.

## Search and filters

Environment details and local provider destinations also require `devices.read`. Without that permission, global search omits these details and the environment filter is unavailable; web-service search retains its separate `policy.manage` permission. With `identity=aliases`, local environment details and local provider destinations are excluded from the search, so they cannot reveal a real device name indirectly.

Software and web services share one list and the same search bar as Conversations and Agentic coding. Press **Enter** to apply a query. **Add filter**, on the right, updates the query too. Clearing the search applies immediately.

Without a prefix, Milvago searches all available inventory metadata: application names and identifiers, service domains, vendor, type, environment, source, observation state and technical review. Device names are included when you have `devices.read`. This does not search conversation contents or raw evidence.

| Prefix | Searches |
| --- | --- |
| `app:` | Application name or identifier; web service name or domain. |
| `service:` | Observed service domain or attributable provider destination. |
| `device:` | Real device name, with `devices.read`. |
| `vendor:` | Vendor recorded in the available catalogue metadata. |
| `type:` | `software` or `web`. |
| `environment:` | Observation scope, available environment name, kind or image; `browser` for web observations. |
| `source:` | Recognition source, signature identifier or native inventory method; `presence` or `candidate` for web observations. |
| `state:` | Observation state, candidate classification or local application's technical review. |

All fields accept case-insensitive regular expressions. A partial value matches without `.*`: `service:gemini` matches a domain containing “gemini”. Use `service:gemini|gpt` for alternatives, `device:^LT-COM` for a device-name prefix, or `app:(claude|cursor) environment:host|wsl` to combine fields. Values repeated within one field are alternatives; different fields must match the same observation.

The filter and total are computed before server pagination, across every authorized source. **Next** retains the query; changing it returns to the first page. There is no automatic 24-hour restriction on inventory search.

Missing metadata is not guessed: `vendor:` cannot find an unknown vendor. In Community, candidate-domain counters have no device attribution, so they cannot match `device:`. Enterprise can match candidate reports retained for 30 days; older counts remain unattributed. Known-platform device attribution is available in both editions. Muted domains and services already covered by the edition remain excluded from web discovery.

Expressions are bounded. Lookarounds, backreferences, control characters and excessive repetitions are rejected. A query that exceeds the read budget returns an error instead of a partial result. Narrow the query and retry.

## Read the observations

A report can cover only part of a device’s inventory. When the server accepts a report, it removes observations for that device that are more than 48 hours old. A recently removed application can therefore remain visible. If the device is offline, check when it last reported before drawing conclusions.

On a large instance, the list may initially show **Preparing inventory**. Leave the screen open: results appear automatically when preparation finishes. This state does not mean there are no observations or that discovery is disabled.

Search for an application, then open its side panel. The evidence and governance status answer different questions:

| Observation | What it establishes |
| --- | --- |
| Presence indication | A name, image or other metadata matches a signature. |
| Installed | An installation record matches the catalogue. |
| Execution observed | A process was observed and matched a signature at the displayed time. |
| Interface recognized | A reachable HTTP interface matched a signature. |
| Provider connection observed | Network metadata declares a known provider destination, within the displayed scope. |
| Provider domain queried | The host requested a catalogue provider domain. This establishes neither a successful DNS response nor a connection or guest application. |

An image name does not establish execution. A connection to OpenAI does not identify OpenClaw or Hermes. Signature matches can be imitated or produce false positives; examine the source and date before acting. **To review**, **Authorized**, **Unauthorized** and **False positive** are your review decisions, not automatic blocking rules.

The **Environments** tab groups hosts, virtual machines, WSL distributions, container engines, containers and endpoints. Names and endpoint addresses appear when available. Open an environment to inspect its relationships; use **Next** for further relationships. **Activity** shows changes and provider observations. **Visibility** shows source availability and access failures. Missing, partial or old observations never establish absence.

In **Activity**, select an event to open its details in the right-hand panel while keeping the event list visible. The panel shows the device, observation scope and event date above the available evidence.

Apply `type:web` in the same list to view [web discovery](./discovery.md), with `policy.manage`. Detailed conversations remain in their own monitoring views.

Enterprise’s existing device inventory feeds this same list when you also have `events.read`. A software/device pair is counted once even when several sources observe it. Its recognition methods, first observation, vendor and catalogue risk classification remain available in the side panel. These presence indications complement stronger evidence; they do not replace it. Existing native-tool monitoring and conversations remain available.

In an environment’s side panel, **Request a collection** requests a collection with the already approved sources. The device must retrieve its policy before starting. Follow the request in **Visibility > Collection requests**; with `discovery.run`, use **Cancel collection** while it is waiting or running. Cancellation does not delete evidence already received. An expired request means the device did not finish within the request window, not that no AI is present.

If a source becomes unavailable, previous observations can remain visible. Check their date and the source status before treating them as current activity.

Open a VM, WSL distribution, container engine or container under **Environments**, then choose **Check device visibility** or the **Device visibility** tab. Source statuses are loaded for that device only, with **Next** for further sources. These statuses describe the device; they do not certify full visibility inside every guest. An unavailable guest channel can leave software unknown even when the VM itself is listed.

## Examples

| Situation | How to read the result |
| --- | --- |
| Ollama uses a different port on a device | Milvago can use the observed processes and listening ports. The default port is not the only way to recognize the service. |
| A stopped container uses an OpenClaw image | The image can establish a presence indication. It does not establish that OpenClaw ran. |
| A VM exposes a recognizable interface | A reachable interface can be recognized when HTTP identification is enabled. Assigning it to a particular VM requires separate confirmation. |
| A VM has no exposed interface and contacts OpenAI | An available network source may reveal the provider destination. That observation alone cannot name OpenClaw, Hermes or another application inside the VM. |

Milvago does not require an agent inside the VM for the supported discovery methods. It still needs a usable interface, authorized guest-tool access or attributable network observations. If none is available, the application inside the VM remains unknown.

## Activate sources

With `discovery.manage`, open **Discovery sources**. Sources start disabled. Choose the required sources and interval, enter a reason, then save with fresh MFA. The effective collection policy can still prohibit collection. Activation affects future observations.

| Source | What you can expect |
| --- | --- |
| Device | Accessible installation records, processes and listening services. Portable applications can remain invisible to installation inventory. |
| Containers | Names, images and published services; running applications when their processes can be checked. This includes Docker Desktop and compatible engines when their local API is accessible. |
| VM / WSL | Environments visible to the installed virtualization software. Listing an environment does not reveal its applications. WSL inspection depends on a compatible Windows collector, an already-running distribution, its signed-in owner and authorized guest access; see the local setup guide. |
| Guest tools | Additional observations from tools already available inside supported VMs, with separately configured authorized access. |
| HTTP identification | Recognition of an accessible application's public interface. A protected or modified interface may remain unidentified. |
| Network destinations | Provider observations when the source is available. On Windows, Milvago can observe a request to find a known provider’s domain. This does not prove a connection or identify an application inside a VM. No additional driver is installed. The Windows domain observation concerns the host; it cannot be assigned to a particular VM. |

The host DNS view does not cover all DNS activity from Docker Desktop containers. Check container-source availability separately; an empty host DNS view does not establish that containers are inactive.

## Configure or extend discovery

For device-side prerequisites, container access and guest tools, see [Local discovery setup](../administration/discovery-setup.md). Access depends on the account used by the Milvago service: a VM or container running on the same device is not automatically accessible.

Use **Recognition catalogue** to adapt application recognition, validate a signature and simulate its result before publication. See [Recognition catalogue](../administration/discovery-signatures.md) for the visual editor and YAML examples.

For automated consultation, see [Discovery API and MCP](../avance/discovery-api.md). Enterprise MCP supports reading and simulation; it does not activate sources or change review decisions.

## What discovery sends

Reports contain the application, environment, observation date and supporting evidence. They do not include conversation prompts or responses, full command lines or recognized HTTP page contents. Conversation collection and blocking have their own settings; marking an application unauthorized here does not enable them.

When a collection or evaluation reaches its limit, the results are partial. Milvago keeps the positive observations it can report and does not interpret the unexamined part as an absence. On a device with many Debian packages, successive collections inspect different bounded parts of the package list. Check **Visibility** and observation dates before making a decision.

## When nothing appears

Check source activation, the agent version and service access, then **Visibility** and the latest observation date. Inspect container API access and the hypervisor’s available channels. A guest without accessible tools, an exposed interface or an attributable network observation remains unknown. Reports carry metadata and proof references, without HTTP bodies, business arguments or conversation contents. Recognition does not itself provide conversation capture or blocking.

For device-specific authorization, review dates and exceptions, see [AI authorizations and NIST](../administration/ai-governance.md). **Locations** groups observations by device; **Evidence** shows how recognition was established and can be filtered by the selected location.
