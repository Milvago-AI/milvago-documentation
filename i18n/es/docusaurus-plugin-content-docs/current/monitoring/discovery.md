---
sidebar_position: 5
title: Discovery
---

# Descubrimiento web

Abre **Supervisión > Inventario de IA**. En **Añadir filtro > Tipo**, introduce `web`, o aplica `type:web` en la barra de búsqueda. Las observaciones web requieren `policy.manage`. [Inventario de IA](./ai-applications.md) explica la misma sintaxis para software y servicios.

El descubrimiento web muestra plataformas conocidas visitadas y dominios candidatos fuera de los proveedores ya cubiertos por tu edición. Las plataformas silenciadas y dominios cubiertos siguen excluidos. Una presencia web establece que se alcanzó un host; no significa que Milvago recopilara sus prompts, respuestas o conversaciones.

## Buscar en la lista

Usa `service:gemini` para coincidencias parciales, `service:gemini|gpt` para alternativas o `source:presence` / `source:candidate` para elegir la fuente. Con `devices.read`, `device:^LT-COM` busca nombres reales de equipos. Sin prefijo, busca en todos los metadatos disponibles del inventario. **Intro** aplica; borrar aplica inmediatamente.

El filtro y el total exacto se calculan antes de paginar en el servidor. **Siguiente** conserva la consulta. Esta lista ya no se trunca a 500 dominios o 256 plataformas. Los límites de los diálogos de detalle son independientes.

La columna **Pruebas** distingue presencia web y clasificación del candidato. Despliega su contador de observaciones para consultar detalles. Las plataformas conocidas conservan el número de cuentas del sistema operativo y, en Enterprise, intentos bloqueados. Son contadores agregados, no identidades de cuentas.

## Revisar un candidato

En una instancia editable, **Marcar el candidato publicado como promovido** solo aparece para dominios del catálogo publicado. La publicación sigue siendo necesaria antes de promover. **Ignorar** y **Reconsiderar** actualizan la clasificación y la lista. `state:ignored` encuentra candidatos ignorados. La demo de solo lectura no muestra botones de modificación.

La clasificación del candidato es una decisión de revisión. No activa recopilación de conversaciones ni reglas de bloqueo.

Para recopilar futuros candidatos, abre **Administración > Shadow AI > Plataformas de IA**, activa **Descubrir dominios candidatos**, indica un motivo de al menos ocho caracteres y guarda con MFA reciente. También requiere `privacy.manage`. Un resultado vacío no demuestra que el descubrimiento esté desactivado: su enlace informa del ajuste guardado y abre la configuración sin cambiarla.

## Equipos detrás de un servicio

La lista de equipos requiere `devices.read` además de `policy.manage`; sin él, los contadores siguen visibles y las filas son solo texto. Selecciona una plataforma conocida para abrir sus equipos en ambas ediciones. Selecciona un dominio candidato en Enterprise para abrir sus equipos atribuidos. Los contadores candidatos de Community no tienen atribución: sus filas son texto y no coinciden con filtros de nombres de equipos.

El diálogo muestra nombres, contadores y fechas, con búsqueda y paginación. Las plataformas conocidas usan la retención de eventos de la organización. La atribución de candidatos usa informes del detector conservados hasta 30 días. Los contadores anteriores de Enterprise pueden seguir visibles sin equipo atribuido; la búsqueda no les asigna uno.

Abre un nombre de equipo para consultar su ficha. Una presencia, observación antigua o atribución ausente no demuestra ejecución actual, recopilación de conversaciones ni protección efectiva.
