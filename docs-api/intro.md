---
title: Milvago API
---

# Milvago API

Read your fleet, AI usage and AI inventory from a script or another tool. This reference covers the most useful read operations, in the standard OpenAPI format.

## Create a key

Open [My profile > API keys](/docs/mon-profil/cles-api) and give the key only the permissions it needs. Each operation names the permission it requires. A key never holds more rights than the person who created it.

## Send a request

Use the address of your own console:

```bash
curl -H "Authorization: Bearer $MILVAGO_API_KEY" \
  "https://milvago.example.com/api/devices?status=approved&limit=100"
```

Replace `milvago.example.com` with your address. Keep the key out of your scripts, for example in an environment variable.

## Read a long list

When the answer carries `next_cursor`, send it back as `cursor` to read the next page. An empty value means the last page. Lists with an `offset` parameter also give the `total`.

## Names and personal data

Answers follow the privacy settings of your organization. Without `devices.read`, a device appears under an alias. Add `identity=aliases` to always receive device aliases.

## Use the description in your tools

Download the [OpenAPI file](pathname:///openapi.yaml) and open it in Postman, Swagger UI or a client generator. Other routes of the console are not described there and can change without notice.
