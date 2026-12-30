---
sidebar_position: 1
title: Dispositivos
---

# Dispositivos

## Acceder a esta pantalla

En la barra lateral, haga clic en **Parque > Dispositivos**. Requiere `devices.read` y no está disponible en consulta solo agregada.

1. Con `installers.download` y `deployment_keys.read`, haga clic en **Descargar agente**, elija el paquete para el sistema operativo, instálelo, vuelva y actualice. Con `devices.approve`, apruebe un dispositivo pendiente cuando corresponda.
2. Abra un dispositivo y elija Detalles, política o, en Enterprise con `events.read`, herramientas locales. Cambie el grupo desde su etiqueta; la revisión se aplica en la próxima sincronización.
3. Aprobar, revocar y eliminar requieren `devices.approve`, `devices.revoke` y `devices.delete` y confirmación; la eliminación masiva informa los fallos por dispositivo.

La pantalla **Dispositivos** recensa los aparatos registrados ante el servidor y responde a la pregunta: qué dispositivos reportan información, y cuáles todavía tienen el derecho de hacerlo. Se encuentra en la sección **Parque** de la navegación, con [Grupos de dispositivos](groupes.md).

La línea de información bajo el título fija el alcance del agente, según la edición:

- **Community**: « El agente Community cubre el uso en el navegador. No incluye el inventario de aplicaciones instaladas. Los dispositivos pendientes o revocados no pueden enviar eventos. »
- **Enterprise**: « El agente Enterprise cubre el navegador y el inventario dirigido de herramientas. Los dispositivos pendientes o revocados no pueden enviar eventos. »

![Milvago - Acceder a esta pantalla](/img/docs/en/fleet-postes-01.png)

## Quién ve qué

| Acción | Condición |
| --- | --- |
| Ver la lista y las fichas | derecho `devices.read`, y no una consulta agregada sola |
| Descargar el agente | derechos `installers.download` y `deployment_keys.read` |
| Aprobar, revocar, eliminar | derechos `devices.approve`, `devices.revoke` y `devices.delete` |
| Cambiar el grupo de un dispositivo | derecho `devices.assign_group` |
| Regular la política del dispositivo | derecho `policy.manage` |

## La lista de dispositivos

La sección se titula **Dispositivos registrados**, con la regla de lectura « Una identidad revocable por dispositivo »: cada dispositivo posee su propia identidad, que la consola puede retirar individualmente. Un contador muestra el número de dispositivos correspondientes a los filtros.

El selector **Por página** ofrece 10, 20, 50, 100 o 200 dispositivos. Los filtros se aplican a todo el parque antes de la paginación, y los controles numerados dan acceso a la primera página, la última y las páginas vecinas.

La barra de filtros solo aparece si existe al menos un dispositivo. Lleva tres criterios acumulativos:

- **Nombre del dispositivo** — contiene el texto introducido;
- **Usuario** — contiene el texto introducido, sobre la cuenta OS señalada;
- **Sistema** — lista desplegable de las plataformas efectivamente presentes en el parque (« Todos los sistemas » por defecto).

![Milvago - La lista de dispositivos](/img/docs/en/fleet-postes-02.png)

Columnas de la tabla:

| Columna | Contenido |
| --- | --- |
| **Dispositivo** | nombre de máquina pulsable hacia la ficha, o « Nombre de máquina no disponible »; los primeros caracteres del identificador aparecen debajo |
| **Usuario** | cuenta OS conectada, o « — » mientras nada se haya señalado |
| **Grupo** | etiqueta pulsable hacia el grupo, o « — » |
| **Plataforma** | sistema del dispositivo, con la versión del agente en detalle |
| **Estado** | badge **Pendiente**, **Activo** o **Revocado** |
| **Última conexión** | marca de tiempo del último señalamiento |
| **Acciones** | « Aprobar » (dispositivo en espera) y « Revocar » (dispositivo no revocado) para quien tenga el derecho; « — » si no |

Dos pantallas vacías distintas, que no dicen lo mismo:

- ningún dispositivo en absoluto: « **Listo para su primer dispositivo** » — « Descargue el agente para su sistema. El equipo inscrito aparece en el inventario cuando se conecta. »;
- ningún dispositivo correspondiente a los filtros: « **Ningún dispositivo coincide** » — « Ajuste los criterios de búsqueda. »

## Descargar el agente

El botón « **Descargar el agente** » abre un diálogo de descarga solamente: no crea nada, la organización ya posee una clave de despliegue. Tres salvaguardas, en el orden del código:

