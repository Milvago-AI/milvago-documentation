---
sidebar_position: 2
title: Conversations
---

# Conversations


En Enterprise, esta pantalla muestra conversaciones web. Los intercambios de aplicaciones nativas se encuentran en [Programación agéntica](./agentic-coding.md).

## Acceder a esta pantalla

En la barra lateral, haga clic en **Supervisión > Conversaciones**. Requiere `conversations.read` y no está disponible para consulta solo agregada.

1. Utilice la búsqueda compacta, el período y **Añadir filtro**, descritos a continuación.
2. Abra una fila para leer el hilo y cargar mensajes anteriores. Cargue o guarde un perímetro desde **Vistas**.
3. Abra **Informes y exportaciones** para exportar metadatos o consultar el informe de síntesis.

El registro de conversaciones agrupa los intercambios Shadow AI observados en los dispositivos de la organización: quién habló con qué servicio, desde qué dispositivo, con qué resultado (observado, bloqueado, enmascarado). Responde a la pregunta « **qué** » que la vista general deja abierta después del « cuánto ».

La línea de información bajo el título define el grano de la lectura: una conversación agrupa los registros de un mismo intercambio en un mismo dispositivo; un registro sin identificador de conversación queda aislado.

## La barra de filtros

La barra compacta reúne la búsqueda en metadatos, el período, **Añadir filtro** y **Vistas**, encima de los resultados.

- Escriba una búsqueda en los metadatos y pulse Intro o el botón de flecha. No busca en el texto almacenado de prompts o respuestas.
- Abra **Periodo** para elegir 24 h, 7 d o 30 d. **Personalizado** muestra las dos fechas y horas; el final no debe preceder al inicio.
- Use **Añadir filtro**, elija un criterio, escriba su regex y pulse **Aplicar**. **Dispositivo** busca el nombre del equipo; **Persona** usa su identificador seudónimo.
- Los criterios activos aparecen debajo de la barra. Pulse uno para editarlo o su botón de eliminación para quitar solo ese valor. Los valores múltiples procedentes de la cartografía siguen separados. **Restablecer** borra los criterios y vuelve a las últimas 24 horas.
- **DLP y criterios técnicos** contiene el identificador de regla DLP, modo, consecuencia y resultado. La sensibilidad de uso está disponible en Enterprise.
- **Vistas** carga los perímetros guardados y permite guardar la vista actual. Una vista puede compartirse con la organización; propietarios y administradores pueden gestionar las vistas compartidas.

Cambiar el perímetro aplicado devuelve la tabla a la primera página. Escape cierra un editor sin aplicar el borrador; mover el foco fuera también lo cierra.

Abra **Informes y exportaciones** en la cabecera para elegir JSON o CSV, exportar metadatos o abrir el informe de síntesis. Estas acciones usan el mismo perímetro aplicado, incluidos los criterios procedentes de la cartografía. Las identidades reveladas siguen requiriendo el permiso correspondiente.

## Búsqueda estructurada

La búsqueda y los filtros visuales describen el mismo ámbito. **Todos los filtros aceptan expresiones regulares sin distinguir mayúsculas**, en cualquier parte del valor. Sin prefijo, se buscan todos los metadatos consultables: servicio, modelo, nombre del equipo, aplicación, alias o identificador de atribución, acción, tipo, origen, etiquetas, referencias técnicas y decisiones DLP conservadas. No se buscan el contenido protegido, los nombres de adjuntos ni las identidades personales ocultas.

```text
LT-COM
device:^LT-COM app:chrome|firefox
action:block|redirect
```

Escriba `LT-COM` para buscar en todo, o `device:^LT-COM` para buscar solo nombres de equipos. La búsqueda libre mantiene su forma sin prefijo al añadir filtros. Entrecomille valores con espacios. Campos distintos usan Y; valores repetidos usan O. Use `=valor` tras un operador para un valor literal. Los enlaces y vistas existentes conservan su ámbito exacto. Seleccione el período por separado. Un borrador inválido no cambia los resultados.

Pulse Intro o la flecha para aplicar un borrador no vacío. La cruz borra y aplica inmediatamente, conservando el período y el entorno. Añadir, editar o quitar un filtro visual actualiza la misma consulta. Los valores sugeridos pueden sustituirse por una regex.

| Operador | Regex |
| --- | --- |
| `service:` | Servicio |
| `model:` | Model |
| `device:` | Regex del nombre del equipo; no requiere UUID |
| `device_id:` | Regex del identificador técnico, para enlaces existentes y uso avanzado |
| `person:` | Regex del identificador seudónimo de persona o atribución del sistema |
| `action:` | Regex de acción, por ejemplo `block\|redirect` |
| `kind:` | Regex de tipo, por ejemplo `prompt\|response` |
| `attachment:` | Regex sobre `yes` o `no` |

Use `^` y `$` para anclar, `|` para alternativas y `[.]` para un punto literal. Se admiten grupos, clases y repeticiones como `{2,3}`. No se admiten aserciones, referencias hacia atrás ni opciones integradas. Se rechazan patrones demasiado largos o complejos. Las lecturas regex tienen cinco segundos de presupuesto. La resolución de nombres se limita a 10 000 equipos por organización; superar el límite devuelve un error, no resultados incompletos.

