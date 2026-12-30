---
sidebar_position: 3
title: Shadow AI
---

# Shadow AI

**Datos y protección** reúne recopilación, inscripción y gestión antes de **Acceso a herramientas de IA**. Cambiar de tema conserva el borrador.

## Acceder a la pantalla

Abra **Administración → Shadow AI** con `policy.read`; los cambios requieren `policy.manage`. Elija una sección, cambie los campos y pulse **Guardar los cambios**. Cambiar de sección conserva el borrador; guardar aplica todos sus cambios. El descubrimiento de plataformas tiene su propia acción de guardado.

Esta pantalla administra inscripción, recolección y acceso a servicios de IA. Frases protegidas, archivos, enmascaramiento, sustitución se configuran en [Data Loss Prevention](data-loss-prevention.md).

Las políticas guardadas están firmadas y versionadas. Las instalaciones reciben la nueva revisión al sincronizar; configuración guardada y disponibilidad efectiva son estados distintos.

## Las secciones

| Grupo | Sección | Finalidad |
| --- | --- | --- |
| **Datos y protección** | **Inscripción y recolección** | Qué dispositivos pueden informar y qué se recoge |
| | **Sensibilidad de los usos** (Enterprise) | Qué datos detectados marcan un uso como sensible |
| | **Plataformas de IA** | Plataformas nombradas en Descubrimiento y, en Enterprise, bloqueo de plataformas |
| | **Gobernanza de IA** | [Autorizaciones por dispositivo](ai-governance.md); requiere `governance.read` |
| **Acceso a herramientas de IA** | **Sitios web** | Observar, bloquear o redirigir los servicios cubiertos |
| | **Aplicaciones instaladas** (Enterprise) | Observar o filtrar aplicaciones de IA nativas |
| | **Extensiones del navegador** (Enterprise) | [Bloquear extensiones IA del navegador](extensions-navigateur.md) |
| | **Controles de modelos** (Enterprise) | Permitir o denegar modelos |

Para elegir entre estos controles, véase [Controlar el acceso a la IA](controle-acces-ia.md).

## Inscripción y recolección

### Aprobación de los dispositivos

« Elija cómo una nueva instalación recibe permiso para informar. » Tres modos:

- **Aprobación manual** — cada dispositivo instalado aparece pendiente y no transmite nada antes de la aprobación en Dispositivos.
- **Aprobación automática** — el dispositivo transmite desde su inscripción.
- **Redes y dominios autorizados** — una lista de reglas, hasta 50 (**Añadir una regla** / **Eliminar la regla**). Cada regla lleva una **Red (CIDR)** obligatoria y un **Dominio de la máquina (opcional)**. Un dispositivo se aprueba automáticamente cuando su dirección de conexión, tal como la constata el servidor, está en la red de una regla y, si la regla indica un dominio, la máquina declaró ese dominio en la inscripción.

  Una solicitud recibida detrás de un proxy inverso, un Ingress o una Gateway — que porta un encabezado `Forwarded`, `X-Forwarded-For` o `X-Real-IP` — nunca se aprueba por red: el dispositivo espera la aprobación manual en Dispositivos. Detrás de un intermediario así, use la aprobación manual o la aprobación automática.

  Dominios declarados: dominio DNS de Active Directory (Windows unido a un AD), identificador de tenant de Entra ID (Windows unido a Entra) o realm Kerberos de Linux (`realm join`, `default_realm` de `/etc/krb5.conf`). La comparación es exacta e insensible a mayúsculas, sin coincidencia parcial ni de sufijo.

  Un dominio nunca aprueba por sí solo: una regla siempre exige un CIDR, porque el dominio lo declara la propia máquina y el servidor no puede verificarlo — alguien con el instalador de la organización en una máquina fuera del parque podría declarar cualquier dominio. Las reglas escritas antes de esta versión (simple lista de redes) siguen funcionando como reglas sin dominio. Los agentes anteriores a la versión 0.5.45 no declaran ningún dominio: solo las reglas sin dominio pueden aprobarlos.

Esta sección solo existe al nivel de la organización: ni un grupo, ni un dispositivo redefinen la inscripción.

### Recolección en el navegador

- **Activar la recolección** — los usos en el navegador. Los dispositivos dejan de recopilar datos cuando reciben la política actualizada.
- **Conservar el texto de las solicitudes y las respuestas** — « Desactivado por defecto. Activarlo requiere un segundo factor verificado hace un momento, nunca una clave de API. Leerlo requiere un permiso aparte. » La consola redirige entonces a la verificación del segundo factor y repite el cambio al volver. La conservación de los textos está acotada por « Conservación del texto (días) », de 1 a 1095. Desactivar el contenido detiene las nuevas recolecciones y elimina los textos en cola en la próxima actualización de la política; no borra los metadatos ya recibidos.
- **Conservar los nombres de los archivos enviados** — « Solo nombres, nunca contenidos. » Se recogen allí donde un archivo entra realmente en el redactor — selección, arrastre, pegado; un archivo añadido por una vía que la página no expone permanece invisible.
- **Valores mostrados de nuevo en las respuestas de IA (horas)** — cuando una regla enmascara un valor antes del envío, la IA recibe una etiqueta como `[IBAN]`. Una vez terminada la respuesta, la persona vuelve a ver su propio valor, resaltado, en lugar de la etiqueta. Al pasar el cursor, un mensaje explica que Milvago ha protegido la información y ofrece **Copiar el valor**. El valor permanece en la memoria del navegador, 24 horas como máximo, y se borra al cerrarlo; nunca se envía a la IA ni a Milvago. Defina una duración más corta, o 0 para desactivar esta función. Este ajuste sigue la herencia habitual: organización, grupo y dispositivo. El botón de copia del sitio sigue copiando la etiqueta.

