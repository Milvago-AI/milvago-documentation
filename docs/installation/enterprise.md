---
sidebar_position: 2.5
title: Enterprise installation
description: Prepare the server, install Milvago Enterprise and check it before enrolling devices.
tags: [Enterprise]
---

# Install Milvago Enterprise

Milvago Enterprise is not downloaded from the public Community address. Milvago AI provides the installation package, access to the images and a license for your instance. This page describes what to prepare, the order of the operations and the checks. The instructions delivered with your release give the exact commands.

## 1. Prepare the server

- A Linux server with Docker, sized according to [Hardware requirements](../introduction/hardware-requirements.md).
- A non-root account dedicated to the installation.
- The final HTTPS address of the console, for example `https://milvago.example.com`, with its DNS record and certificate.
- An HTTPS reverse proxy in front of Milvago. Keep the `Host` header and send `X-Forwarded-Proto: https`.
- A synchronized clock, required for second-factor codes.
- An SMTP server for invitations and password-reset messages.
- A backup location outside the server, and a secret manager for keys.

## 2. Ask Milvago AI for the delivery

Before the installation date, check that you have:

- the release package and its instructions;
- the credentials that give access to the Enterprise images;
- a contact to obtain the license once the instance identifier is known.

Keep the credentials out of tickets, e-mails and versioned files. Do not replace a file of the package: its content is checked before use.

## 3. Prepare, then open

The installation has two phases.

1. **Preparation** checks the release and prepares storage, identity and private configuration. The console stays closed to users.
2. **Start** opens traffic only after the storage, identity, backup and readiness checks succeed.

If a check fails, leave traffic closed, correct the cause shown and run the same phase again. Do not delete the database volumes and do not bypass the check.

## 4. Complete setup

1. Open the console address. The [first installation](premiere-installation.md) wizard appears.
2. Enter the setup token.
3. Copy the **instance identifier**, send it to Milvago AI, then paste the license you receive. Enterprise requires a license.
4. Create the administrator account, then set security, the organization, e-mail and privacy.
5. Sign in and confirm the public URL in **Administration → Settings**.

A license belongs to one instance. A new database has a new identifier and needs a new license.

## 5. Check before enrolling devices

- `/health/live` answers and `/readyz` reports that storage is ready.
- The license is **Valid** and its device limit matches your plan.
- A test e-mail arrives.
- A backup has been restored in an isolated environment, together with the encryption keys.

Then [install the components](composants.md) on a few pilot devices before the rest of the fleet.

## Back up and update

Back up the business database, the identity database, the private configuration and the encryption keys together. A database without its keys cannot be read. Keep a copy off the server.

For an update, plan a maintenance window, check the last backup, then follow the instructions of the new release. Keep the same volumes, configuration and keys. After the update, repeat the checks above.

## If the instance does not open

- `/readyz` returns `503`: storage is not ready. Check PostgreSQL and the preparation logs.
- **License required**, or `402 license_required`: enter a valid license for this instance. See [Settings](../administration/parametres.md#license).
- `504` at the proxy: Milvago did not answer in time. Check the proxy's target address, then the server and the database.

See also [Troubleshooting](../avance/depannage.md) and [Environment variables](variables-environnement.md).
