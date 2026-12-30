---
sidebar_position: 16
title: Local discovery setup
---

# Local discovery setup

This guide is for the administrator preparing a device for discovery. First enable the appropriate sources in **Monitoring > AI inventory**. Then check the access described below. Enabling a source in the console does not grant operating-system permissions.

A VM must be visible to the service account and running before guest access is attempted. Milvago does not start a stopped VM. Guest tools are optional: use an existing authorized access when you need to inspect applications inside the VM. Do not put guest credentials in recognition signatures.

For an explanation of the results, return to [AI inventory](../monitoring/ai-applications.md).

Container names and images remain presence indications. Execution is shown only when the available access channel provides sufficient verification. On Linux, a user-owned container engine also needs matching process information from the operating system. On Windows, container API observations currently provide presence indications; they do not establish execution inside the engine’s Linux VM.

With rootless Podman, a container may be listed while its execution remains unconfirmed if the operating system cannot link the process to that container, for example when cgroup tracking is disabled. Check **Visibility**, the engine configuration and the service account’s access before interpreting a missing execution result as an absence of AI.

For rootless containerd on Linux, including a runtime isolated by RootlessKit, the collector needs access to the local API socket and verifiable host process information. A standard socket location is `/run/user/<uid>/containerd-rootless/containerd.sock`. Process ownership and cgroup membership must agree with the runtime information before Milvago confirms execution. If a namespace, permissions or a custom socket prevents that verification, check **Visibility**; the container name or image alone remains a presence indication. This does not make a socket hidden inside a Desktop VM accessible.

For K3s on Linux, Milvago also checks the local containerd socket at `/run/k3s/containerd/containerd.sock`. Enable the container source for the device, then check **Visibility**. Confirmation of execution requires access to the runtime API and matching operating-system process information. If K3s runs inside a Desktop VM, this socket is not automatically accessible from the host.

## Connect containers

Docker Desktop and alternatives are visible through the compatible APIs they expose to the service account. A hidden engine inside their VM is not automatically accessible. A VM may expose no interface and still produce a provider observation through an available network source; that does not identify its guest application.

On Windows, supported local API channels are `\\.\pipe\docker_engine`, `\\.\pipe\dockerDesktopLinuxEngine` and `\\.\pipe\podman-machine-default`. The Podman-specific channel allows discovery when Docker is already using its default pipe. Custom Podman machine pipe names require local administrator configuration. Rancher Desktop requires its Docker-compatible API or a containerd socket accessible to the collector; an engine hidden inside its VM remains outside this visibility. On Linux, symbolic links to the same socket are collected as one environment. Distinct sockets and Windows pipes remain separate, even when they report the same engine identifier; one engine exposed through distinct channels can therefore still appear more than once.

For a custom local Docker-compatible API channel, create `config/discovery-runtime-channels.json` in the agent’s private data directory. Use `version: 1`, the enrolled `device_id`, and a `channels` array of absolute Unix socket paths or local Windows pipe paths such as `\\.\pipe\podman-custom` (escape backslashes in JSON). The file is limited to 16 KiB and 32 channels. On Linux, the file and every parent must be root-owned and protected from user writes; the file must use mode `0600`. On Windows, restrict it to administrators and the agent service. Network URLs, remote pipes and commands are refused. Container discovery must also be authorized in Milvago. The source “Configured runtime channels” reports whether this local configuration was accepted; container source visibility reports actual API access. This configuration does not start an engine or a VM. Automatic discovery of arbitrary custom channels remains unavailable.

```json
{"version":1,"device_id":"<enrolled-device-id>","channels":["/run/custom/podman.sock"]}
```

Container names, image references and published ports are declarations from the runtime API. They help investigation but are not software attestations. A recognized interface on a published host port does not, on its own, prove execution inside the reported container.

## Configure virtual machine access

On Windows, agents with per-user VM inventory can supplement the service account's inventory with VirtualBox registrations and running VMware Workstation VMs belonging to a signed-in, non-administrator account. This does not grant access inside those VMs or establish that an AI application is running. Signed-out accounts and custom VirtualBox configuration locations can remain outside this visibility. Check **Visibility** before interpreting an empty result.

Guest access configuration belongs in the agent's private data directory at `config/discovery-guests.json`, bound to its enrolled `device_id`. Authorize only known VM UUIDs. Hyper-V additionally requires a protected `config/discovery-secrets/<name>.xml` credential created for the agent service identity. Do not put credentials in YAML or API requests. Only VMs observed running are queried. After a confirmed authentication refusal, correct the local configuration or credential before retrying. Temporary errors, such as a timeout or tools still starting, are retried at subsequent authorized collections. QEMU Guest Agent uses a local host channel without guest credentials: an unavailable channel is retried on subsequent authorized runs and can recover when the tools become ready.

For VirtualBox on Windows, set `hypervisor` to `virtualbox`, `vm_id` to the VM UUID, `username` to the authorized guest account, and `credential_file` to a `<name>.password` leaf. Store only that account’s password in the protected `config/discovery-secrets/<name>.password` file, accessible only to administrators and the agent service. The VM must be visible to the service account, with Guest Additions running and `/usr/bin/python3` installed. This channel does not start a stopped VM. A partial guest inventory can retain positive detections while keeping visibility incomplete.

