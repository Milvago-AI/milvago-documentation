---
sidebar_position: 2
title: Roles
---

# Roles

Abra **Administración → Roles** con `roles.read`. Consulte [Comprobar los permisos efectivos](#check-effective-permissions) para saber lo que una persona puede hacer realmente. La privacidad, la edición y la licencia pueden limitar además el acceso.

Solo un propietario con sesión interactiva y segundo factor verificado hace menos de cinco minutos puede crear, editar o eliminar un rol. El mismo control protege los cambios de propietario. Los roles integrados son fijos. Reasigne a los miembros antes de eliminar un rol.

## Crear un rol

Cree un rol vacío, duplique uno existente o elija una de las ocho plantillas. Ajuste los permisos, compruebe los requisitos y compare el resultado antes de guardar. Una plantilla es un punto de partida.

- **Usar una plantilla** rellena uno de los conjuntos siguientes.
- **Duplicar** copia un rol existente, incluidos los integrados.
- **Comparar con** muestra las diferencias con otro rol.
- **También se requiere** enumera los permisos de los que depende un permiso seleccionado.
- **Solo sesión interactiva** marca un permiso que una clave API nunca puede usar.

Si otra persona cambia el rol, vuelva a cargar la página y revise los cambios.

| Plantilla | Permisos iniciales |
| --- | --- |
| Analista de seguridad | `events.read`, `conversations.read`, `cartography.read`, `devices.read`, `discovery.read`, `dlp.decisions.read`, `history.query` |
| Responsable de DLP | `dlp.read`, `dlp.manage`, `dlp.publish`, `dlp.decisions.read`, `devices.read`, `groups.read` |
| Delegado de protección de datos | `privacy.read`, `privacy.manage`, `retention.read`, `retention.manage`, `audit.read`, `reports.aggregate`, `identity.reveal`, `events.read`, `conversations.read` |
| Auditor | `audit.read`, `reports.aggregate`, `roles.read`, `history.query` |
| Técnico de TI | `devices.read`, `devices.enroll`, `devices.approve`, `devices.revoke`, `devices.assign_group`, `groups.read`, `groups.manage` |
| Responsable de gobernanza de IA | `devices.read`, `discovery.read`, `governance.read`, `governance.manage`, `ai.governance.approve` |
| Responsable de despliegue | `installers.download`, `deployment_keys.read` |
| Dirección | `overview.read`, `reports.aggregate`, `reports.export` |

## Comprobar los permisos efectivos {/* #check-effective-permissions */}

El rol por sí solo no lo dice todo: en Enterprise puede provenir de una organización padre.

- Para usted, abra **Mi perfil** y seleccione **Permisos efectivos**.
- Para otra persona, abra **Administración → Miembros** y seleccione **Permisos efectivos** en su fila. Necesita `roles.read`, y la persona debe pertenecer a la organización actual.

El panel muestra el rol, la organización de la que está **Heredado de** cuando corresponde, y los permisos. **MFA** marca un permiso que además requiere un segundo factor verificado recientemente.

![Milvago - Permisos efectivos](/img/docs/es/administration-roles-03.png)

## Permisos independientes

Para preparar un borrador DLP, conceda `dlp.read` y `dlp.manage`. Para publicar una versión guardada, conceda `dlp.read` y `dlp.publish`. Exportar eventos requiere `events.read` y `exports.create`. Exportar informes requiere `reports.aggregate` y `reports.export`.

`apikeys.create` permite crear [claves API](../mon-profil/cles-api.md) personales. Cada solicitud se limita a los permisos elegidos que el creador conserva en esa organización. Una clave no puede gestionar roles. Los paquetes con credenciales de despliegue requieren `installers.download` y `deployment_keys.read`.

## Roles integrados

| Permiso | Acción | `owner` | `admin` | `viewer` | `reporter` |
| --- | --- | :---: | :---: | :---: | :---: |
| `ai.governance.approve` | Aprobar decisiones de gobernanza de IA | ✓ | — | — | — |
| `apikeys.audit` | Auditar claves API | ✓ | — | — | — |
| `apikeys.create` | Crear claves API personales | ✓ | ✓ | ✓ | ✓ |
| `apikeys.revoke` | Revocar claves API de miembros | ✓ | — | — | — |
| `audit.read` | Registro de auditoría | ✓ | — | — | — |
| `cartography.read` | Ver cartografía | ✓ | ✓ | ✓ | — |
| `content.purge` | Purgar los contenidos conservados | ✓ | — | — | — |
| `content.read` | Leer los contenidos | ✓ | ✓ | — | — |
| `conversations.read` | Ver conversaciones | ✓ | ✓ | ✓ | — |
| `deployment_keys.read` | Ver claves de despliegue | ✓ | ✓ | — | — |
| `deployment_keys.revoke` | Revocar claves de despliegue | ✓ | ✓ | — | — |
| `deployment_keys.rotate` | Renovar claves de despliegue | ✓ | ✓ | — | — |
| `devices.approve` | Aprobar equipos | ✓ | ✓ | — | — |
| `devices.assign_group` | Asignar equipos a grupos | ✓ | ✓ | — | — |
| `devices.delete` | Eliminar equipos | ✓ | ✓ | — | — |
| `devices.enroll` | Registrar equipos | ✓ | ✓ | — | — |
| `devices.read` | Ver los dispositivos | ✓ | ✓ | ✓ | — |
| `devices.revoke` | Revocar equipos | ✓ | ✓ | — | — |
| `discovery.catalog.manage` | Gestionar firmas | ✓ | ✓ | — | — |
| `discovery.manage` | Gestionar descubrimiento | ✓ | ✓ | — | — |
| `discovery.read` | Ver descubrimiento | ✓ | ✓ | ✓ | — |
| `discovery.run` | Iniciar descubrimiento | ✓ | ✓ | — | — |
| `dlp.decisions.read` | Ver decisiones DLP | ✓ | ✓ | ✓ | — |
| `dlp.manage` | Preparar y simular DLP | ✓ | ✓ | — | — |
| `dlp.publish` | Publicar DLP | ✓ | ✓ | — | — |
| `dlp.read` | Ver DLP | ✓ | ✓ | — | — |
| `events.read` | Ver eventos | ✓ | ✓ | ✓ | — |
| `exports.create` | Exportar eventos | ✓ | ✓ | ✓ | — |
| `filters.share` | Compartir filtros | ✓ | ✓ | ✓ | — |
| `governance.manage` | Gestionar gobernanza de IA | ✓ | ✓ | — | — |
| `governance.read` | Ver gobernanza de IA | ✓ | ✓ | — | — |
| `groups.manage` | Gestionar grupos | ✓ | ✓ | — | — |
| `groups.read` | Ver grupos | ✓ | ✓ | ✓ | — |
| `history.query` | Consultar historial | ✓ | ✓ | ✓ | — |
| `identity.erase` | Borrar identidades | ✓ | — | — | — |
| `identity.reveal` | Revelar identidades | ✓ | — | — | — |
| `identity.rotate` | Renovar alias | ✓ | — | — | — |
| `installers.download` | Descargar instaladores | ✓ | ✓ | — | — |
| `ldap.manage` | Gestionar LDAP | ✓ | — | — | — |
| `members.assign_role` | Asignar roles | ✓ | ✓ | — | — |
| `members.invite` | Invitar e importar miembros | ✓ | ✓ | — | — |
| `members.read` | Ver los miembros | ✓ | ✓ | — | — |
| `members.remove` | Quitar miembros | ✓ | ✓ | — | — |
| `members.update_language` | Cambiar idioma de miembros | ✓ | ✓ | — | — |
| `observability.manage` | Gestionar la observabilidad (solo Enterprise) | ✓ | — | — | — |
| `organizations.manage` | Gestionar las organizaciones | ✓ | — | — | — |
| `overview.read` | Vista general | ✓ | ✓ | ✓ | ✓ |
| `policy.manage` | Gestionar la política (Shadow AI) | ✓ | ✓ | — | — |
| `policy.read` | Ver política Shadow AI | ✓ | ✓ | — | — |
| `privacy.manage` | Gestionar privacidad | ✓ | ✓ | — | — |
| `privacy.read` | Ver privacidad | ✓ | ✓ | — | — |
| `reports.aggregate` | Leer los informes agregados | ✓ | ✓ | ✓ | ✓ |
| `reports.export` | Exportar informes | ✓ | ✓ | ✓ | ✓ |
| `retention.manage` | Gestionar retención | ✓ | ✓ | — | — |
| `retention.read` | Ver retención | ✓ | ✓ | — | — |
| `roles.manage` | Gestionar los roles | ✓ | — | — | — |
| `roles.read` | Ver roles | ✓ | ✓ | — | — |
| `settings.manage` | Gestionar los ajustes | ✓ | ✓ | — | — |
| `sso.manage` | Gestionar SSO | ✓ | — | — | — |

## Actualización

La migración desglosa los permisos anteriores una sola vez. Los roles existentes conservan la creación de claves personales. Revise los roles personalizados y las claves activas. Se revocan las claves sin permisos válidos. Limite los nuevos roles a los permisos necesarios.
