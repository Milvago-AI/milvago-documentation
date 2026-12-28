---
sidebar_position: 2
title: Quick start
description: From an empty host to the first detected service
---

# Quick start

This page takes you from an empty Linux host to the first detected AI service. It uses DNS only. You can add network flows later.

You need a Linux host with Docker, the image reference supplied by Milvago, and administrator access to one DNS server.

In the examples, the probe is `192.0.2.10`, your DNS server is `192.0.2.21` and your usual resolver is `192.0.2.53`.

## 1. Start the probe

[Verify the image](installation.md#verify-the-image), then start it:

```bash
docker volume create flyby-data
docker run -d --name flyby --restart unless-stopped \
  --read-only --cap-drop ALL --cap-add NET_BIND_SERVICE \
  --security-opt no-new-privileges --memory 4g \
  -v flyby-data:/data \
  -p 53:53/udp -p 53:53/tcp \
  -p 2055:2055/udp -p 4739:4739/udp -p 8443:8443/tcp \
  <image>@sha256:<digest>
docker logs flyby
```

The probe is ready after a few seconds. The log then shows the certificate fingerprint and the setup token.

## 2. Complete the assistant

Open `https://192.0.2.10:8443`, check the certificate fingerprint, then follow the [six steps](first-start.md).

![First step of the assistant, with the setup token and the administrator account](/img/flyby/en/setup-administrator.png)

On the **Network** step, enter `192.0.2.21` as the DNS server and `192.0.2.53` as the upstream resolver.

## 3. Configure your DNS server

Open **DNS configuration**, enter the probe address and your usual resolver, then download the file for your server. Apply it with the guide for [Windows Server](dns/windows-server.md), [BIND](dns/bind.md), [Unbound](dns/unbound.md) or [dnsmasq](dns/dnsmasq.md).

![DNS configuration page, with the probe address, the usual resolver and the file to download](/img/flyby/en/dns.png)

## 4. Check the path

From a workstation that uses this DNS server:

```bash
nslookup flyby-test.milvago.ai
```

On the overview, **Configuration check** shows the time of the test.

## 5. See the first services

Open an AI service from the same workstation, then reload the overview. The service appears as an **Isolated hint**, then as **Confirmed by DNS resolution** once it has been looked up often enough.

![Overview of a probe that has just started, with the detected services](/img/flyby/en/overview.png)

## Next

- [Export network flows](flow-export/index.md) to measure volume and count machines.
- [Read the overview](overview.md) to interpret the figures.
- [Generate the report](report.md).