When the installed agent supports guest HTTP discovery, enabling HTTP recognition together with both guest-access permissions also checks HTTP services listening on IPv4 loopback inside the authorized Linux VirtualBox guest. No host port forwarding or Milvago installation inside the VM is needed. The agent uses the actual listening ports, including changed ports, and the paths from the recognition catalogue. A recognized interface appears under that VM; it does not establish execution of its application or a connection to an external provider. This path does not cover IPv6-only or HTTPS-only services, other guest network namespaces, or guests without working authorized Guest Additions access. Check **Visibility** when a result is missing. Slow services, redirects and oversized responses leave visibility incomplete; they do not mean that no AI service is present.

On a Linux host, agents that support guest HTTP discovery can perform the same checks through an already configured libvirt/QEMU Guest Agent channel. Set `hypervisor` to `libvirt` and `vm_id` to the VM UUID in the local guest-access file. The Linux guest needs `/usr/bin/python3` and an available QEMU Guest Agent channel that permits the fixed discovery command. Enable HTTP recognition and both guest-access permissions. This also uses the actual guest listening ports without exposing them to the host. It does not start a stopped VM or install Milvago in the guest. A refused or unavailable channel leaves visibility incomplete; review the guest tools and host access with the endpoint administrator.

For VMware Workstation on Windows, set `hypervisor` to `vmware`, `vmx_file` to the exact local `.vmx` path already represented in the inventory, `vm_id` to that inventory registration identifier, and `credential_file` to a `<name>.json` leaf. The protected `config/discovery-secrets/<name>.json` file contains only `username` and `password`. Restrict it to administrators and the agent service. VMware Tools must be running in the Linux guest. The VM configuration file and every parent directory below the drive root must be administrator-controlled, for example in a protected tree under Program Files. Protecting only a leaf directory inside a user profile is insufficient. User-writable registrations are refused. This channel reads process metadata without running a guest command or starting a stopped VM. Both guest-access opt-ins are currently required. A provider destination alone still cannot identify the guest application.

After changing a credential, update its file modification time or edit the local guest configuration to unlock a failed access. Deployment tools that preserve both size and modification time do not automatically unlock it.

## Inspect WSL distributions

WSL registration and application inspection are separate. On a compatible Windows installation with an associated system discovery collector, process inspection currently targets WSL 2.6.3. The distribution must already be running, and its Windows owner must have a signed-in session. Milvago does not start a stopped distribution. Other versions or an unavailable user session can leave the result limited to inventory.

Enable the virtual-machine source and both guest-access permissions before configuring an authorized distribution. In the local guest-access file, use `hypervisor: "wsl"` and a `vm_id` combining the Windows account SID and distribution UUID, separated by `/`. These identify the owner and distribution, not their display names. No Linux credential is supplied. The distribution needs `/usr/bin/python3`, Python 3.9 or later with its standard `ctypes` module. The collector runs a fixed process-metadata reader; no Milvago agent is installed inside the distribution.

After an authorized collection, check **Visibility** before interpreting an empty application list. Missing access, an unsupported version or an incomplete process list does not establish absence. This discovery path collects no prompts or conversations.

## Associate the Linux system collector

The Linux installer prepares the browser connection for local browser accounts, including Firefox, and preserves existing administrator configuration. Reopen the browser after installation. If the extension still reports a disconnected agent, ask the endpoint administrator to check the installed package and browser service before enabling more discovery sources.

Linux packages that include the system collector keep it separate from the unprivileged browser service. A new organization installation provisions its identity from protected administrator-owned configuration. Network capture and access to other users’ processes still require the corresponding source permissions. A missing or refused collector remains incomplete visibility.

An existing installation keeps its enrolled identity. With `discovery.manage` and `devices.read`, open its Linux host under **Environments**, then choose **Download Linux collector binding**. Give the downloaded file to the endpoint administrator, who imports it locally:

```sh
sudo /opt/milvago-discovery/milvago-discovery-system install-anchor < milvago-linux-binding.json
sudo systemctl start milvago-discovery-enroll.service
```

The file contains the device identifier, server address and public verification key, with no device credential. The local protected installation supplies the service account. Import refuses a different organization or an incompatible existing binding; correct the installation profile before retrying. This action does not enable discovery sources.

The collector is updated by the Linux package; updating only the browser executable does not update this separate component. Its registration connection uses `/etc/milvago-discovery/milvago.toml` for an administrator-configured private CA or proxy. Guest access and custom runtime API configuration for this collector belong under `/var/lib/milvago-discovery/config/`, bound to the device identifier. Windows installations without a separate bound discovery collector retain the agent data directory. Removing the Linux component preserves identity data and administrator-modified files.

## Prepare the Windows collector association

With `discovery.manage` and `devices.read`, open the Windows host under **Environments**, then choose **Download Windows collector binding**. Give `milvago-windows-binding.json` to the endpoint administrator. It contains only the device identifier, server address, public verification key and file version. It contains no device credential.

Downloading this file does not install or start a service, grant Windows permissions or enable a discovery source. The separate collector must be present and associated locally by an administrator. Check for **Milvago Discovery Community** in Community or **Milvago Discovery** in Enterprise. If it is missing, ask the endpoint administrator to check the installed package and version; the download cannot add the component to an older installation. An unavailable collector remains incomplete visibility under **Visibility**.

When this separate collector is used, its administrator-controlled guest and runtime channel configuration belongs in `%ProgramData%\MilvagoDiscovery\community\config` or `%ProgramData%\MilvagoDiscovery\commercial\config`, according to the edition. Use the enrolled device identifier. Existing configuration in the browser agent's data directory is not automatically imported into this privileged component. Discovery, guest access and conversation collection keep their separate permissions.
