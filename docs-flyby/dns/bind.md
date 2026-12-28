---
sidebar_position: 3
title: BIND
description: Forward AI domains to the probe with BIND
---

# BIND

## Install

1. Download `flyby-bind.conf` from the **DNS configuration** page and copy it to the server, for example to `/etc/bind/`.
2. Include it at the end of `named.conf`, or of the local configuration file of your distribution:

   ```
   include "/etc/bind/flyby-bind.conf";
   ```

   If you use views, include it in the view that serves the workstations.

3. Check the configuration, then reload it:

   ```bash
   sudo named-checkconf
   sudo rndc reconfig
   ```

The file contains one forward zone per AI domain:

```
zone "claude.ai" {
	type forward;
	forward only;
	forwarders { 192.0.2.10; 192.0.2.53; };
};
```

## Check

```bash
dig @localhost flyby-test.milvago.ai
```

BIND chooses between the two addresses by response time. If the overview does not show the test, wait until the answer leaves the cache, then try again.

## Remove {/* #remove */}

Delete the `include` line, run `named-checkconf`, then `rndc reconfig`. You can then delete the file.
