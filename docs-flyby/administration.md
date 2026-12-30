---
sidebar_position: 1
title: Administer the probe
description: Updates, lost access, health, backup and certificate
---

# Administer the probe

## Update the probe {/* #update-the-probe */}

The catalog of AI services is part of the image. Update the image to refresh it.

1. [Download and verify the new image](installation.md#download-the-image). The installation page gives the current release.
2. Stop and remove the container with `docker stop flyby`, then `docker rm flyby`. Keep the `flyby-data` volume.
3. Start the new image with the same options and the same volume.
4. Open the overview and check the alerts. If domains were added, apply the DNS configuration again.

When an update changes the database, the probe first makes a copy of it in the data volume. The copy is deleted after 7 days, or at once on a purge. Never copy the database file yourself while the probe runs.

The setup is kept: the assistant does not start again.

## Back up {/* #back-up */}

Save the reports you need by downloading them. They are the only results to keep.

To copy the whole volume, stop the container first. The copy holds the same data as the probe: protect it, and delete it when the retention period ends.

## Recover access {/* #recover-access */}

Run these commands on the container host:

| Need | Command |
| --- | --- |
| Reset the administrator password | `docker exec -it flyby flyby-cli reset-password` |
| Allow every network to reach the interface again | `docker exec -it flyby flyby-cli reset-ui-access` |
| Show the version | `docker exec -it flyby flyby-cli version` |

The new password is typed twice and is not shown. The command ends every session and lifts a sign-in lock.

After `reset-ui-access`, restrict the networks again on the [Network page](network.md).

## Check the health

The image includes a health check that your container engine can use. To run it yourself:

```bash
docker exec flyby flyby-cli health
```

It fails if the probe does not answer, cannot save its data, or has less than 256 MiB free. An exporter that sends nothing does not make it fail: the overview shows an alert instead.

## Interface certificate

The probe creates a self-signed certificate valid for 825 days. It replaces it at start-up during the last 30 days. The fingerprint then changes and the browser warns again: compare it with the log.

## Help improve the catalog {/* #help-improve-the-catalog */}

This command produces a CSV file of service addresses whose type is unknown:

```bash
docker exec flyby flyby-cli export-unknown > unknown.csv
```

It contains service addresses and catalog domains only. Nothing is sent automatically: review the file, then share it with Milvago if you wish.
