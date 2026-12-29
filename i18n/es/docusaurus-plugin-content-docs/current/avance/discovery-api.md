---
sidebar_position: 7
title: API y MCP del descubrimiento
---

# API y MCP del descubrimiento

`GET /api/discovery/inventory`, `GET /api/detection/candidates` y el detalle de equipos de una plataforma conocida devuelven `window_days` para la presencia web actual: `min(31, event_retention_days)`. Este período limita los contadores actuales independientemente de la retención de observaciones. No cambia el estado del software local ni las decisiones de revisión de candidatos.

Enviar fechas de observación al inventario actual o a candidatos devuelve HTTP **409** con `error: "async_required"`; las fechas nunca se ignoran silenciosamente. Use `POST /api/history/jobs` con la familia inventario y siga la tarea autenticada y sus páginas. Se siguen aplicando las capacidades históricas y los permisos actuales. Los períodos interactivos de eventos, conversaciones, cartografía y exportaciones superiores a 31 días también devuelven `async_required`; los detalles identificados mantienen el acceso durante la retención configurada.

Esta referencia se dirige a administradores que automatizan consultas o conectan un asistente. Conceda a la clave API o conexión MCP solo los permisos necesarios para la acción prevista. Consulte [Inventario de IA](../monitoring/ai-applications.md) para interpretar las observaciones.

## Búsqueda unificada del inventario

Las listas de equipos detrás de una plataforma o un dominio candidato requieren `policy.manage` y `devices.read`.

Los detalles de entornos y destinos de proveedores locales también requieren `devices.read`. Sin ese permiso, la búsqueda global los omite y el filtro de entorno no está disponible; los servicios web conservan su permiso independiente `policy.manage`. Con `identity=aliases`, los detalles de entornos y destinos locales se excluyen de la búsqueda para evitar revelar indirectamente el nombre real de un equipo.

`GET /api/discovery/inventory` devuelve `items`, el `total` exacto de coincidencias y `next_cursor`. Cada fuente conserva su permiso: `discovery.read` para descubrimiento local, `policy.manage` para observaciones web y `events.read` para inventario nativo Enterprise. Requiere visibilidad individual. Una clave sin fuentes autorizadas recibe 403.

Usa parámetros `app`, `service`, `device`, `vendor`, `type`, `environment`, `source`, `state` o `query`. Declara cada campo regex con un parámetro `regex` repetido. Ejemplo: `?service=gemini%7Cgpt&regex=service&device=%5ELT-COM&regex=device&limit=50`. `device` es el nombre mostrado del equipo y requiere `devices.read`; sin ese permiso, `query` no examina nombres de equipos. `identity=aliases` busca solo alias.

Mantén los filtros con el cursor devuelto. Las páginas contienen 1–100 filas. Cada campo permite hasta 20 valores de 200 bytes UTF-8; `query` permite uno de 100 bytes. Se aplican validación regex y un límite de lectura de cinco segundos. La resolución de nombres falla explícitamente al superar 10000 equipos. Los límites y tiempos agotados devuelven errores, no resultados parciales. Proveedores o atribuciones ausentes siguen siendo desconocidos. Esta lectura HTTP no añade herramientas MCP.

## API y MCP {/* #api-and-mcp */}

Las [claves API](../mon-profil/cles-api.md) conservan solo la intersección de sus permisos y los derechos actuales de su creador. Los roles personalizados y claves existentes no se amplían automáticamente.

| Acción | Permiso y endpoint |
| --- | --- |
| Leer aplicaciones, entornos, actividad, pruebas, visibilidad y recopilaciones | `discovery.read`; `GET /api/discovery/applications`, `GET /api/discovery/environments`, `GET /api/discovery/events`, `GET /api/discovery/evidence/{id}`, `GET /api/discovery/coverage`, `GET /api/discovery/runs`. Los detalles por dispositivo también requieren `devices.read`. |
| Descargar la vinculación del recopilador Linux o Windows | `discovery.manage` y `devices.read`; `GET /api/discovery/devices/{id}/system-binding`. Requiere visibilidad individual del equipo; solo contiene datos públicos de vinculación. |
| Revisar una aplicación | `discovery.manage`; `PUT /api/discovery/applications/{id}/review`. |
| Configurar fuentes | `discovery.manage`; `GET`/`PUT /api/discovery/settings`. Guardar exige sesión interactiva, motivo y MFA reciente. |
| Editar, validar, simular y publicar el catálogo | `discovery.catalog.manage`; `GET`/`PUT /api/discovery/catalog/draft`, `POST /api/discovery/catalog/compile`, `POST /api/discovery/catalog/evaluate`, `POST /api/discovery/catalog/publish`. Publicar exige sesión interactiva, motivo y MFA reciente. |
| Solicitar o cancelar recopilación | `discovery.run`; `POST /api/discovery/runs` o `POST /api/discovery/runs/{id}/cancel`. Se mantienen los límites de las fuentes ya aprobadas. |
| Resumen agregado | `reports.aggregate`; `GET /api/discovery/summary`, sujeto al umbral de anonimato efectivo. |

