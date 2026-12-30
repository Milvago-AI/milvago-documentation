---
sidebar_position: 3.1
title: Data Loss Prevention
---

# Data Loss Prevention

Abra **Administración → Data Loss Prevention** con `dlp.read`. Preparar cambios requiere `dlp.manage`; ponerlos en vigor requiere `dlp.publish`. Gestione la protección de los prompts en **Reglas**, los **Detectores** reutilizables, los **Diccionarios**, el **Laboratorio** y el **Despliegue**. Shadow AI conserva la inscripción, la recopilación, el acceso a servicios y el descubrimiento.

Las organizaciones nuevas empiezan con la inspección de datos y el registro de decisiones DLP activados. Enterprise también activa de forma predeterminada la inspección de aplicaciones nativas. No se activa ninguna regla de protección automáticamente. Las opciones guardadas y los ajustes de inspección anteriores se conservan al actualizar. Estas opciones no activan la conservación de prompts. En Despliegue, la columna Dispositivo muestra su nombre cuando los permisos y la configuración de privacidad lo permiten; las vistas con alias y agregadas mantienen sus restricciones.

Use **Desactivar** en la lista de reglas para detener su evaluación conservando el nombre, la condición, el alcance y la consecuencia. **Activar** habilita directamente una regla desactivada desde la lista. Ambos botones actualizan el borrador: publíquelo para cambiar lo que aplican los dispositivos. Abra la regla para ajustarla o elegir Simulación antes de probarla. Para eliminar una regla definitivamente, ábrala y seleccione **Eliminar regla**. La atribución histórica sigue disponible tras desactivarla o eliminarla.

## Crear y aplicar una regla

La tabla presenta aplicación, modo, consecuencia y prioridad. Busque por nombre, modo o acción. **Nueva regla** o su nombre abre el formulario a la derecha. Guardar añade el objeto al borrador de la política; cerrar un formulario modificado pide confirmación antes de descartar los cambios.

1. Asigne un nombre y empiece en **Simulación**.
2. En **Se aplica a**, elija la **Organización** actual, **Grupos de dispositivos** o **Dispositivos**. Abra la lista desplegable con búsqueda integrada y marque uno o varios destinos. La selección se conserva al buscar y cambiar de página. La regla coincide con cualquiera de los destinos y se ejecuta una sola vez. La selección vacía es inválida. Los nombres respetan sus permisos. Una política de grupo/dispositivo ya limita su aplicación.
3. Defina la **Condición**: texto, detector o carga de archivo. Combine con AND, OR, NOT o XOR. XOR significa exactamente una rama verdadera, incluso con más de dos ramas.
4. Defina el **Ámbito** mediante los usos indicados abajo.
5. Elija una **Consecuencia** compatible con la condición: registrar la coincidencia, advertir y solicitar confirmación, bloquear, ocultar coincidencias precisas o sustituir un término detectado.
6. Seleccione **Guardar cambios**. La consola muestra « Borrador guardado. Publíquelo para aplicarlo. »
7. Pruebe el borrador guardado en **Laboratorio**. Seleccione **Publicar borrador** mientras la regla sigue en Simulación y compruebe **Despliegue**.
8. Ponga la regla en **Activo**, guarde y publique de nuevo.

Los grupos y dispositivos seleccionados aparecen como etiquetas eliminables debajo de la lista. Quitar la última etiqueta deja una selección vacía inválida; nunca selecciona toda la organización.

Los tres iconos arriba a la derecha seleccionan visual, lenguaje o lado a lado, la opción predeterminada. El lenguaje inválido permanece visible y bloquea el guardado.

## Guardar un borrador y publicarlo

Guardar nunca cambia lo que aplican los dispositivos. La política en vigor no varía hasta que alguien publica el borrador.

1. Edite reglas, detectores, diccionarios o las opciones situadas sobre la lista, y guarde con `dlp.manage`. El servidor comprueba la política y almacena un borrador para esta organización, grupo o dispositivo.
2. Revise el borrador. Lo ve cualquier persona con `dlp.read` en este ámbito.
3. Con `dlp.publish`, seleccione **Publicar borrador**. El botón no está disponible mientras tenga cambios sin guardar. Publicar crea una nueva revisión de la política, que los dispositivos reciben en su siguiente sincronización.

