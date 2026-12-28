---
sidebar_position: 5
title: dnsmasq
description: Forward AI domains to the probe with dnsmasq
---

# dnsmasq

## Install

1. Download `flyby-dnsmasq.conf` from the **DNS configuration** page and copy it to `/etc/dnsmasq.d/`.
2. Check that `dnsmasq.conf` reads this folder, with a `conf-dir` line.
3. Check the configuration, then restart the service. A reload is not enough.

   ```bash
   sudo dnsmasq --test
   sudo systemctl restart dnsmasq
   ```

The file contains two lines per AI domain:

```
server=/claude.ai/192.0.2.10
server=/claude.ai/192.0.2.53
```

## Check

```bash
dig @localhost flyby-test.milvago.ai
```

dnsmasq chooses between the two addresses by response time. If the overview does not show the test, wait until the answer leaves the cache, then try again.

## If the probe stops {/* #if-the-probe-stops */}

dnsmasq may keep sending AI domains to the probe for about 20 seconds before it uses the usual resolver. During that time, AI services may not open.

The `all-servers` option avoids this by asking every server at once. It applies to every domain on this server, so the file does not set it.

## Remove {/* #remove */}

Delete the file from `/etc/dnsmasq.d/`, then restart the service.
