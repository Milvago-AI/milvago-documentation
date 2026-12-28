---
sidebar_position: 2
title: Windows Server
description: Create conditional forwarders to the probe with PowerShell
---

# Windows Server

The script creates one conditional forwarder per AI domain. It uses the `DnsServer` PowerShell module, installed with the DNS Server role.

:::caution

This procedure follows the script and Microsoft's documented commands. It has not yet been tested on a real Windows Server. Run the simulation first.

:::

## What the script does {/* #what-the-script-does */}

`flyby-dns-install.ps1` is a text file: you can read it before you run it. The probe writes your two addresses and the domain list into it when you download it. The script then:

1. loads the `DnsServer` module and stops if it is missing;
2. reads the zones that already exist on the server;
3. creates the zone log, if there is none;
4. for each AI domain, and for the test domain, creates a conditional forwarder to the probe first and your usual resolver second;
5. writes each created zone to the log, then shows how many it created.

For each domain, it runs the equivalent of:

```powershell
Add-DnsServerConditionalForwarderZone -Name 'claude.ai' -MasterServers @('192.0.2.10', '192.0.2.53')
```

It stops at the first error. The zones already created stay in place and in the log: correct the cause, then run it again to create the missing ones.

**What it does not do.** It does not change or delete an existing zone, the server's general forwarders, the network settings or the firewall. It installs nothing, creates no scheduled task and makes no Internet connection.

**After a catalog update,** the new file adds only the missing domains. **If the address of the probe or resolver changes,** [remove](#remove) the zones with the old removal script first: the installation script leaves existing zones unchanged.

## Install

1. Download `flyby-dns-install.ps1` from the **DNS configuration** page and copy it to the DNS server.
2. Open PowerShell as an administrator, in the folder that holds the script.
3. Run the simulation. It lists the zones without creating them:

   ```powershell
   .\flyby-dns-install.ps1 -WhatIf
   ```

4. Create the zones:

   ```powershell
   .\flyby-dns-install.ps1
   ```

If Windows refuses to run a downloaded script, read it, then allow it with `Unblock-File .\flyby-dns-install.ps1`. Your execution policy may also need a change by your administrator.

### Options

| Option | Use |
| --- | --- |
| `-WhatIf` | Simulation: nothing changes |
| `-ReplicationScope` | `None` (default) creates the zones on this server only. `Domain`, `Forest` and `Legacy` replicate them in Active Directory. |
| `-LogPath` | Location of the zone log. By default, `flyby-dns-zones.log` next to the script. |

With replication, run the script on one server only. Declare in Flyby every DNS server that receives the zones.

**Keep the log.** The removal script needs it. A zone that already exists is left unchanged and is not logged.

## Check

```powershell
Get-DnsServerZone | Where-Object ZoneType -eq 'Forwarder'
Resolve-DnsName flyby-test.milvago.ai -Server localhost
```

The overview then shows the test under **Configuration check**.

## Remove {/* #remove */}

Download `flyby-dns-uninstall.ps1` with the same probe address, place it next to the log, then run:

```powershell
.\flyby-dns-uninstall.ps1 -WhatIf
.\flyby-dns-uninstall.ps1
```

The removal script reads the log and refuses a file that is not a Flyby log. For each logged zone, it checks that the zone is still a conditional forwarder to the probe, then deletes it. It leaves all other zones unchanged and shows a warning for a logged zone that was modified. It does not delete the log.
