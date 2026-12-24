---
sidebar_position: 6
title: Registro de auditoría
---

# Registro de auditoría

## Acceder a la pantalla

En la barra lateral, haga clic en **Administración** > **Registro de auditoría**. Necesita `audit.read`.

1. Haga clic en **Actualizar**.
2. Compruebe que la tabla se recarga o informa que no hay entradas visibles.

El registro de auditoría responde a la pregunta « **quién hizo qué** » sobre la plataforma. Traza las acciones de administración: cambio de rol, retirada de acceso, modificación de política, eliminación de un dispositivo, rotación de una clave, modificación de la confidencialidad — esta última con el motivo escrito que la autorizó, mostrado en la columna **Motivo**.

El acceso exige el permiso `audit.read` — entre los roles integrados, solo lo porta el Propietario; sin él, la pantalla muestra « Se requiere acceso de propietario ».

## La tabla

Seleccione la organización afectada y actualice el registro. Se muestran hasta 200 acciones, empezando por la más reciente. Compare **Fecha**, **Autor**, **Acción** y **Objetivo**. La columna **Motivo** muestra la justificación escrita cuando existe, por ejemplo, al sustituir un certificado. Una acción anterior puede dejar de aparecer en esta lista aunque se siga conservando.

| Acción | Qué confirma |
| --- | --- |
| `deployment_key.rotate` | Creación o sustitución de la clave de despliegue |
| `deployment_key.revoke` | Revocación de la clave de despliegue |
| `device.revoked` | Revocación del dispositivo |
| `device.certificate.stage` | Certificado preparado para el registro o la renovación. Compruebe su activación en el mismo dispositivo. |
| `device.certificate.recover` | Certificado de reemplazo emitido. Compruebe que el dispositivo vuelva a conectarse. |
| `device.certificate.activate` | Certificado del dispositivo activado en el servidor. Compruebe la siguiente sincronización de la política. |
| `privacy.content_key.rotated` | Activación de la nueva clave de cifrado del contenido |
| `vault.discovery.rewrapped` | Migración de un lote de datos privados de descubrimiento |
| `vault.migration.complete` | Migración de la bóveda terminada para la versión de la clave que figura en **Objetivo** |

![Milvago - La tabla](/img/docs/en/administration-audit-01.png)

## Conservación del registro

La base de datos impide modificar las entradas existentes. En una organización activa, la limpieza programada solo elimina las entradas cuyo plazo de conservación ya ha vencido. En Enterprise, al eliminar una organización también se elimina su registro.

Consulte `audit_retention_days` en la respuesta de `GET /api/settings`. El valor predeterminado es de 730 días. Con `settings.manage`, la API de configuración admite de 730 a 1095 días. Para reducir el plazo se requiere una sesión de usuario y una verificación multifactor reciente.
