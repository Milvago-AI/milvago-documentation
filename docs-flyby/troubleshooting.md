---
sidebar_position: 5
title: Troubleshooting
description: Common problems and what to check
---

# Troubleshooting

## The container does not start {/* #the-container-does-not-start */}

Run `docker logs flyby` and look for one of these messages:

| Message | Correction |
| --- | --- |
| `exec /usr/local/bin/flyby: operation not permitted` | Add `--cap-add NET_BIND_SERVICE`. |
| `refusing to run as root` | Remove the `--user` option. |
| `another probe is running on this data directory` | Stop the other container, or use another volume. |
| `the probe takes no argument` | Remove what follows the image name. Commands are run with `docker exec`. |
| `must be a duration` or `must be an integer` | Correct the [environment variable](reference.md#environment-variables). |

If Docker reports that port 53 is already in use, another service on the host uses it. Some Linux distributions run a local resolver there: turn it off, or publish the port on one address, for example `-p 192.0.2.10:53:53/udp`.

The volume must be on a local disk and belong to user `65532`.

## The interface does not open

- Use `https://` and port 8443.
- Check that your network is allowed. If you locked yourself out, [reset the interface access](administration.md#recover-access).

## The setup token is refused

Copy it again from the log, without the quotation marks. It works once: if the administrator account exists, sign in instead.

## The form has expired

Reload the page, then submit it again. This happens after a long pause or a sign-in in another tab.

## Sign-in is refused

Wait 15 minutes after 10 failed attempts. If you lost the password, [reset it](administration.md#recover-access).

## The test domain is not seen

1. Check that the workstation uses one of your configured DNS servers.
2. Check that this server is declared on the **Network** page.
3. Check that it can reach the probe on port 53, UDP and TCP.
4. Clear the DNS cache, then try again. With BIND, Unbound or dnsmasq, repeat the test: a query can go to the usual resolver instead.

## The probe answers REFUSED

The source is not a declared DNS server. Add it on the **Network** page.

## A service has no volume

The service runs on shared infrastructure, or no flow reaches the probe. Turn on [application or host names](flow-export/index.md#application-and-host-names) if your firewall supports them.

## The machine count is not measurable

Export flows on the LAN side, before NAT. After the change, the count can read "at least N" until the older data expires, 30 days at most.

## Flow data is lost

Raise the [UDP receive buffer](installation.md#prepare-the-host) and restart the container. If the loss continues, check the network path and the load on the exporter. Volumes and machines are minimums for the hours affected.

After an exporter restarts, the alert may report an interruption instead of a loss: the missing amount cannot be measured.