Así puede encargar a una persona que prepare las reglas y a otra que las ponga en vigor. El registro de auditoría anota cada paso como `dlp.draft` y `dlp.publish`.

Si alguien publica otra versión mientras su borrador está en espera, aparece **Revisar los cambios con la política activa**. Ábralo, compare la política activa con el borrador y seleccione **Guardar** para basar su borrador en la revisión actual antes de publicar. Publicar el resultado sustituye la política activa por su borrador: copie en él los cambios que quiera conservar. Si el servidor responde « Se ha guardado una versión más reciente. Actualice la página y repita el cambio. », otra persona guardó antes: vuelva a cargar la página.

![Milvago - Un borrador DLP guardado en espera de publicación](/img/docs/es/administration-data-loss-prevention-01.png)

## Elegir dónde se usa la IA

**Se aplica a** indica quién recibe la regla. **Ámbito** indica dónde usa la IA:

- **En la Web**: seleccione sitios de IA y navegadores. ChatGPT y Chrome significa ChatGPT en Chrome. Varios servicios y navegadores cubren todas las combinaciones seleccionadas.
- **En una aplicación local** (Enterprise): seleccione aplicaciones instaladas, como Claude Desktop, Claude Code o Codex. Los navegadores se eligen por separado.

Para [Antigravity en Windows](antigravity.md), **Antigravity App**, **Antigravity CLI** y **Antigravity IDE** son opciones independientes. Seleccione cada cliente al que deba aplicarse la regla. Compruebe su estado de inspección y control de transmisión en **Despliegue** antes de confiar en la protección; su presencia en el inventario no basta.

Seleccione todos los elementos compatibles o elementos concretos. Una selección vacía es inválida, nunca significa todos. Las opciones dependen de la edición. Los ámbitos avanzados existentes se conservan: edítelos en lenguaje o sustitúyalos explícitamente por uno simple. El contexto requerido ausente sigue siendo desconocido.

Ejemplo: sustituir Tomate por Carotte en ChatGPT dentro de Chrome:

```text
WHEN prompt CONTAINS "Tomate" IGNORECASE
SCOPE channel = "browser" AND provider = "chatgpt" AND tool = "chrome"
THEN REPLACE "Tomate" WITH "Carotte" IGNORECASE
```

El lenguaje usa identificadores como `chatgpt`, no dominios web. El editor visual los aporta mediante opciones con nombre.

La herencia ordinaria organización → grupo → dispositivo adopta una política completa. Una política local sustituye esa herencia opcional. Las contribuciones obligatorias Enterprise descritas abajo siguen vigentes.

## Detectores y diccionarios

Los detectores usan la misma lista con búsqueda y formulario lateral. Community empieza **sin detectores predefinidos**: cree detectores de texto literal, expresiones regulares o basados en diccionarios. Expresiones y diccionarios tienen límites de tamaño.

Enterprise incluye correo electrónico, teléfono, IBAN, tarjeta de pago, seguridad social francesa (NIR), Social Security Number de Estados Unidos (SSN), Social Insurance Number de Canadá (SIN/NAS), seguro social suizo (AHV/AVS), IPv4, código fuente y terminología médica. Su presencia no activa reglas ni inspección. Los nombres distinguen países. SIN y AHV/AVS comprueban una suma de control; una coincidencia no demuestra que el número haya sido asignado. Otros patrones y las heurísticas de código/terminología médica pueden omitir contenido o producir falsos positivos: pruebe sus ejemplos.

Cree un **Diccionario**, un término o frase por línea. Solo se detectan los términos de la lista; ya no hay un campo Excepciones. Los términos anteriormente excluidos siguen fuera de la lista activa. Cree después un detector, elija **Coincidencia de diccionario**, el diccionario y texto exacto, variantes Unicode o coincidencia aproximada. Varios detectores pueden reutilizar un diccionario. Exacto y Unicode permiten enmascarar; la aproximación detecta sin enmascarado preciso. Actualice las referencias antes de eliminar objetos usados. Un detector o diccionario solo actúa si una regla lo utiliza.