1. **URL pública confirmada**: sin ella, el diálogo muestra un recuadro de advertencia — « Defina y confirme la URL HTTPS pública en Administración → Ajustes antes de descargar un instalador. Los agentes se conectarán a esa URL. » — o pide la intervención de un propietario cuando la URL no es modificable.
2. **Clave de despliegue activa**: si la clave fue revocada, el recuadro « Ninguna clave de despliegue activa » invita a rotarla en Administración → Ajustes.
3. **Modo de aprobación anunciado antes de la descarga**:
   - aprobación manual — recuadro ámbar « La aprobación manual está activada »: « Cada dispositivo instalado aparecerá como pendiente y no informará de nada hasta que lo apruebe en Dispositivos. » Un dispositivo en espera no recibe ninguna política: desde la instalación del agente y hasta la aprobación, **ningún acceso a las plataformas de IA** está permitido en ese dispositivo: la extensión falla cerrada y sella la superficie de IA cubierta, en lugar de dejarla abierta por defecto;
   - aprobación según la red — « La aprobación depende de la red »: « Un dispositivo instalado desde una red autorizada informa de inmediato; los demás quedan pendientes de aprobación. »

El diálogo ofrece **Windows ZIP** (una descarga con el MSI, el script de instalación y el JSON de aprovisionamiento de esta organización) y **Linux RPM** (servicio systemd para todo el equipo). Si su cuenta utiliza un segundo factor, el ZIP de Windows solo se entrega si ese factor se verificó en los últimos 5 minutos; de lo contrario, la consola lo vuelve a pedir y la descarga se reanuda automáticamente. Una cuenta sin segundo factor descarga directamente, y una clave API nunca puede descargar el ZIP. El RPM de Linux no pide una nueva verificación y aún contiene la clave de despliegue. Tras la instalación, el equipo se inscribe una sola vez y conserva su estado en una caché cifrada. La versión descargada aparece bajo la tarjeta.

Para macOS, el diálogo ofrece dos descargas. **Descargar el instalador de macOS (.pkg)** instala los archivos del agente, pero no inscribe el Mac. **ZIP de inscripción de macOS** requiere una sesión personal y un segundo factor verificado en los últimos cinco minutos. Cuando hay una versión verificada para esta edición, el ZIP contiene el instalador (`.pkg`) y el archivo `milvago-provision.json` de la organización actual. Mantenga el ZIP y el JSON privados. Si la consola indica que no hay una versión verificada, contacte con el administrador del servidor. La instalación e inscripción nativas en macOS aún no están cualificadas para producción: úselas solo para evaluación.

El MSI incluido en cada ZIP de Windows es idéntico para todas las organizaciones; el JSON es específico de esta organización. Proteja el ZIP y el JSON. Rotar la clave invalida los archivos de aprovisionamiento Windows y RPM Linux anteriores, sin afectar a los equipos inscritos.

![Milvago - Descargar el agente](/img/docs/es/fleet-postes-03.png)

## La ficha de un dispositivo

Abrir un dispositivo en la lista muestra su ficha. La línea de información bajo el título resume el contenido: « Identidad revocable del dispositivo, excepciones y observaciones locales. »

Las acciones de la ficha dependen del estado: « Aprobar » sobre un dispositivo en espera, « Revocar » sobre todo dispositivo no revocado, « Eliminar » en todos los casos para quien tenga el derecho. Pestañas se añaden cuando sus condiciones están reunidas:

- **Detalles** — siempre presente;
- **Política del dispositivo** — derecho `policy.manage`, en las dos ediciones;
- **Herramientas locales** — Enterprise, con un acceso de analista.

![Milvago - La ficha de un dispositivo](/img/docs/en/fleet-postes-04.png)

### Detalles

