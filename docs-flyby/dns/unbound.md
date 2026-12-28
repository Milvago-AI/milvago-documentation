---
sidebar_position: 4
title: Unbound
description: Forward AI domains to the probe with Unbound
---

# Unbound

## Install

1. Download `flyby-unbound.conf` from the **DNS configuration** page and copy it to the server, for example to `/etc/unbound/`.
2. Include it at the end of `unbound.conf`:

   ```
   include: "/etc/unbound/flyby-unbound.conf"
   ```

3. Check the configuration, then restart the service:

   ```bash
   sudo unbound-checkconf
   sudo systemctl restart unbound
   ```

The file contains one forward zone per AI domain:

```
forward-zone:
	name: "claude.ai"
	forward-addr: 192.0.2.10
	forward-addr: 192.0.2.53
```

## Check

```bash
dig @localhost flyby-test.milvago.ai
```

Unbound chooses between the two addresses by response time. If the overview does not show the test, wait until the answer leaves the cache, then try again.

## Remove {/* #remove */}

Delete the `include` line, run `unbound-checkconf`, then restart the service. You can then delete the file.