### Exigir varias expresiones diferentes

En un detector, elija **Contexto del diccionario**, seleccione el diccionario y ajuste **Mínimo de expresiones diferentes** (de 1 a 200). Cuenta las expresiones de la lista presentes literalmente en un mismo texto, sin distinguir mayúsculas. No suma repeticiones ni textos separados. Con `alpha` y `beta` y un mínimo de 2, `alpha alpha` no coincide; `ALPHA beta` sí. Es una señal de vocabulario, no un diagnóstico ni un análisis semántico.

En Enterprise, **Terminología médica** es un diccionario editable en **Diccionarios**. El detector **Contexto del vocabulario médico** lo utiliza con un mínimo inicial de 2 expresiones diferentes. Edite los términos en el diccionario y el umbral en el detector; pruebe la regla en Laboratorio. El contexto permite registrar, advertir o bloquear, pero no ocultar coincidencias con precisión. Community permite crear este detector con diccionarios propios, sin lista médica predefinida.

Las reglas médicas existentes conservan identidad, modo y alcance. Las reglas antiguas de enmascaramiento conservan su detector, **Terminología médica (detector anterior)**. Editar el nuevo diccionario no cambia esas reglas ni decisiones pasadas. Revíselas por separado para utilizar el diccionario editable.

Antes de activar un contexto personalizado, actualice los agentes destinatarios y revise Despliegue. El vocabulario médico original y su umbral siguen siendo compatibles con agentes anteriores. Si un agente pierde la compatibilidad con un contexto personalizado, la protección activa afectada bloquea dentro de su alcance y solicita una actualización; la simulación u observación no compatible no inventa coincidencias.

## Elegir una consecuencia

- **Registrar la coincidencia** permite el envío y registra la regla si el registro DLP está activado. No muestra mensajes ni pide confirmación. Sirve para seguir una condición concreta sin convertir cada envío permitido en una alerta.
- **Advertir y solicitar confirmación** muestra su mensaje y espera una confirmación explícita antes del envío. Cancelar no autoriza la transmisión. Otro texto o política exige una nueva comprobación. Requiere un ámbito limitado a navegadores web compatibles y un agente y extensión actualizados.
- **Bloquear** impide el envío; su mensaje puede explicar el motivo.
- **Ocultar** sustituye coincidencias precisas de un detector exigido por la condición por la etiqueta elegida. No oculta una ventana ni modifica archivos. La aproximación de diccionarios y las heurísticas generales de código fuente o terminología médica no permiten una ocultación precisa.
- **Sustituir** ofrece términos literales exigidos por la condición, con las mismas opciones de mayúsculas y palabra completa. Introduzca el reemplazo. Una condición solo sobre un adjunto no identifica texto para sustituir.

Con AND, una coincidencia positiva obligatoria puede proporcionar una transformación. OR y XOR ofrecen solo los objetivos necesarios en todas las alternativas; NOT no identifica texto para transformar. El editor de lenguaje aplica las mismas comprobaciones. Las reglas avanzadas existentes siguen visibles para su revisión.

Todas las reglas coincidentes se ejecutan. Confirmar nunca evita un bloqueo. Una regla de registro con contexto desconocido no bloquea; una protección activa sin contexto obligatorio sí bloquea.

## Reglas parentales obligatorias · Enterprise

Para una regla de toda la organización, marque **Aplicar a organizaciones hijas** desde su organización de origen. Afecta a toda la descendencia actual y futura, incluso con políticas locales de organización, grupo o dispositivo. Solo el origen puede modificar, desactivar o eliminar esta contribución. Las reglas dirigidas a grupos o dispositivos no admiten esta propagación.

Las reglas obligatorias heredadas aparecen separadas con su organización de origen y se abren en modo de solo lectura. La regla local sigue editable en su origen. Un bloqueo parental prevalece sobre confirmaciones o transformaciones. La ocultación mantiene prioridad sobre sustituciones superpuestas; las demás sustituciones siguen primero la autoridad ancestral y después la prioridad dentro de una organización. Una prioridad local no puede revertir la transformación parental.

