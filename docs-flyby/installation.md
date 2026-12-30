---
sidebar_position: 3
title: Install the probe
description: Requirements, image download and verification, container start
---

# Install the probe

## Requirements

- A Linux host, amd64 or arm64, with Docker or a compatible engine.
- 2 vCPU, 4 GB of RAM and 20 GB of disk.
- A local disk for the data volume. Do not use NFS, SMB or another network file system.
- A GitHub account to which Milvago has given access to the image, and a [classic personal access token](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry#authenticating-with-a-personal-access-token-classic) limited to `read:packages`.
- HTTPS access from the host to `ghcr.io` and `pkg-containers.githubusercontent.com`, to download the image.
- [cosign](https://docs.sigstore.dev/cosign/system_config/installation/), to verify the image.

### Ports

| Port | Protocol | Use | Allow from |
| --- | --- | --- | --- |
| 53 | UDP and TCP | DNS relay | Your declared DNS servers |
| 2055 | UDP | NetFlow v9 | Your declared exporters |
| 4739 | UDP | IPFIX | Your declared exporters |
| 8443 | TCP | Web interface (HTTPS) | Administration networks only |

The probe must reach the DNS resolvers you declare. It needs no other outbound access.

Place the probe on an administration segment. DNS and flow exports over UDP are not authenticated: filter spoofed source addresses between workstations, exporters and the probe. Never expose the interface to the Internet.

## Prepare the host {/* #prepare-the-host */}

If you plan to export flows, allow a larger UDP receive buffer. The Linux default can lose data at high rates.

```bash
echo 'net.core.rmem_max=33554432' | sudo tee /etc/sysctl.d/90-flyby.conf
sudo sysctl --system
```

Set log rotation and a log size limit in your container engine.

## Download the image {/* #download-the-image */}

The image is private. Ask Milvago for access: it is granted to a GitHub account. The current release is `1.0.0`, for amd64 and arm64.

By downloading the image, you accept the [license](license.md). It allows free use in your organization and for your customers.

Sign in to the registry. Enter the token when Docker asks for the password:

```bash
docker login ghcr.io -u <github-user>
```

Then download the image:

```bash
docker pull ghcr.io/milvago-ai/milvago-flyby:1.0.0
```

Keep the version number in every command. There is no `latest` tag: you choose when to change release.

## Verify the image {/* #verify-the-image */}

Download the public signing key of Milvago from this site, then check the signature:

```bash
curl -fsSLO https://docs.milvago.ai/flyby-cosign.pub
cosign verify --key flyby-cosign.pub --private-infrastructure \
  ghcr.io/milvago-ai/milvago-flyby:1.0.0
```

The result must show this digest, which identifies release `1.0.0`:

```text
sha256:8894ac82d4168394b81c86d38f15d69eb6c3cf20aefd46e374de98fdb93787ab
```

The SHA-256 of the key file is `9f8d3b934e9362320c8a5bdfd13037927352fd16ced43fc6abe00057da923894`.

`--private-infrastructure` is needed because the signature is not recorded in the public Sigstore log. Do not start the image if the verification fails.

## Start the container

```bash
docker volume create flyby-data
docker run -d --name flyby --restart unless-stopped \
  --read-only --cap-drop ALL --cap-add NET_BIND_SERVICE \
  --security-opt no-new-privileges --memory 4g \
  -v flyby-data:/data \
  -p 53:53/udp -p 53:53/tcp \
  -p 2055:2055/udp -p 4739:4739/udp -p 8443:8443/tcp \
  ghcr.io/milvago-ai/milvago-flyby:1.0.0
docker logs flyby
```

Keep these options: the [reference](reference.md#container-options) explains each one. The probe refuses to run as root and cannot start without `NET_BIND_SERVICE`. Use one probe per data volume.

The probe is ready after a few seconds. The log then shows two values you need next:

```json
{"level":"INFO","msg":"interface certificate","sha256":"<fingerprint>"}
{"level":"INFO","msg":"setup token for the first-start assistant","token":"<token>"}
```

The token works once. Until you use it, limit who can read the container log.

## Open the interface

1. Open `https://<probe-address>:8443` from an administration network.
2. The browser warns about the self-signed certificate. Compare its SHA-256 fingerprint with the one in the log before you accept it.
3. Continue with the [first-start assistant](first-start.md).

If the container does not start, see [Troubleshooting](troubleshooting.md#the-container-does-not-start).
