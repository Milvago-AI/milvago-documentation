---
sidebar_position: 3
title: Uninstall
description: Remove the probe without interrupting name resolution
---

# Uninstall

Follow this order. Stopping the probe first can slow down AI domains on your network.

1. **Save the reports.** Download those you need. Kept reports are deleted with the volume.
2. **Remove the DNS configuration** from each server: [Windows Server](dns/windows-server.md#remove), [BIND](dns/bind.md#remove), [Unbound](dns/unbound.md#remove) or [dnsmasq](dns/dnsmasq.md#remove).
3. **Check** that an AI domain still resolves from a workstation. On the overview, **Latest query from a declared DNS server** must stop changing.
4. **Turn off the flow exports** to the probe on each firewall or router.
5. **Purge the data** if your policy requires it, from the [Lifecycle page](lifecycle.md#purge).
6. **Remove the container and its volume.** This deletes all remaining data, including kept reports:

   ```bash
   docker stop flyby
   docker rm flyby
   docker volume rm flyby-data
   ```

7. **Clean up the host**: delete `/etc/sysctl.d/90-flyby.conf`, the firewall rules opened for the probe and, if you no longer need it, the image.