La conservación de textos se calcula desde la fecha del evento. Un evento recibido con retraso puede aceptarse como metadatos aunque su texto ya haya caducado.

Si desactiva la recolección del navegador mientras un dispositivo está sin conexión, el primer envío al reconectarse aún puede contener texto o nombres de archivos permitidos por la política anterior. Si la recolección sigue en pausa, el servidor rechaza ese lote. El agente elimina entonces el texto y los nombres de archivos de la cola. Al reactivar la recolección, el agente puede enviar los metadatos pendientes con la misma inscripción. La reactivación de la recolección no restaura el texto ni los nombres eliminados.

Para suspender también el envío de eventos DLP, abra **Data Loss Prevention**, desmarque **Registrar decisiones DLP** y seleccione **Guardar política**. Consulte los límites de la cola en [Configuración del agente](../avance/agent-configuration.md).

La descripción de la sección porta el límite de edición: « Community conecta la extensión al puente Rust abierto. Las conversaciones de aplicaciones locales siguen siendo una capacidad Enterprise. »

El botón **Purgar**, junto a **Conservar el texto de las solicitudes y las respuestas**, abre un diálogo para elegir una fecha límite y confirmar la eliminación definitiva de los textos conservados anteriores a esa fecha. Está disponible con el derecho de purgar contenidos (`content.purge`, propietario por defecto) y exige un segundo factor verificado recientemente. Se conservan los metadatos de los eventos.

## Sitios web

« El catálogo y los dominios autorizados provienen del servidor. Un servicio activado no implica una cobertura exhaustiva de su interfaz. » Cada servicio cubierto porta:

- una casilla de activación;
- sus dominios, mostrados tal como el catálogo los declara;
- un **comportamiento**: Observar, Bloquear, Redirigir;
- en redirección, un **destino de la redirección** obligatorio.

:::enterprise

El paquete Community solo construye los adaptadores ChatGPT y Claude: su catálogo de fábrica y su ejecución nunca nombran los demás servicios. Enterprise cubre nueve proveedores — ChatGPT, Claude, Mistral Vibe, Copilot, Gemini, NotebookLM, DeepSeek, Perplexity, Grok.

### Control de modelos

En Enterprise, abra la sección independiente **Controles de modelos**, en **Acceso a herramientas de IA**. « Las restricciones de servicio tienen prioridad. Estas reglas afinan los modelos autorizados o denegados en cada plataforma. » Cada plataforma, por canal (Navegador o Aplicación local), porta una regla — « Ninguna restricción », « Permitir todos salvo los indicados », « Denegar todos salvo los indicados » — y, en su caso, una lista de hasta 100 identificadores de modelos, uno por línea. « Los modelos Unknown o Auto no verificables se bloquean mientras haya una restricción activa. »

Con la extensión Enterprise actualizada para Chrome y Firefox administrados, denegar `example-pro` también bloquea `EXAMPLE-PRO`, `example-pro-latest`, `example-pro-0613` y `example-pro-2026-12-21`. Un sufijo compuesto por dígitos y guiones debe contener al menos un dígito. Para bloquear `example-pro-mini`, añádalo por separado. La lista de modelos permitidos exige una coincidencia exacta y distingue entre mayúsculas y minúsculas.

Para Gemini en un navegador Chromium o Firefox administrado, escriba exactamente `gemini-auto` en la lista de modelos permitidos para autorizar la selección automática, o en la lista de modelos denegados para bloquearla. Este identificador permite que Gemini elija el modelo que responde. Para exigir un modelo concreto, incluya únicamente los identificadores aprobados en la lista de modelos permitidos. Si la selección automática no figura en la lista, queda bloqueada mientras la restricción esté activa.

Una tabla « Estado aplicado en los dispositivos » recuenta, por dispositivo y plataforma, el estado (Requiere actualización, Pendiente, Aplicada, No disponible), la revisión esperada y la razón eventual: « Las reglas guardadas siguen siendo distintas de las revisiones realmente aplicadas. » El dispositivo aparece allí con su nombre real para quien porte `devices.read` fuera de la consulta solo agregada; los demás lectores ven el alias del dispositivo. En consulta solo agregada, la tabla solo cuenta los dispositivos por plataforma, canal y estado, sin designar ningún dispositivo. La observación del nombre del modelo que respondió sigue abierta a ambas ediciones; la decisión de autorizar o denegar un modelo es Enterprise.

