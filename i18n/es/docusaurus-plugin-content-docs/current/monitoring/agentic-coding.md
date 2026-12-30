---
sidebar_position: 2.5
title: Programación agéntica
tags: [Enterprise]
---

# Programación agéntica

## Acceder a esta pantalla

En Milvago Enterprise, abra **Supervisión → Programación agéntica**. Requiere `events.read` y no está disponible para consulta solo agregada. **Conversaciones** muestra intercambios web. Esta página agrupa las sesiones de Codex, Claude Code, Claude Desktop (incluido Agent) y Antigravity App, CLI e IDE. Claude Desktop también puede utilizarse para tareas generales.

## Buscar y leer una sesión

1. Use los mismos controles de búsqueda, **Periodo**, **Añadir filtro** y **Vistas** que en [Conversaciones](./conversations.md#búsqueda-estructurada). Por ejemplo, `app:codex|claude-code device:^LT-COM` filtra sesiones nativas por aplicación y nombre del equipo. Sin prefijo, se buscan todos los metadatos consultables. Borrar los criterios conserva el ámbito nativo y de entorno.
2. Seleccione una sesión en la lista izquierda. El registro muestra los últimos intercambios conservados en orden cronológico. Cargue mensajes anteriores para retroceder y use **Ver intercambios más recientes** para regresar hacia los últimos. Al abrir una sesión, se consulta su historial conservado, incluidos los intercambios fuera del período elegido.
3. Expanda los contenidos largos. Los bloques de código conservan la sangría y muestran las líneas numeradas verticalmente. Los bloques largos ofrecen una vista previa compacta; **Ver todo el código** expande el bloque y **Contraer el código** vuelve a la vista previa. El texto no demuestra que se haya ejecutado una orden ni aplicado una modificación.
4. Abra **Información de la sesión** para consultar persona o seudónimo, dispositivo, modelo, fechas y contadores de tokens disponibles. El botón de información de cada entrada abre su detalle. La revelación de identidad y la lectura de contenidos mantienen sus permisos y auditoría.

La dirección identifica la sesión y sus filtros. En pantallas estrechas, **Sesiones** vuelve a la lista. Actualizar conserva la sesión seleccionada. Las vistas guardadas y las exportaciones JSON/CSV respetan el ámbito nativo actual.

## Interpretar los límites

Una instalación no demuestra recopilación ni protección. Estas dependen de la política efectiva y del cliente compatible. Texto no conservado, lectura no autorizada e identidad no revelada son estados distintos. Los contadores ausentes son desconocidos, no cero.

La recopilación OpenTelemetry de Codex informa de solicitudes y contadores disponibles, sin texto de respuestas. Su lector de conversaciones WSL independiente puede conservar solicitudes y respuestas tras una activación explícita. La disponibilidad de Antigravity depende de variante, versión y sistema; su detección por sí sola no demuestra recopilación ni protección. Esta pantalla no habilita una integración no cualificada.

El registro presenta solicitudes y respuestas conservadas, no una traza completa de ejecución. No reconstruye llamadas a herramientas, órdenes, archivos modificados, éxito de tareas ni razonamiento privado. Los nombres de adjuntos no son una lista de archivos modificados. Abrir esta página no activa recopilación adicional.

## Conversaciones en WSL

Esta opción Enterprise sigue los nuevos intercambios de Claude Code y Codex en WSL 2 mediante el agente Milvago del equipo Windows. El descubrimiento de software y la recopilación de conversaciones requieren permisos independientes.

Utilice un agente Windows compatible, WSL 2.6.3 y Python 3.9 o posterior en la distribución. El usuario debe tener una sesión Windows abierta y la distribución ya debe estar en ejecución. El lector utiliza la cuenta Linux predeterminada y sus archivos de conversación en el sistema de archivos Linux ext4. El administrador puede comprobar estos requisitos sin instalar Milvago dentro de la distribución. Una versión más reciente de WSL requiere compatibilidad explícita con Milvago; no rebaje WSL para eliminar una advertencia del recopilador.

En **Administración → Shadow AI**, active la recopilación y el almacenamiento del texto y abra **Aplicaciones instaladas**. Configure el cliente en observación, active **Recopilar nuevas conversaciones en WSL**, seleccione Claude Code y/o Codex y guarde. Para un grupo o equipo, compruebe si la sección es heredada antes de crear una excepción. Una opción no disponible requiere un servidor y agente compatibles. Limite la selección a los clientes y equipos incluidos en la política de recopilación de su organización.

La recopilación comienza al final de los archivos existentes. Se excluye el historial anterior, también tras una reactivación o interrupción que exija un nuevo punto de partida. Pueden omitirse mensajes próximos a la activación o a una interrupción. Cuando el estado se estabilice, envíe una solicitud nueva para comprobar la recopilación. Se conserva el texto visible de solicitudes y respuestas; se omiten los bloques de imagen, los resultados de herramientas y el razonamiento privado.

El detalle del equipo muestra el estado WSL de cada cliente y la fecha de su última comprobación. **Verificado** indica que terminó la última comprobación; **Inicio a partir de ahora** establece el punto de partida. **Cobertura parcial** o **Límite de recopilación alcanzado** indica que el registro puede estar incompleto. **Sin archivos de conversación compatibles** requiere comprobar la cuenta Linux y el almacenamiento local del cliente seleccionado. **No disponible** o **Sin comprobación reciente** requiere comprobar el agente, la sesión Windows, la distribución en ejecución, Python y la versión WSL admitida. Un recopilador no disponible no demuestra la ausencia de software de IA.

Use **Ver estos eventos** para abrir el ámbito del equipo, cliente y origen WSL. La insignia WSL y el detalle del evento identifican este origen en **Programación agéntica**. Su filtro activo permanece visible y puede retirarse conservando los demás filtros. Siguen aplicándose los permisos habituales de lectura de contenido e identidad.

Desactive la opción WSL, quite la selección de un cliente o revoque el almacenamiento de texto para detener su recopilación. El agente purga los mensajes WSL pendientes al recibir el cambio; el contenido ya entregado sigue las reglas de conservación y purga de la plataforma. Estos eventos proceden de registros locales de conversación. El usuario puede modificar esos archivos: una solicitud registrada no demuestra de forma independiente su entrega al proveedor. La DLP examina posteriormente la actividad registrada y este lector no puede impedir su transmisión.

Puede omitirse la primera línea completada tras un nuevo punto de partida para evitar reconstruir un mensaje iniciado antes. Para comprobar la recopilación, cree una conversación nueva después de activarla.

## Si faltan intercambios de Claude Desktop

Abra el detalle del dispositivo y compruebe el estado del recopilador Claude Desktop. Una versión no cualificada requiere un catálogo de detección actualizado que admita explícitamente la versión instalada. Un almacenamiento no disponible requiere comprobar la instalación Windows compatible y su perfil de usuario; un error de formato requiere actualizar Milvago o informar del problema de compatibilidad. No active la conservación de texto para borrar un error: conservar solicitudes y respuestas requiere un permiso independiente en la política.

Tras activar o restablecer la recopilación, cree una conversación nueva para verificar una solicitud y su respuesta. No se importan conversaciones anteriores ni períodos de interrupción. La pestaña Code utiliza otra vía de telemetría y la política Claude Desktop (Code); un recopilador de conversaciones operativo no demuestra cobertura de la pestaña Code ni de las sesiones Cowork independientes. Para sesiones Code locales, Anthropic documenta los [ajustes OpenTelemetry administrados](https://code.claude.com/docs/en/monitoring-usage#administrator-configuration). La configuración Cowork en la consola Anthropic solo se aplica a Cowork.

Para conocer el significado de cada estado de recolector, véase [Dispositivos](../fleet/postes.md#native-collectors).

## Decisiones DLP

Una insignia DLP cuenta eventos con evidencia de reglas. El detalle muestra nombre, identificador y revisión históricos, modo, consecuencia y resultado. Preparación, transmisión observada, cancelación, bloqueo y detección posterior al envío son distintos. Un intento bloqueado puede quedar aislado. Los filtros se aplican también a vistas y exportaciones. Eventos antiguos sin evidencia permanecen sin atribución; los metadatos no conceden lectura del texto. Consulte [Data Loss Prevention](../administration/data-loss-prevention.md).