Publicar verifica las políticas combinadas, las capacidades y el consentimiento de inspección nativa. Si se supera un límite del motor, se rechaza toda la modificación. La validación admite hasta 1.024 organizaciones y 4.096 ámbitos por cambio; no hay aplicación parcial al superar ese límite. Nunca se activa silenciosamente la inspección nativa en un ámbito que la rechazó: actívela explícitamente o limite la regla a navegadores. Mover un dispositivo no elimina la contribución. Los controles incompatibles permanecen cerrados y se distinguen de una protección aplicada.

El laboratorio Enterprise evalúa su borrador guardado junto con las reglas obligatorias, o la política vigente si no hay borrador. Guarde los cambios antes de probar. Un borrador que pasa este ámbito a herencia, o que supera 128 reglas al combinarse con las obligatorias, no se puede probar antes de publicarlo.

## Reglas simultáneas

Todas las reglas habilitadas evalúan el texto original. Una coincidencia no detiene las demás. La simulación registra sin modificar. El bloqueo prevalece; enmascarar prevalece sobre sustituciones superpuestas. El menor número de prioridad gana las demás transformaciones superpuestas; el identificador estable resuelve empates. Las transformaciones independientes pueden coexistir. Se ejecutan una sola vez con verificación final, sin cascada de sustituciones. Una protección activa pertinente con contexto requerido ausente bloquea por precaución.

## Probar y desplegar

El laboratorio funciona en el navegador sin enviar el ejemplo a Milvago. Indique servicio y navegador o aplicación local, y los identificadores de destino para probar reglas de grupo/dispositivo. Compare la decisión real con la vista previa de las reglas simuladas como activas. Cambiar texto o contexto borra el resultado anterior.

Inspección, registro de decisiones y conservación de texto son independientes. **Inspeccionar contenido de aplicaciones nativas** exige activación explícita Enterprise. Migrar no solicita texto nativo anteriormente prohibido. La recopilación y permisos de lectura siguen regulando los prompts conservados.

El despliegue separa disponibilidad del motor y control de transmisión. Guardado, pendiente, aplicado, actualización requerida e indisponible son estados distintos. Un motor aplicado no demuestra prevención del envío. Se rechazan reglas activas para componentes nativos incompatibles o sin calificar; manténgalas en simulación hasta contar con soporte. Los agentes antiguos conservan protecciones migradas compatibles o cierran el servicio afectado si no pueden aplicar una política activa modificada.

Las observaciones de transcripciones/telemetría posteriores al envío muestran **Detectado tras la transmisión** y no evitan el envío inicial. La protección de Antigravity requiere un [despliegue Windows App o CLI compatible](antigravity.md) con control de transmisión actualizado. Descubrir una instalación no demuestra captura ni protección. Se inspeccionan superficies de texto compatibles; bytes de archivos, imágenes, OCR y extracción documental quedan fuera.

Cuando se aplica una política DLP dedicada, un pegado debe caber en una inspección local completa de 32 KiB en UTF-8. Los pegados más largos se rechazan para que no se escape, entre fragmentos, una condición que abarque el texto. Una ruta de carga opaca sin autorización verificada específica de la transferencia se bloquea; confirmar solo un selector de archivos no cualifica todos los transportes de carga posteriores.

Con DLP contextual, la solicitud final debe exponer un grupo de texto completo que coincida exactamente con el envío autorizado. Se rechazan cambios de espacios, fragmentos, bloques pegados autorizados por separado, prompts comprimidos o ilegibles y pegados convertidos en adjuntos sin contenido y contexto de carga verificados. Un servicio compatible no implica que todos sus formatos de transferencia estén cualificados. En las vistas agregadas de Despliegue, un contador de estado solo aparece cuando cubre el mínimo configurado de dispositivos distintos.

## Identificar la regla responsable

[Conversaciones](../monitoring/conversations.md) y [Codificación agéntica](../monitoring/agentic-coding.md) muestran nombre, identificador y revisión registrados, modo, consecuencia y resultado. Preparado, observado, cancelado, bloqueado y detectado tras transmisión siguen siendo distintos. Un intento bloqueado puede no tener conversación. Renombrar/eliminar una regla no cambia la atribución histórica; eventos antiguos sin pruebas siguen sin atribución.