Utilice **Siguiente** y **Anterior** para consultar otros equipos. Una página sin restricciones de modelos describe solo los equipos de esa página. En la consulta solo agregada, los recuentos abarcan toda la flota antes de aplicar el umbral de privacidad.

El confinamiento a nivel de sistema (WFP en Windows, SELinux en Linux) solo cubre los ejecutables registrados en su ruta de instalación. Una copia del ejecutable colocada en otro lugar no está confinada.

:::


## Sensibilidad de los usos {/* #usage-sensitivity */}

:::enterprise

Elija las categorías detectadas que marcan un evento como sensible en Conversaciones, la Cartografía y las exportaciones.

1. En **Sensibilidad de los usos en el navegador**, marque las categorías para los sitios de IA.
2. En **Sensibilidad de las aplicaciones locales**, marque las de las aplicaciones instaladas.
3. Para usar **Datos médicos**, escriba sus palabras en **Términos médicos**: un término por línea, como máximo 100, de 60 caracteres cada uno. Una lista vacía no detecta nada.
4. Seleccione **Guardar los cambios**.

![Milvago - Sensibilidad de los usos](/img/docs/es/administration-shadow-ai-07.png)

Este ajuste solo clasifica: no bloquea ni enmascara nada. Para proteger los datos, use [Data Loss Prevention](data-loss-prevention.md). El cambio se aplica a los eventos recibidos después; los anteriores conservan su clasificación. Un grupo o un dispositivo puede tener su propia selección.

:::

## Plataformas de IA

En Community, un breve mensaje bajo la explicación de la detección de presencia indica: “Con Milvago Enterprise, puede bloquear el acceso a las URL de estas plataformas de IA.”

Esta sección se configura **al nivel de la organización**: Descubrimiento se lee allí, las plataformas que tiene derecho a nombrar se eligen allí. Incluye estos ajustes distintos:

- **Descubrir dominios candidatos** — « Al activarse, se inspecciona localmente en memoria la estructura de las solicitudes, sin conservarlas. » El interruptor escribe en los ajustes de confidencialidad: exige `privacy.manage`, una MFA reciente y un motivo escrito de al menos 8 caracteres, conservado en el registro de auditoría. Desactivado por defecto, la pantalla Descubrimiento permanece vacía con el aviso que remite aquí.
- **La lista de plataformas conocidas** — agrupadas por categoría (Asistentes generales, Asistentes de programación, Agregadores de múltiples modelos…), con búsqueda y recuento « Plataformas: N · ocultas de Descubrimiento: N ». Desmarcar una plataforma la **oculta de Descubrimiento**: « Solo presencia: estas plataformas se informan como alcanzadas y no se lee nada de sus páginas. Ocultar una mantiene el registro de las visitas y la retira de Descubrimiento; volver a mostrarla recupera su historial. » El ocultamiento no atraviesa el catálogo firmado: es una elección de lectura, no un cambio de detección, y no produce una nueva revisión de política.
- **Bloquear** (Enterprise) — impide que una plataforma de la lista se abra en los navegadores de los dispositivos de la organización. Surte efecto sin **Guardar los cambios**. Véase [Bloquear una plataforma de IA](controle-acces-ia.md#block-an-ai-platform).

Una plataforma que la edición ya captura nunca aparece en la lista: el servidor solo envía lo que esta edición no captura en su totalidad, y una plataforma capturada no puede alcanzar Descubrimiento.


## Operaciones

Bajo bandera de diagnóstico de la instancia, la sección « Actualizaciones y dispositivos piloto » configura las **actualizaciones firmadas**: activación, porcentaje de dispositivos piloto, identificadores de los dispositivos piloto, versiones en pausa. Sin cadena de entrega firmada anunciada, la casilla está inerte con el aviso « No se informa de ninguna cadena de entrega de actualizaciones firmadas como operativa. » La desactivación porta su propia advertencia: « Los agentes se quedan en su versión instalada, incluso en caso de corrección de seguridad. »

Un bloque « Estado informado por el servidor » muestra el estado anunciado y las versiones firmadas disponibles.

## Herencia y excepciones

La política se lee en cascada: **organización → grupo de dispositivos → dispositivo**. Al nivel de la organización, cada sección puede ser **impuesta** a los descendientes que heredan; un grupo o un dispositivo puede exceptuarse sección por sección, la excepción más cercana al dispositivo gana. Véase [Herencia de la configuración](../introduction/heritage-configuration.md), [Grupos de dispositivos](../fleet/groupes.md) y [Dispositivos](../fleet/postes.md).

:::enterprise

[Bloqueo de extensiones del navegador (Enterprise)](extensions-navigateur.md).

:::

Para autorizaciones por equipo, revisiones y excepciones, consulte [Autorizaciones de IA y NIST](../administration/ai-governance.md). **Ubicaciones** agrupa observaciones por equipo; **Pruebas** explica el reconocimiento y permite filtrar por ubicación.
