---
sidebar_position: 1
title: Configure DNS
description: Forward the domains of AI services to the probe
---

# Configure DNS

Your DNS servers forward only the domains of known AI services to the probe. The probe is first in the list and your usual resolver second. All other names keep their current path.

## Download the configuration

1. In Flyby, open **DNS configuration**.
2. Enter the probe address, as your DNS servers reach it, and the address of your usual resolver. The two must differ.
3. Choose the file for your DNS server, then select **Download**.

![DNS configuration page](/img/flyby/en/dns.png)

What you type on this page is not stored.

## Apply it

| DNS server | Files | Guide |
| --- | --- | --- |
| Windows Server | `flyby-dns-install.ps1`, `flyby-dns-uninstall.ps1` | [Windows Server](dns/windows-server.md) |
| BIND | `flyby-bind.conf` | [BIND](dns/bind.md) |
| Unbound | `flyby-unbound.conf` | [Unbound](dns/unbound.md) |
| dnsmasq | `flyby-dnsmasq.conf` | [dnsmasq](dns/dnsmasq.md) |

Try the configuration on one DNS server before you apply it to the others. Each server must be declared on the **Network** page.

## How servers choose between the probe and your resolver

Windows Server asks the probe first. BIND, Unbound and dnsmasq choose by response time: if your usual resolver answers faster, most queries may bypass the probe. Services are still detected over time, but the number of resolutions is lower than the real one.

## Check that it works {/* #check-that-it-works */}

From a workstation, run:

```bash
nslookup flyby-test.milvago.ai
```

The overview then shows when the test domain was resolved, under **Configuration check**. The test never counts as AI use.

With BIND, Unbound or dnsmasq, a single test may go to the usual resolver. Wait for the answer to leave the cache, then repeat it.

## After a catalog update {/* #after-a-catalog-update */}

A new probe image can add domains. When the overview shows an alert about added domains, download the file again and apply it on each DNS server.

## If the probe stops {/* #if-the-probe-stops */}

Your usual resolver answers second, so name resolution continues. The diagnostic does not see the queries answered during that time.

With dnsmasq, AI domains may fail for about 20 seconds before it uses the usual resolver. See [dnsmasq](dns/dnsmasq.md#if-the-probe-stops).

## Remove the configuration {/* #remove-the-configuration */}

Remove it from each DNS server **before** you stop the probe for good. Each guide gives the steps. To remove everything, follow [Uninstall](uninstall.md).