Los criterios `rule:`, `mode:`, `consequence:` y `outcome:` también aceptan regex. Enterprise ofrece `sensitivity:` y la misma barra en [Codificación agéntica](./agentic-coding.md).

## La tabla

Cada línea es una conversación, y la línea entera la abre — con un botón real en la primera celda para la navegación con teclado. Columnas:

| Columna | Contenido |
| --- | --- |
| **Herramienta / servicio** | el proveedor (botón de apertura) y la herramienta precisa (navegador o aplicación local) |
| **Modelo** | el modelo utilizado, y su esfuerzo de razonamiento si lo hubiera; « Desconocido » cuando nada pudo observarse. **GRATIS** marca una sesión sin iniciar en el servicio de IA: « Sesión no iniciada: el servicio usa su versión gratuita y no indica el modelo. » |
| **Dispositivo** | nombre de equipo, o « Nombre de equipo no disponible »; un identificador de dispositivo truncado a 8 caracteres siempre se muestra, al pasar el ratón se revela el identificador completo |
| **Persona** | véase la regla de atribución más abajo |
| **Última actividad** | con la hora de inicio del intercambio |
| **Mensajes** | prompts + respuestas intercambiados |
| **Archivos adjuntos** | badge ámbar « Con archivo » — un documento que salió con la conversación |
| **Acción** | badge rojo « N bloqueados », badge ámbar « N redirigidos », si no, estado observado |
| **Sensibilidad** | Enterprise únicamente (véase más abajo) |

En un intercambio desde el navegador, el modelo y el esfuerzo de razonamiento pueden aparecer después del primer mensaje. Si el dispositivo estaba sin conexión, actualice la lista cuando vuelva a conectarse. Si aún falta un dato, es posible que el navegador no lo haya proporcionado. Revise la conversación antes de exportarla.

![Milvago - La tabla](/img/docs/en/monitoring-conversations-03.png)

### La regla de atribución de las personas

La columna Persona aplica la misma regla en la lista, en el filtro y en el detalle, y la fórmula es honesta sobre lo que sabe:

1. Una **asociación OIDC verificada** nombra a la persona, con la mención « Persona verificada ».
2. En su defecto, la **cuenta OS** detrás del navegador o de la herramienta se muestra *a título informativo* — y se declara como tal. Para una herramienta nativa, es el perfil recopilado por la aplicación.
3. En su defecto, si el servidor sabe que una persona existe sin decir quién (seudónimo), la celda lee « Seudonimizado »; sin ninguna pista, « Sin atribuir ». La expresión « Sin atribuir » no designa una cuenta oculta: designa la ausencia total de pista.

Una herramienta presente en un dispositivo nunca permite inferir a su usuario.

## El hilo de una conversación

Abrir una conversación despliega un diálogo a pantalla completa: resumen del intercambio (persona, herramienta, modelo, inicio, última actividad, número de mensajes) en cabeza, luego los mensajes representados del más antiguo al más reciente, como ocurrió el intercambio.

![Milvago - El hilo de una conversación](/img/docs/en/monitoring-conversations-04.png)

- El hilo se **carga por páginas**: « Cargar los mensajes anteriores » retrocede en el tiempo. Cada página es una consulta independiente — si un derecho de revelación de identidad expira, las páginas siguientes ya no llevan el dato revelado, en lugar de un búfer que lo mantendría más allá de su vencimiento.
- El texto de los mensajes es un texto **bruto**, seleccionable y copiable, nunca reescrito ni interpretado. Un clic en la burbuja abre su detalle, salvo si un texto está en curso de selección (de lo contrario, resaltar para releer abriría un diálogo al soltar); la burbuja también se abre con Intro o Espacio cuando tiene el foco, y su pequeño icono de detalle sigue siendo accesible con el teclado.

### Lo que muestra una burbuja

- **PROMPT OCULTO / RESPUESTA OCULTA**, con la causa nombrada: « lectura no autorizada » (derecho faltante), « texto no conservado » (la recolección del texto está desactivada o el contenido purgado), « identidad no revelada ».
- Los **archivos adjuntos** se listan con un icono por tipo — leído en la extensión del nombre, la única información disponible: ningún byte de archivo se lee jamás.
- Un envío **acompañado de un archivo** produce dos registros (el archivo va hacia el proveedor desde el adjuntado); en la visualización, el archivo adjunto se une a la burbuja de su mensaje — un plegado de visualización solamente, cada registro conservando su marca de tiempo y su detalle.
- Una burbuja **bloqueada** lleva el motivo del rechazo, nombrado y no bruto:
  - « Palabra protegida detectada » — el texto contenía una frase protegida configurada en Bloquear;
  - « Archivo rechazado por la política » — **Bloquear el envío de archivos** detuvo un archivo; su nombre solo aparece si se conservan los nombres de archivo;
  - « Control local no disponible » — la extensión no pudo verificar el envío (agente local inaccesible, texto distinto del revisado, política aún no recibida): rechaza en lugar de dejar salir un texto sin revisar;
  - « Modelo denegado por la política » y « No se pudo identificar el modelo » — control por modelo, una capacidad Enterprise.

  Un envío rechazado produce un solo registro bloqueado: la extensión completa el registro del envío que detuvo en lugar de añadir un segundo.