| Campo | Contenido |
| --- | --- |
| **Identificador** | identificador único del dispositivo, en fuente de ancho fijo |
| **Plataforma** | sistema señalado por el agente |
| **Agente** | versión del agente instalada |
| **Actualización** | badge « Por actualizar », « En espera », « Aplicado » o « No disponible », con la fecha del último señalamiento cuando existe |
| **Usuario conectado** | cuenta OS en el momento del señalamiento, o « No señalado » |
| **Dominio declarado** | dominio de máquina declarado en la inscripción y su tipo (Active Directory, Entra ID, realm Linux), o ausente si el dispositivo no declaró ninguno — caso de los agentes anteriores a la versión 0.5.45 |
| **Grupo** | etiqueta de asignación, detallada abajo |
| **Recolectores nativos** | Enterprise únicamente: estado de cada recolector, versión, último éxito, árboles de almacenamiento omitidos y cambios de la configuración gestionada; véase [Recolectores nativos](#native-collectors) |
| **Extensiones del navegador** | presencia viva de la extensión por navegador, detallada abajo |
| **Estado** | Pendiente / Activo / Revocado |
| **Última conexión** | marca de tiempo |

#### El grupo de un dispositivo

La línea Grupo se lee en dos tiempos. Cerrada, muestra la asignación actual — la etiqueta del grupo, pulsable hacia su ficha, o « Ningún grupo » — seguida del enlace « Abrir el grupo ». Un clic en la etiqueta transforma la línea en lista de selección: una etiqueta por grupo de la organización, más « Ningún grupo » para desvincular el dispositivo. Pulsar el grupo ya portado cierra la línea sin registrar nada.

#### Recolectores nativos {/* #native-collectors */}

:::enterprise

Cada aplicación nativa tiene su propio estado. Que una aplicación esté instalada no significa que se recopile.

| Estado | Qué hacer |
| --- | --- |
| « Reinicie Claude Code o Codex para aplicar la nueva configuración » | Cierre la aplicación y vuelva a abrirla |
| « A la espera de la telemetría de la herramienta » | Envíe una nueva solicitud en la aplicación y espere la siguiente sincronización |
| « Texto recolectado » | Nada: llegan los metadatos y el texto |
| « Solo metadatos, sin texto recolectado » | Es lo esperado con la conservación de texto desactivada; si no, revise la [política de recopilación](../administration/shadow-ai.md) |
| « Captura de conversaciones suspendida: esta versión de la aplicación no se ha validado… » | Actualice el agente y el catálogo de detección cuando se admita esa versión |
| « Captura de conversaciones no disponible: no se puede acceder al almacenamiento local de conversaciones. » | Compruebe que la aplicación esté instalada normalmente y que el usuario la haya abierto al menos una vez |
| « No se pudieron recopilar algunas conversaciones: su formato o tamaño no es compatible… » | Compruebe el número de árboles de almacenamiento omitidos y actualice el agente |
| « Captura de conversaciones desactivada por la política o no disponible porque su autorización falta o no es válida. » | Revise la recopilación y **Aplicaciones instaladas** en la política efectiva |
| « La telemetría de Codex está reemplazada por la configuración del usuario… » | Elimine la sección `[otel]` del archivo `~/.codex/config.toml` del usuario y reinicie Codex |

:::

#### Las extensiones de navegador

Un navegador se presenta **activo** solo si su extensión ha hablado con el agente recientemente; todo contacto más antiguo se fecha (« Sin señal desde » con la fecha) en lugar de presentarse como presente. La regla separa dos situaciones que la columna Usuario no puede distinguir: una extensión desactivada por el usuario, y un dispositivo que sencillamente no usa herramientas de IA. A falta de todo señalamiento, la línea lee « Ninguna extensión señalada ».

**Si falta su navegador**, abra el perfil que usa para trabajar. En la lista de extensiones del navegador, compruebe que Milvago esté instalado y habilitado. Si falta la extensión o el navegador muestra un error, indique al administrador el nombre del navegador, la versión y la hora de la comprobación. No adjunte paquetes de instalación, claves ni contenido de conversaciones.

**Para administradores**, tras la siguiente sincronización, compare la **Última conexión** del dispositivo con el último contacto de la extensión. Si solo falta actividad en un navegador, revise su perfil administrado y la edición de la extensión. Si el dispositivo ha dejado de comunicarse, compruebe su aprobación y, si corresponde, la [conexión híbrida](../avance/connexion-hybride.md). Un contacto reciente por sí solo no confirma qué política aplicó el navegador.

### Política del dispositivo

**Shadow AI** conserva la recolección y el acceso a servicios, con herencia por sección. Abra **Data Loss Prevention** desde esta política para editar la excepción DLP del dispositivo. DLP hereda la política completa de la organización o del grupo aplicable; adoptar una excepción local reemplaza esa política DLP heredada. Consulte [Data Loss Prevention](../administration/data-loss-prevention.md).

En Enterprise, **Sitios web**, **Aplicaciones instaladas**, **Extensiones del navegador** y **Controles de modelos** son secciones independientes. Seleccione la sección y su casilla de herencia. Cambiar de sección conserva el borrador; guardar o descartar afecta a todos sus cambios de política. En pantallas pequeñas, use el selector de sección.

El encabezado de sección muestra el alcance (« Excepción del dispositivo ») y la revisión actual. Cada guardado produce una nueva revisión, distribuida a los dispositivos en su próxima sincronización; la aplicación efectiva se observa en Monitoring.

Abra **Data Loss Prevention** para definir reglas de protección para este dispositivo. Enterprise incluye detectores predefinidos; Community permite detectores personalizados y diccionarios.

![Milvago - Política del dispositivo](/img/docs/en/fleet-postes-06.png)

### Herramientas locales

:::enterprise

Esta pestaña solo existe en Enterprise, para un acceso de analista. Lista las aplicaciones locales observadas en este dispositivo por el módulo de inventario: herramienta, tipo de observación (proceso, ejecutable, instalación, extensión, puerto), primera y última observación.

Dos reglas de lectura, asumidas por la pantalla misma:

- las observaciones « no prueban la utilización de una herramienta »;
- « una presencia local detectada es distinta de un evento de navegador o de un prompt emitido » — una aplicación instalada no es un uso.

A falta de observación, la pantalla lo enuncia: « Ninguna herramienta local señalada », y las observaciones del módulo de inventario aparecerán aquí.

:::

## Retirar definitivamente un dispositivo Linux

Al desinstalar el RPM, el dispositivo sigue registrado en el servidor. Antes de retirarlo definitivamente, compruebe su identidad y su organización.

1. Con el permiso `devices.revoke`, seleccione **Revocar** y confirme. Compruebe que el estado sea **Revocado**. Esta identidad no se podrá volver a aprobar.
2. Desinstale el agente si sigue instalado. Si el dispositivo está sin conexión, revóquelo ahora en el servidor y complete la desinstalación cuando vuelva a estar disponible.
3. Con el permiso `audit.read`, compruebe en el [registro de auditoría](../administration/audit.md) que la entrada `device.revoked` corresponda al dispositivo y al administrador que realizó la operación.

Cuando el dispositivo vuelve a estar en línea, aún puede establecer una conexión TLS. Si el agente sigue en ejecución, el servidor rechaza sus solicitudes de políticas con el código HTTP 401. Compruebe el estado del dispositivo y el registro de auditoría antes de investigar un problema de red. La revocación no desinstala el agente ni borra los datos locales.

La revocación conserva el historial del dispositivo. Puede mantener la clave de despliegue de la organización. Una actualización habitual del RPM en el mismo dispositivo no requiere revocación.

## Aprobar, revocar, eliminar

Tres acciones diferentes, que no hay que confundir:

- **Aprobar**: dar acceso. Reservada al dispositivo en espera; el dispositivo pasa al estado activo y empieza a transmitir.
- **Revocar**: cortar el acceso conservando el historial. La confirmación lo enuncia: el dispositivo « perderá el acceso al envío de eventos y a las nuevas políticas. La revocación es definitiva: para inscribir de nuevo este dispositivo, elimínelo y vuelva a instalar en él el paquete de la organización. »
- **Eliminar**: ir más lejos que la revocación, definitivamente. La confirmación lleva el texto completo: « La eliminación retira la identidad del dispositivo: pierde de inmediato el derecho a informar, exactamente como si fuera revocado, y su agente descarta su cola local. Es permanente y va más lejos que la revocación: el dispositivo desaparece de la consola junto con sus eventos, su excepción de política y sus observaciones locales. La revocación detiene los informes pero conserva el historial. » Eliminar un dispositivo exige un segundo factor verificado hace un momento y nunca está disponible para una clave API, porque la eliminación borra todo su historial — eventos y el texto de las solicitudes y respuestas conservado incluido. Mientras el dispositivo aún tenga texto conservado, eliminarlo también exige el derecho a purgar contenidos (`content.purge`, reservado al propietario por defecto); si no, el servidor rechaza con « Este dispositivo todavía tiene texto de prompt conservado: eliminarlo exige el derecho a purgar contenidos. »

![Milvago - Aprobar, revocar, eliminar](/img/docs/en/fleet-postes-08.png)

La eliminación funciona también en masa: marcar varios dispositivos en la lista muestra el botón « Eliminar (N) », y la confirmación lista los nombres (diez mostrados, luego « y N otras »). Cada dispositivo se elimina por una consulta propia: un fallo se señala dispositivo por dispositivo (« No se pudo eliminar: … ») en lugar de interrumpir toda la selección, y los éxitos se cuentan aparte.