Las listas aceptan `limit` hasta 100 y devuelven cursores. El detalle de un entorno exige `device_id`; indique `scope` para seleccionar el entorno exacto. Las relaciones devuelven `relations_next_cursor` para el parámetro `cursor` de la siguiente solicitud.

MCP Enterprise expone lecturas limitadas con prefijo `discovery_`, además de `discovery_compile` y `discovery_evaluate` para validar y simular sin modificar datos. No puede activar fuentes, iniciar recopilaciones, publicar catálogos ni cambiar revisiones. Mantiene los controles de dispositivos y privacidad de la API. La herramienta MCP `discovery_system_binding` exporta la misma vinculación pública de Linux o Windows con `discovery.manage`, `devices.read` y visibilidad individual del equipo.

`GET /api/discovery/coverage?device_id=…` filtra las fuentes de visibilidad de un equipo antes de paginar, incluidos los informes ausentes. MCP Enterprise acepta el mismo argumento opcional `device_id` en `discovery_coverage`. Mantenga el filtro del equipo al usar el cursor devuelto. Estas lecturas siguen requiriendo `discovery.read`, `devices.read` y visibilidad individual.

## Autorización por equipo y NIST

`GET /api/discovery/applications/{id}/locations` agrupa ubicaciones completas por equipo con `discovery.read`, `devices.read` y visibilidad individual. `GET /api/discovery/applications/{id}/instances?device_id=…` filtra las pruebas. Cada ubicación distingue presencia y ejecución actuales.

| Acción | Permiso y endpoint |
| --- | --- |
| Leer cobertura NIST | `discovery.read`; `GET /api/ai-governance/framework`. |
| Leer autorización efectiva | `discovery.read`, `devices.read` y visibilidad individual; `GET /api/ai-governance/effective?device_id=…&application_id=…`. |
| Leer política e historial | `governance.read` y visibilidad individual; `GET /api/ai-governance/policy`, `GET /api/ai-governance/history`. |
| Validar borrador YAML/JSON | `governance.manage`; `POST /api/ai-governance/validate` con `source`, sin guardar. |
| Publicar política | `governance.manage`; `PUT /api/ai-governance/policy` con `revision`, `document` y `reason`; sesión interactiva, visibilidad individual y MFA reciente. |
| Leer excepciones | `governance.read` o `ai.governance.approve`, `devices.read` y visibilidad individual; `GET /api/ai-governance/exceptions?device_id=…`. |
| Aprobar o revocar excepción | `ai.governance.approve`, `devices.read` y visibilidad individual; `POST /api/ai-governance/exceptions` o `POST /api/ai-governance/exceptions/{id}/revoke`; sesión interactiva, motivo y MFA reciente. Aprobar requiere `device_id`, `rule_id`, `revision` actual y `expires_at`. |

Enterprise MCP añade `discovery_locations`, el filtro `device_id` de `discovery_instances` y las lecturas `ai_governance_framework`, `ai_governance_policy`, `ai_governance_effective` y `ai_governance_history`. No publica reglas ni aprueba excepciones. Consulte [Autorizaciones de IA y NIST](../administration/ai-governance.md).

Un aprobador delegado no necesita `governance.manage`. Con `ai.governance.approve`, `devices.read` y visibilidad individual, `GET /api/ai-governance/approval-options?device_id=…&application_id=…` devuelve solo las opciones aplicables y su revisión. La lectura de excepciones acepta `governance.read` o `ai.governance.approve`, con `devices.read` y visibilidad individual. Aprobar no concede derechos de publicación.

## Registro de sistemas de IA declarados

Leer `GET /api/ai-governance/systems` requiere `governance.read` y visibilidad individual. El resultado contiene `revision` y `document`, cuya versión 1 incluye una lista `systems`. Guarde el documento completo con `governance.manage` y `PUT` en el mismo endpoint, con su `revision` actual y un `reason`: se requiere sesión interactiva y MFA reciente. Las claves API no pueden editar el registro.

`POST /api/ai-governance/systems/validate` acepta una cadena YAML o JSON en `source`, con `governance.manage`. Valida el formato sin guardar. El registro admite 128 declaraciones, 16 valores por lista y un documento total de 256 KiB. Los grupos y dispositivos se comprueban dentro de la organización al guardar.

MCP Enterprise ofrece la herramienta de lectura `ai_governance_systems`, con `governance.read` y los mismos controles de visibilidad. Ninguna operación MCP modifica el registro. Los cambios conservan las revisiones de las políticas de autorización y las excepciones de dispositivos.