- Las **navegaciones** aparecen como líneas de referencia en el hilo, pulsables hacia su detalle. La visita a un servicio bloqueado o redirigido se registra como una navegación bloqueada o redirigida, con el motivo « Servicio bloqueado por la política » o « Servicio redirigido por la política ». Consulte [En el navegador](../administration/controle-navigateur.md) para lo que ve la persona.

![Milvago - Lo que muestra una burbuja](/img/docs/en/monitoring-conversations-05.png)

### El detalle de un registro

El detalle solo concierne a un sentido — un envío **o** una respuesta — y su título lo nombra. Reúne: marca de tiempo, persona, dispositivo, fuente (navegador o aplicación local), servicio y modelo, acción, motivo de rechazo si lo hubiera, plataforma, número de caracteres, categorías detectadas, archivos adjuntos, revisión de política aplicada, URL, identificadores de conversación y de correlación.

La prevención de pérdida de datos (DLP) controla los mensajes enviados al servicio de IA. La conservación de las respuestas del asistente se configura por separado. Las opciones de confidencialidad de políticas anteriores pueden enmascarar el texto de la copia almacenada.

El texto conservado, si existe, se muestra con el aviso **« Esta lectura de contenido ha sido auditada. »**: toda consulta de un texto almacenado es trazada. Sin derecho de lectura explícito, la pantalla muestra un recuadro que lo dice en lugar de un marco vacío.

<img className="mv-doc-image--compact" src="/img/docs/en/monitoring-conversations-06.png" alt="Milvago - El detalle de un registro" />

### Revelar una identidad {/* #reveal-an-identity */}

Cuando una persona aparece con un alias, un lector autorizado puede mostrar su identidad durante un tiempo limitado.

1. Abra el detalle de un evento que lleve el alias. Necesita `identity.reveal`, un permiso concedido por defecto solo a los propietarios.
2. En **Motivo de este cambio**, explique por qué necesita la identidad, con al menos 8 caracteres.
3. Seleccione **Revelar la identidad durante 15 minutos** y verifique su segundo factor si se le pide.
4. Consulte **Identidad visible hasta**. Pasado ese momento, vuelve el alias.

El motivo y el acceso quedan registrados en el registro de auditoría. Rotar los alias termina todas las revelaciones activas. No se puede revelar nada cuando el vínculo de identidad ha vencido o cuando la organización usa solo informes agregados: véase [Privacidad](../administration/confidentialite.md).

## Exportaciones y paginación

- Las **exportaciones** contienen los metadatos correspondiendo exactamente a los filtros actuales; los textos eventuales exigen un derecho de lectura explícito, y cada consulta es auditada. Exportar requiere `events.read` y `exports.create`. Con `identity.reveal`, **Identidad en la exportación** ofrece **Alias seudonimizados**, la opción predeterminada, o **Incluir las identidades reveladas activas**, que añade solo las identidades reveladas en ese momento. La mención figura bajo la tabla, no en un aviso enterrado.
- La **paginación** está numerada (primera y última página siempre alcanzables, ellipsis en los saltos) con un selector de tamaño de página arriba a la derecha y el recuento total de resultados. A cero resultados, la pantalla propone ampliar el período o retirar un filtro.

![Milvago - Exportaciones y paginación](/img/docs/en/monitoring-conversations-07.png)

:::enterprise

El filtro y la columna de **sensibilidad de los usos** están reservados a Enterprise: Community nunca los muestra, ni en el registro ni en la cartografía. En Enterprise, un evento sensible lleva un badge ámbar, y los contenidos enmascarados llevan las etiquetas de las reglas de enmascaramiento que los detectaron. Elija las categorías en [Shadow AI](../administration/shadow-ai.md#usage-sensitivity).

:::

## Decisiones DLP

Una insignia DLP cuenta eventos con evidencia de reglas. El detalle muestra nombre, identificador y revisión históricos, modo, consecuencia y resultado. Preparación, transmisión observada, cancelación, bloqueo y detección posterior al envío son distintos. Un intento bloqueado puede quedar aislado. Los filtros se aplican también a vistas y exportaciones. Eventos antiguos sin evidencia permanecen sin atribución; los metadatos no conceden lectura del texto. Consulte [Data Loss Prevention](../administration/data-loss-prevention.md).

Si las consultas históricas están activadas, el espacio debajo de esta vista prepara metadatos de eventos Shadow AI de períodos más largos. Utiliza sus propias fechas UTC y una búsqueda literal; no reutiliza los filtros de conversaciones. Consulte [Consultas históricas](../administration/audit.md) para conocer los límites, la caducidad y los permisos.
