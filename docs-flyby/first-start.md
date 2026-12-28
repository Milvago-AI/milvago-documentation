---
sidebar_position: 4
title: First-start assistant
description: The six steps that configure a new probe
---

# First-start assistant

The assistant has six steps. Nothing is collected until you finish the last one. You can leave and come back: completed steps are kept.

Flyby needs no activation key and no online account.

## 1. Administrator

![Administrator step](/img/flyby/en/setup-administrator.png)

| Field | What to enter |
| --- | --- |
| **Setup token** | The value shown in the container log. It works once. |
| **User name** | 1 to 64 visible characters |
| **Password** | 12 to 128 characters. Common passwords and the user name are refused. |
| **Confirm the password** | The same password again |

This is the only account of the probe. There is no default password.

If the token is refused, copy it again from `docker logs flyby`, without the quotation marks:

![Message shown when the setup token is wrong](/img/flyby/en/setup-administrator-error.png)

## 2. Organization

![Organization step](/img/flyby/en/setup-organization.png)

Enter the name of the organization being diagnosed, up to 200 characters. It appears on the overview and on the report cover. It stays on the probe.

## 3. Sanctioned tools

![Sanctioned tools step, with two services selected](/img/flyby/en/setup-tools.png)

Select the AI services that the organization allows. None is selected by default. You can [change the list](tools.md) at any time.

## 4. Network {/* #4-network */}

![Network step, with DNS servers, upstream resolver, exporters and administration network](/img/flyby/en/setup-network.png)

Enter one address per line, in IPv4 or IPv6.

| Field | What to enter | Required |
| --- | --- | --- |
| **Customer DNS servers allowed to query the probe** | The servers that will forward AI domains, not the workstations. Any other source receives `REFUSED`. | Yes |
| **Upstream resolvers** | The resolvers your DNS servers normally use | Yes |
| **Allowed flow exporters** | The source address of each firewall or router that exports flows. Without one, services are detected by DNS only. | No |
| **Networks allowed to reach this interface** | Your administration networks, in CIDR notation, for example `192.0.2.0/24`. An empty field allows every network. | No |

The probe refuses a configuration that would not work:

| Message | Correction |
| --- | --- |
| One of the lines is not a valid IP address or network. | Remove names, ports and local addresses such as `127.0.0.1`. |
| An upstream resolver cannot also be a declared DNS server | Enter another resolver. Queries would loop. |
| Your own address is not in the allowed networks | Add the network you are connecting from. |

![Message shown when a resolver is also a declared DNS server](/img/flyby/en/setup-network-error.png)

## 5. Run by

Choose who runs the diagnostic. The choice changes the report.

**A partner, for its customer.** Enter the partner's name, contact details and logo. They appear in the report. The logo is required: PNG or JPEG, 512 KB and 2000 × 2000 pixels at most.

![Run by step, with the partner's name, contact details and logo](/img/flyby/en/setup-run-by.png)

**The customer itself.** No other information is needed. The report sends the next steps to Milvago.

![Run by step, for an organization that runs its own diagnostic](/img/flyby/en/setup-run-by-customer.png)

## 6. Summary

![Summary step, with every setting and links to edit them](/img/flyby/en/setup-summary.png)

Check the settings. Use the **Edit** links to correct a step, then select **Finish**. Collection starts and the overview opens, still empty:

![Overview of a new probe, before any data](/img/flyby/en/overview-empty.png)

The organization name and the partner details can no longer be changed after this step. The [sanctioned tools](tools.md) and the [network settings](network.md) can.

Next, [configure your DNS servers](dns.md).
