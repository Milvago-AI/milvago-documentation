---
sidebar_position: 2
title: Roles
---

# Roles

Open **Administration → Roles** with `roles.read`. See [Check effective permissions](#check-effective-permissions) to know what a person can actually do. Privacy rules, edition and license can further limit access.

Only an owner using an interactive session with MFA verified within the last five minutes can create, edit or delete a role. The same verification protects changes to owner membership. Built-in roles are fixed. Reassign members before deleting a role.

## Create a role

Choose a new role, duplicate a role or select one of the eight templates. Adjust the permissions, check the prerequisites and compare the result before saving. A template is a starting point.

- **Start from a template** fills in one of the sets below.
- **Duplicate** copies an existing role, built-in roles included.
- **Compare with** shows the differences with another role.
- **Also required** lists the permissions a selected permission depends on.
- **Interactive session only** marks a permission that an API key can never use.

If another person edits the role, reload and review their changes.

| Template | Initial permissions |
| --- | --- |
| Security analyst | `events.read`, `conversations.read`, `cartography.read`, `devices.read`, `discovery.read`, `dlp.decisions.read`, `history.query` |
| DLP manager | `dlp.read`, `dlp.manage`, `dlp.publish`, `dlp.decisions.read`, `devices.read`, `groups.read` |
| Data protection officer | `privacy.read`, `privacy.manage`, `retention.read`, `retention.manage`, `audit.read`, `reports.aggregate`, `identity.reveal`, `events.read`, `conversations.read` |
| Auditor | `audit.read`, `reports.aggregate`, `roles.read`, `history.query` |
| IT technician | `devices.read`, `devices.enroll`, `devices.approve`, `devices.revoke`, `devices.assign_group`, `groups.read`, `groups.manage` |
| AI governance manager | `devices.read`, `discovery.read`, `governance.read`, `governance.manage`, `ai.governance.approve` |
| Deployment manager | `installers.download`, `deployment_keys.read` |
| Management | `overview.read`, `reports.aggregate`, `reports.export` |

## Check effective permissions {/* #check-effective-permissions */}

The role alone does not say everything: in Enterprise, it can come from a parent organization.

- For yourself, open **My profile** and select **Effective permissions**.
- For another person, open **Administration → Members** and select **Effective permissions** on their row. You need `roles.read`, and the person must belong to the current organization.

The panel shows the role, the organization it is **Inherited from** when applicable, and the permissions. **MFA** marks a permission that also requires a second factor verified recently.

![Milvago - Effective permissions](/img/docs/en/administration-roles-03.png)

## Separate permissions

To prepare a DLP draft, grant `dlp.read` and `dlp.manage`. To publish a saved version, grant `dlp.read` and `dlp.publish`. An event export requires `events.read` and `exports.create`. A report export requires `reports.aggregate` and `reports.export`.

`apikeys.create` allows personal [API keys](../mon-profil/cles-api.md). Each request is limited to the selected permissions still held by the creator in that organization. A key cannot manage roles. Installer packages contain a deployment credential and require both `installers.download` and `deployment_keys.read`.

## Built-in roles

| Permission | Action | `owner` | `admin` | `viewer` | `reporter` |
| --- | --- | :---: | :---: | :---: | :---: |
| `ai.governance.approve` | Approve AI governance decisions | ✓ | — | — | — |
| `apikeys.audit` | Audit API keys | ✓ | — | — | — |
| `apikeys.create` | Create personal API keys | ✓ | ✓ | ✓ | ✓ |
| `apikeys.revoke` | Revoke member API keys | ✓ | — | — | — |
| `audit.read` | Audit log | ✓ | — | — | — |
| `cartography.read` | View cartography | ✓ | ✓ | ✓ | — |
| `content.purge` | Purge retained content | ✓ | — | — | — |
| `content.read` | Read content | ✓ | ✓ | — | — |
| `conversations.read` | View conversations | ✓ | ✓ | ✓ | — |
| `deployment_keys.read` | View deployment keys | ✓ | ✓ | — | — |
| `deployment_keys.revoke` | Revoke deployment keys | ✓ | ✓ | — | — |
| `deployment_keys.rotate` | Rotate deployment keys | ✓ | ✓ | — | — |
| `devices.approve` | Approve devices | ✓ | ✓ | — | — |
| `devices.assign_group` | Assign devices to groups | ✓ | ✓ | — | — |
| `devices.delete` | Delete devices | ✓ | ✓ | — | — |
| `devices.enroll` | Enroll devices | ✓ | ✓ | — | — |
| `devices.read` | View devices | ✓ | ✓ | ✓ | — |
| `devices.revoke` | Revoke devices | ✓ | ✓ | — | — |
| `discovery.catalog.manage` | Manage discovery signatures | ✓ | ✓ | — | — |
| `discovery.manage` | Manage discovery | ✓ | ✓ | — | — |
| `discovery.read` | View discovery | ✓ | ✓ | ✓ | — |
| `discovery.run` | Run discovery | ✓ | ✓ | — | — |
| `dlp.decisions.read` | View DLP decisions | ✓ | ✓ | ✓ | — |
| `dlp.manage` | Prepare and simulate DLP | ✓ | ✓ | — | — |
| `dlp.publish` | Publish DLP | ✓ | ✓ | — | — |
| `dlp.read` | View DLP | ✓ | ✓ | — | — |
| `events.read` | View events | ✓ | ✓ | ✓ | — |
| `exports.create` | Export events | ✓ | ✓ | ✓ | — |
| `filters.share` | Share filters | ✓ | ✓ | ✓ | — |
| `governance.manage` | Manage AI governance | ✓ | ✓ | — | — |
| `governance.read` | View AI governance | ✓ | ✓ | — | — |
| `groups.manage` | Manage groups | ✓ | ✓ | — | — |
| `groups.read` | View groups | ✓ | ✓ | ✓ | — |
| `history.query` | Search history | ✓ | ✓ | ✓ | — |
| `identity.erase` | Erase identities | ✓ | — | — | — |
| `identity.reveal` | Reveal identities | ✓ | — | — | — |
| `identity.rotate` | Renew aliases | ✓ | — | — | — |
| `installers.download` | Download installers | ✓ | ✓ | — | — |
| `ldap.manage` | Manage LDAP | ✓ | — | — | — |
| `members.assign_role` | Assign roles | ✓ | ✓ | — | — |
| `members.invite` | Invite and import members | ✓ | ✓ | — | — |
| `members.read` | View members | ✓ | ✓ | — | — |
| `members.remove` | Remove members | ✓ | ✓ | — | — |
| `members.update_language` | Change member language | ✓ | ✓ | — | — |
| `observability.manage` | Manage observability (Enterprise only) | ✓ | — | — | — |
| `organizations.manage` | Manage organizations | ✓ | — | — | — |
| `overview.read` | Overview | ✓ | ✓ | ✓ | ✓ |
| `policy.manage` | Manage policy (Shadow AI) | ✓ | ✓ | — | — |
| `policy.read` | View Shadow AI policy | ✓ | ✓ | — | — |
| `privacy.manage` | Manage privacy | ✓ | ✓ | — | — |
| `privacy.read` | View privacy settings | ✓ | ✓ | — | — |
| `reports.aggregate` | Read aggregated reports | ✓ | ✓ | ✓ | ✓ |
| `reports.export` | Export reports | ✓ | ✓ | ✓ | ✓ |
| `retention.manage` | Manage retention | ✓ | ✓ | — | — |
| `retention.read` | View retention | ✓ | ✓ | — | — |
| `roles.manage` | Manage roles | ✓ | — | — | — |
| `roles.read` | View roles | ✓ | ✓ | — | — |
| `settings.manage` | Manage settings | ✓ | ✓ | — | — |
| `sso.manage` | Manage SSO | ✓ | — | — | — |

## Upgrade

The upgrade splits previous permissions once. Existing roles keep personal key creation. Review custom roles and active keys after upgrading. Keys with no eligible scope are revoked. Grant new roles only the permissions they need.