Filtros por regla, modo, consecuencia y resultado se conservan en vistas guardadas y exportaciones JSON/CSV. Los metadatos siguen purgas de eventos/identidad y retención, como máximo 30 días para eventos de dispositivos o el plazo organizativo más corto. No conceden lectura de prompts.

## Integración REST y MCP

Las claves API usan los mismos permisos que la consola:

| Operación | REST |
| --- | --- |
| Leer la política de organización en vigor | `GET /api/dlp/settings` |
| Leer la política en vigor de un grupo o dispositivo | `GET /api/groups/{id}/dlp` o `GET /api/devices/{id}/dlp` |
| Leer/guardar un borrador | `GET` / `PUT /api/dlp/draft`, `/api/groups/{id}/dlp/draft` o `/api/devices/{id}/dlp/draft` |
| Publicar un borrador | `POST` en la misma dirección del borrador seguida de `/publish`, con su `version` |
| Guardar y publicar en una llamada | `PUT` en la dirección de la política |
| Compilar/evaluar | `POST /api/dlp/compile`, `POST /api/dlp/evaluate` |
| Despliegue/decisiones | `GET /api/dlp/status`, `GET /api/dlp/decisions` |

La lectura requiere `dlp.read`. Guardar un borrador, compilar y evaluar requieren `dlp.manage`. Publicar, incluido un `PUT` directo en la dirección de la política, requiere `dlp.publish`. Los borradores llevan una `version` y la política una `revision`: un valor obsoleto devuelve HTTP 409. Las decisiones requieren `dlp.decisions.read` y visibilidad individual. El dominio de la política es `endpoint`.

Enterprise ofrece `dlp_settings`, `dlp_group_policy`, `dlp_device_policy`, `dlp_status`, `dlp_decisions`, `dlp_compile` y `dlp_evaluate` por MCP. Leen o calculan sin guardar ni activar políticas. La evaluación API/MCP envía el ejemplo al servidor Milvago. Administra protección de dispositivos; no filtra respuestas REST Milvago ni otros resultados MCP. Se mantienen aislamiento organizativo y permisos de contenido/identidad. Consulte [Claves API y MCP](../mon-profil/cles-api.md).

Enterprise crea una plantilla desactivada por cada categoría de detector predefinido. Los detectores precisos usan enmascaramiento, incluidos IBAN e identificadores sociales de cada país; las heurísticas de código fuente y términos médicos usan bloqueo porque no permiten ocultar coincidencias con precisión. Las plantillas cubren inicialmente los navegadores web compatibles dentro del alcance de la política y no se propagan a organizaciones hijas. Revise el alcance y seleccione **Activar**. Los detectores personalizados no crean reglas automáticamente. Las políticas existentes reciben las plantillas una sola vez, dentro de los límites del motor y del espacio reservado a contribuciones obligatorias. Los cambios guardados sobreviven al reinicio; se conservan las opciones que desactivan inspección o retención. Las reglas predeterminadas no se pueden eliminar: edítelas o desactívelas.

Marque las reglas personalizadas y seleccione **Eliminar selección**; confirme los nombres mostrados. La casilla de cabecera selecciona las reglas personalizadas de la página filtrada actual; la selección se conserva al buscar o cambiar de página. Puede vaciarla para empezar de nuevo. Un candado identifica las reglas predeterminadas, que no se pueden seleccionar para eliminarlas. Toda la selección se elimina en un solo guardado; si falla, no se elimina ninguna regla. Se conservan las decisiones DLP históricas.

El archivo inmutable admite 10.000 versiones por organización. Al llenarse rechaza nuevas revisiones y conserva operativa la política existente. La retención elimina versiones caducadas sin referencias.

Para una regla obligatoria, Monitoring muestra también la organización de origen, el identificador original y la revisión congelada. Las modificaciones parentales posteriores no cambian ese origen.

En Enterprise, al guardar la organización se admite `descendant_rules`, una lista de identificadores de reglas locales de toda la organización. Una lista vacía retira su propagación. La lectura distingue `policy` editable de `effective_policy` de solo lectura y las contribuciones `mandatory`. No envíe contribuciones heredadas como reglas locales.
