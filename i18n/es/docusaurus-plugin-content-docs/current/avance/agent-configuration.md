---
sidebar_position: 2
title: Configuración del agente
---

# Configuración del agente (Windows / Linux)

Esta página se aplica a las instalaciones Windows y Linux. Para conocer la disponibilidad en macOS y Safari, consulte [Instalación de los componentes](../installation/composants.md#macos).

El agente se configura por un archivo **TOML**, `milvago.toml`, escrito por el instalador y editado por el administrador. Se **regula en unos segundos, sin reiniciar el servicio**: el archivo se relee como máximo una vez cada 5 segundos.

![Milvago - Configuración del agente (Windows / Linux)](/img/docs/es/fleet-postes-03.png)

## Modificar la configuración

1. Abra con una cuenta administradora la ruta de su edición y sistema operativo indicada en la tabla siguiente.
2. Modifique el archivo `milvago.toml` en esa ruta, sin cambiar sus permisos de acceso.
3. Guarde el archivo; no reinicie el servicio.
4. Espere como máximo cinco segundos y consulte `agent.log` en el directorio vecino `logs` para confirmar la aplicación o leer el error.

Utilice un archivo de configuración regular UTF-8 de **64 KiB** como máximo. Los enlaces simbólicos se rechazan. Un archivo ilegible o no válido aplica los valores predeterminados documentados y registra el motivo en el diario.

## Dónde se encuentra el archivo

En Windows, el archivo reside en el directorio `config`, **junto al almacén cifrado, nunca dentro**. En Linux, ahora reside directamente bajo `/etc`, separado del almacén cifrado y de los registros, que permanecen bajo `/var/lib`:

| | Windows | Linux (instalación empaquetada) |
| --- | --- | --- |
| Community | `%ProgramData%\Milvago\Browser\config\milvago.toml` | `/etc/milvago-browser/milvago.toml` |
| Enterprise | `%ProgramData%\Milvago\Commercial\config\milvago.toml` | `/etc/milvago-commercial/milvago.toml` |

Las reglas de acceso forman parte del mecanismo. En Windows, el directorio `config` pertenece a los **Administradores y SYSTEM**, y la cuenta de servicio solo tiene la **lectura** — sus carpetas ProgramData nombran ahora el SID propio del servicio (`NT SERVICE\Milvago Agent Logger Community` / `NT SERVICE\Milvago Agent Logger`), en lugar de la cuenta NetworkService en su conjunto, compartida con otros servicios. En Linux, el archivo pertenece a **root** (modo `0640`, grupo `milvago-agent` en lectura). El agente puede escribir su propio estado cifrado; no debe poder elegir las autoridades de certificación en las que confía, ni abrir su escucha a la red. Es el archivo el que asume esta frontera.

Una reinstalación con `install-browser.sh`, o una actualización del paquete RPM, traslada una vez el archivo existente desde la ubicación anterior (`/var/lib/milvago-browser/config/milvago.toml` o `/var/lib/milvago-commercial/config/milvago.toml`) a la nueva — solo si se trata de un archivo regular, nunca a través de un enlace simbólico. Una vez realizado ese traslado, la ubicación anterior deja de leerse.

## El archivo tal como lo crea el instalador

```toml
# Milvago agent configuration. Edited by administrators; the service can only read it.
# Applies within a few seconds, no restart needed.

[queue]
# Main offline event queue only, not total agent memory or disk usage.
# max_events: 1..100000; max_size_mb: 1..128 MiB.
max_events = 10000
max_size_mb = 8

[logging]
# off | error | warn | info | debug. The log is agent.log in the logs directory
# beside this one. It never contains prompt text, response text, file names,
# tokens, credentials or policy content.
level = "info"
# max_file_mb: 1..100 MiB; retained_files: 0..20 archives plus the current file.
max_file_mb = 10
retained_files = 5

[tls]
# HTTPS verification is always on. This only adds one certificate authority to
# the agent's own HTTP client: the server name and the certificate validity are
# still checked, and neither the Windows certificate store nor the browser is
# affected. A declared authority that cannot be read is an error that blocks the
# call; it never falls back to an unverified connection.
allow_private_ca = false
ca_file = ""
# Also trust the root store of the operating system (for instance a TLS-inspection
# authority your organization deploys by policy). Off unless you decide it.
system_store = false

[network]
# One explicit HTTP(S) proxy, "http://host:port", without credentials. Empty means
# direct connections; environment proxy variables are never used.
proxy = ""
bind_address = "127.0.0.1"
allowed_peers = []
```

El archivo generado por el instalador proviene del propio agente: lo que el operador encuentra en el disco y lo que el agente aplica son la misma cosa, no dos textos mantenidos a mano.

## `[queue]` — cola de eventos sin conexión

| Parámetro | Predeterminado | Límite | Lo que hace |
| --- | --- | --- | --- |
| `max_events` | `10000` | 1 a 100000 | número máximo de eventos en la cola principal sin conexión |
| `max_size_mb` | `8` | 1 a 128 MiB | tamaño serializado máximo de esa cola |

Esta cola principal reúne eventos heredados y de Shadow AI. No limita toda la memoria ni todo el almacenamiento del agente, y es distinta de la caché de respaldo SYSTEM del navegador, que conserva sus propios límites de 1000 eventos o lotes de estado y 8 MiB.

Cuando se alcanza uno de los límites, el agente rechaza el evento nuevo y no lo confirma. Reducir un límite no elimina los eventos ya en cola: la entrega continúa hasta que la cola vuelva a estar por debajo del nuevo límite.

Si un equipo está sin conexión cuando desactiva y vuelve a activar la conservación, el nuevo permiso se aplica a los eventos nuevos. La próxima vez que actualice la política, el agente eliminará de la cola el texto de las solicitudes y respuestas y los nombres de archivo registrados con la revisión anterior. Los metadatos de los eventos se podrán enviar si la recopilación está activada.

Los eventos de navegación y las entradas del registro DLP tienen permisos de envío independientes. Si pausa uno, sus entradas quedan en cola y el otro puede seguir enviando datos. El envío se reanuda cuando el agente verifica una política que lo permite. Al pausar la recopilación del navegador, también quedan en espera los datos que llegan después del evento, como el modelo usado o el identificador de la conversación.

Para aumentar la cola a 20000 eventos y 16 MiB, y conservar registros de 20 MiB con 10 archivos, fusione estos valores en las secciones existentes; no duplique ni `[queue]` ni `[logging]`:

```toml
[queue]
max_events = 20000
max_size_mb = 16

[logging]
# Conserve su nivel actual si es distinto.
level = "info"
max_file_mb = 20
retained_files = 10
```

Una instalación actualizada conserva su archivo existente. Después de actualizar, añada manualmente la sección `[queue]` al archivo `milvago.toml` si no está presente; una sección `[queue]` ausente o uno de sus campos ausente usa su valor predeterminado. Los cambios se aplican sin reiniciar, cuando el archivo se relee como máximo cada 5 segundos.

## `[logging]` — verbosidad y retención

| Parámetro | Por defecto | Cota | Lo que hace |
| --- | --- | --- | --- |
| `level` | `"info"` | `off`, `error`, `warn`, `info`, `debug` | verbosidad del registro `agent.log` en el directorio `logs` vecino. El registro **nunca contiene** texto de prompt, de respuesta, nombre de archivo, token, identificador ni contenido de política |
| `max_file_mb` | `10` | 1 a 100 MiB | tamaño máximo de un archivo de registro antes de rotación |
| `retained_files` | `5` | 0 a 20 archivos | número de archivos archivados conservados, además del archivo actual `agent.log` |

Los valores imposibles (nivel desconocido, tamaño fuera de cotas, retención > 20) no se corrigen ni se ignoran: el archivo entero vuelve a los defectos documentados, con la razón escrita en el registro.

## `[tls]` — autoridad de certificación privada

| Parámetro | Por defecto | Lo que hace |
| --- | --- | --- |
| `allow_private_ca` | `false` | añade **una** autoridad de certificación privada al cliente HTTP del agente, para un servidor Milvago servido tras una PKI interna |
| `ca_file` | `""` | ruta del archivo PEM **relativa al directorio que contiene `milvago.toml`** (por ejemplo `"certs/ca.pem"`), requerida si `allow_private_ca = true` |
| `system_store` | `false` | confía también en las autoridades del almacén de certificados raíz del sistema operativo, además de las autoridades públicas |

**`allow_private_ca` nunca desactiva la verificación.** El nombre de servidor y la validez del certificado siguen verificados, el almacén de certificados Windows no se toca, la confianza del navegador tampoco. Una autoridad declarada pero ilegible es un **error que bloquea la llamada** — nunca un repliegue silencioso hacia una conexión no verificada. Un archivo presente en el disco pero no solicitado (`allow_private_ca = false`) se ignora.

`system_store` amplía la confianza de otra manera: activado, el agente confía también en cada autoridad que los administradores de la máquina instalaron en el almacén del sistema —por ejemplo una autoridad de inspección TLS desplegada por directiva de grupo— además de las autoridades públicas. Permanece **desactivado por defecto**: ampliar la confianza a lo que un administrador de la máquina haya instalado solo le corresponde decidir a él. La verificación en sí nunca se desactiva, sea cual sea este ajuste.

El agente carga la autoridad declarada al leer la configuración. Sustituir el archivo PEM surte efecto para los nuevos clientes en la siguiente actualización, en un plazo de cinco segundos. Las conexiones TLS ya abiertas conservan su configuración de confianza.

Un proxy que termina la conexión TLS puede leer las credenciales del dispositivo y los eventos recopilados, incluidos los prompts y las respuestas que se conservan. Si estos datos deben permanecer ocultos para el proxy, excluya de la inspección HTTPS el nombre de host del servidor que utiliza el agente y compruebe la ruta con el equipo de redes. Añadir una autoridad de certificación no activa el TLS mutuo ni el intercambio de claves poscuántico.

**Los paquetes con perfil híbrido estricto siguen en fase de validación.** En estos paquetes, `system_store` y `allow_private_ca` no cambian la raíz de confianza del canal del agente. Excluya de la inspección TLS las dos direcciones HTTPS, la de registro y la de funcionamiento habitual. Si necesita un proxy, compruebe que permite CONNECT a ambos destinos. Consulte [Verificar la conexión híbrida del agente](connexion-hybride.md).

Si el dispositivo rechaza el certificado raíz del canal híbrido, compruebe primero el reloj del dispositivo. Pida al administrador que preparó el paquete que verifique que el certificado raíz esté vigente, que esté autofirmado con ML-DSA-87 y que tenga permiso para firmar certificados (`keyCertSign`). Si la raíz ha cambiado, obtenga un paquete firmado para la nueva autoridad antes de volver a intentarlo. Conserve la clave del dispositivo y su estado cifrado.

Si muchos equipos solicitan una política firmada al mismo tiempo, el servidor puede responder con `503 policy_pending`. El agente híbrido vuelve a intentarlo automáticamente hasta cinco veces dentro del plazo inicial. Si el problema persiste, revisa la cola de firma y escalona las nuevas instalaciones. Un fallo temporal no amplía la vigencia de la política en caché. Si el servidor deniega la autorización, el agente invalida esa caché.

Antes de reinstalar un equipo que ya se autentica con un certificado, compruebe que tanto el servidor como el agente admiten **Ed25519 y ML-DSA-87** para las confirmaciones de reinstalación. El agente híbrido conserva su identidad si la confirmación falta, no es válida o corresponde a otra solicitud. Conserve el estado cifrado y la clave del equipo. Compruebe que el instalador pertenece a la misma organización y que su clave de despliegue sigue activa.

La clave de despliegue de la organización es independiente de la clave del dispositivo. En Windows, conserve el estado protegido del agente en el dispositivo original. En Linux, todos los servicios que usan TLS mutuo deben tener acceso mediante systemd al mismo secreto aleatorio de 32 bytes exclusivo de ese dispositivo. Compruebe el nombre de la credencial (`milvago-community-device-key` o `milvago-commercial-device-key` para Enterprise) y el modo `0400` del archivo. Nunca copie este secreto en otro dispositivo.

Tras instalar desde el archivo en Linux, compruebe `milvago-browser.service` en Community o `milvago-commercial.service` en Enterprise. El administrador debe proporcionar el secreto cifrado por separado. Verifique su nombre en la unidad del agente y que la cuenta de servicio tenga acceso a él. El inicio del servicio no basta para confirmar que el TLS mutuo funciona. Compruebe que el dispositivo se haya conectado al servidor con su certificado.

En una instalación de Linux mediante **RPM**, compruebe `milvago-community.service` en Community o `milvago-commercial.service` en Enterprise. Ejecute `systemctl is-active` seguido del nombre de la unidad después de la actualización y de nuevo tras el reinicio. Revise en la consola el último contacto del dispositivo y la revisión de la política.

Si está instalado el filtro de modelos de Enterprise en Rocky Linux 9, compruebe también `milvago-model-filter.service`. Aunque el servicio esté activo, use `ss -xl` para confirmar que `filter-commercial.sock` y `filter-review.sock` están en escucha en `/run/milvago-filter/`. Si falta alguno, consulte el registro del servicio y las denegaciones de SELinux. Mantenga SELinux en modo estricto. Compruebe la aplicación de la política en el navegador con un caso de prueba autorizado antes de dar por protegido el dispositivo.

Si el TLS mutuo deja de funcionar tras un reinicio, compruebe que cada servicio siga cargando el secreto original del dispositivo mediante `LoadCredentialEncrypted=` y que la cuenta del servicio sea la propietaria del archivo recibido. Un secreto nuevo no puede descifrar la clave privada existente. Si se pierde el secreto original, conserve el estado cifrado y siga el [procedimiento para sustituir el certificado](../administration/deploiement.md). Ejecute los dos comandos de recuperación con la misma cuenta de servicio y acceso al mismo secreto de reemplazo.

En Enterprise, si el agente indica `native proof exceeds transport budget`, reduzca el tamaño de la política aplicada al dispositivo y publique una nueva revisión. El límite de 512 KiB incluye la política codificada, su perfil firmado y el espacio reservado para la prueba del catálogo. El agente rechaza la nueva revisión. La política anterior conserva su período de validez original.

## `[network]` — proxy saliente y escucha local

| Parámetro | Predeterminado | Lo que hace |
| --- | --- | --- |
| `proxy` | `""` | una única dirección de proxy HTTP(S) explícita, escrita `http://host:puerto` (o `https://`), sin credenciales, ruta ni consulta |
| `bind_address` | `"127.0.0.1"` | la interfaz en la que los propios oyentes del agente aceptan conexiones: el servidor de extensión local (que sirve los paquetes firmados de la extensión de navegador a los navegadores de esta máquina) y, en Enterprise, el receptor de telemetría nativa (OTLP) del colector |
| `allowed_peers` | `[]` | rangos CIDR (IPv4 o IPv6, 50 como máximo) de los pares remotos aceptados cuando `bind_address = "0.0.0.0"` |

Vacío, el agente se conecta directamente: las variables de entorno de proxy (`HTTPS_PROXY` y las demás) **nunca** se usan —la cuenta de servicio de Windows no las recibe de todos modos—. Un valor de `proxy` inválido (un esquema distinto de `http`/`https`, credenciales en la URL, host ausente, ruta o consulta tras el puerto) **bloquea las llamadas de red** en lugar de pasar a una conexión directa; el motivo se escribe en `agent.log`. Como el resto del archivo, este ajuste se aplica en unos segundos, sin reinicio.

Solo se aceptan dos valores de `bind_address`: `127.0.0.1` (solo esta máquina, recomendado) o `0.0.0.0` (todas las interfaces). Cualquier otro valor, o una lista `allowed_peers` inválida, mantiene los oyentes locales y el motivo se escribe en `agent.log`. Cambiar `bind_address` exige reiniciar el servicio del agente.

El bucle local siempre se acepta; con una lista `allowed_peers` vacía, no se acepta ningún par remoto aunque se abra `0.0.0.0`, y `"0.0.0.0/0"` acepta cualquier máquina IPv4 que pueda alcanzar esta.

:::warning

Abrir la escucha expone estos puertos a la red: el administrador debe abrir una regla de cortafuegos (Windows Defender Firewall / nftables), y rara vez es necesario —por ejemplo para contenedores o WSL en la misma máquina, con `["172.16.0.0/12"]`.

:::

Límite importante: el receptor OTLP atribuye cada lote de telemetría a la cuenta del sistema operativo propietaria de la conexión local; un emisor remoto no tiene proceso local, así que se rechaza igualmente aunque su dirección esté permitida. Abrir la escucha, por tanto, solo cambia quién puede alcanzar el servidor de extensión.

El filtro de modelos (Enterprise) nunca sigue este ajuste: su confinamiento exige que permanezca local.

## Lo que el archivo rechaza, y por qué

Cada regla de validación cierra una vía de desvío:

- **Solo ruta relativa**: una ruta absoluta, un `..`, un enlace simbólico o una unión permitirían a quien escribe el valor hacer leer al agente un archivo que no se supone que lea. El archivo es además **regular** (no un enlace), limitado a 256 KiB (una autoridad son unos bloques PEM), y la ruta resuelta debe permanecer **dentro del directorio que contiene `milvago.toml`** — una unión colocada más arriba en el árbol se rechaza.
- **Campos desconocidos rechazados** (`deny_unknown_fields`): una errata en un nombre de parámetro no se convierte en un valor ignorado.
- **Solo lectura, nunca escritura**: un archivo ausente o dañado resuelve hacia los defectos documentados, nunca hacia un intento de escritura que la cuenta de servicio no tiene derecho a hacer. Una configuración rota puede por lo tanto **reducir la verbosidad, jamás relajar TLS**.
- **El TLS de una instalación antigua no se reinterpreta**: la verbosidad de una instalación anterior (`state\milvago.conf`, clave `log_level`) sobrevive a la actualización, pero este archivo nunca llevó una sección TLS y nunca puede convertirse en un ajuste de confianza.

## Auto-actualización bajo una herramienta de despliegue (Windows)

Cuando una herramienta de despliegue (Intune, SCCM/ConfigMgr, instalación de software por GPO) ya posee las versiones del agente, la auto-actualización del propio agente se desactiva para no entrar en conflicto con ella —de lo contrario, esa herramienta reinstalaría el paquete antiguo después de cada actualización automática—. Cualquiera de los dos valores de registro siguientes basta para desactivarla; ambos están bajo `HKLM`, modificables solo por un administrador:

| Ubicación | Valor | Origen |
| --- | --- | --- |
| `HKLM\SOFTWARE\Policies\Milvago` | `DisableSelfUpdate` (DWORD) = `1` | directiva GPO / Intune |
| `HKLM\SOFTWARE\Milvago\community` (Community) o `HKLM\SOFTWARE\Milvago\commercial` (Enterprise) | `SelfUpdate` (DWORD) = `0` | instalador |

El aplicador de actualizaciones privilegiado tampoco actúa mientras uno de los dos valores esté activo. El agente escribe una sola línea en `agent.log` en el momento en que la auto-actualización se desactiva.

Este aplicador es el servicio de Windows **Milvago Update Applier** (**Milvago Update Applier Community** en Community). Se inicia con el equipo y permanece activo en todo momento, incluso sin actualización en curso: así reserva, desde el arranque, los canales locales por los que el agente y el navegador lo contactan. No lo deshabilite; no hace nada mientras el agente no le pida aplicar una versión firmada.

Es entonces la herramienta de despliegue la que posee las versiones: detecte el producto por su **UpgradeCode** o por el archivo `installation.json`, nunca por el **ProductCode**, que cambia en cada nueva versión.

## Auto-actualización (Linux, instalación por archivo)

En las instalaciones desde un archivo, `install-browser.sh` crea un servicio de actualización con privilegios. Cuando el agente solicita una actualización, systemd inicia `milvago-browser-updater.service` en Community o `milvago-commercial-updater.service` en Enterprise. El gestor de paquetes se encarga de las actualizaciones de los **RPM**.

El instalador guarda la dirección del servidor y la clave pública de actualización en `release.json` y la clave pública de políticas de la organización en `organization.pub`. Ambos archivos pertenecen a root y se encuentran en `/etc/milvago-browser` o `/etc/milvago-commercial`. El agente sin privilegios no puede modificarlos. Para usar mTLS, compruebe que el agente y el servicio de actualización cargan el mismo secreto cifrado del dispositivo mediante `LoadCredentialEncrypted=`.

En modo híbrido estricto, antes de sustituir el ejecutable de Linux, el servicio comprueba su función, edición, versión, las identidades de las extensiones y las claves de confianza integradas. Si falla la comprobación, conserve la versión actual y verifique que el archivo corresponde a este despliegue. Si en una instalación anterior faltan unidades o archivos de confianza, use el instalador de confianza actual de la organización y conserve el estado y el secreto del dispositivo. Nunca reconstruya esos archivos a partir de datos que el agente pueda modificar.

Si se interrumpe la descarga, el agente sigue funcionando con su versión actual. El evento de auditoría `update.download` indica que el servidor autorizó la descarga. Para confirmar la instalación, compruebe la versión que comunica el dispositivo después de reiniciar el servicio. El servicio de actualización permite como máximo un intento por hora. Restablezca la conexión y mantenga el dispositivo registrado. Si después del próximo intento sigue indicando la versión anterior, consulte el registro con `journalctl -u` seguido del nombre de la unidad indicado arriba.

Si systemd rechaza el reinicio durante la actualización del binario, el actualizador de Linux intenta restaurar el ejecutable anterior. Después se aplica la política de reinicio del servicio. Compruebe el estado del servicio, los registros y la versión indicada antes de volver a intentarlo. Si el agente se detiene después de que systemd acepte el reinicio, no se garantiza la reversión automática. Conserve la inscripción y contacte con su administrador si el servicio sigue sin estar disponible.

Al desinstalar un RPM que incluye el nuevo script de limpieza, revise los manifiestos de los navegadores. El script elimina los manifiestos sin cambios que pertenecen al paquete. Conserva los archivos modificados, los enlaces y los manifiestos de otra instalación. Antes de eliminar un archivo restante, compruebe qué instalación lo utiliza.

## Deriva de las directivas del navegador (Windows)

Cada 60 segundos, el agente comprueba que las directivas de máquina sigan forzando la instalación de su extensión:

| Familia | Registro |
| --- | --- |
| Chromium (Chrome, Edge, Brave, Chromium, Vivaldi, Arc) | `HKLM\SOFTWARE\Policies\<proveedor>\ExtensionInstallForcelist` |
| Firefox | `HKLM\SOFTWARE\Policies\Mozilla\Firefox`, valor `ExtensionSettings` |

Si una directiva de grupo de la organización que gestiona estas listas las reemplaza, las entradas escritas en la instalación desaparecen y los navegadores desinstalan la extensión. El agente escribe un único error nombrando los navegadores afectados en cada cambio de ese conjunto, nunca en cada comprobación; nunca reescribe la directiva por sí mismo.

**Corrección**: añada las entradas de Milvago a la propia directiva de grupo de la organización que gestiona estas listas. El identificador de extensión y la URL de actualización que escribió el instalador se leen en esas mismas claves de registro en una máquina ya instalada.

## Imágenes clonadas (VDI, sysprep, clon de máquina virtual) — Windows y Linux

El agente vincula su identidad a la máquina: en Windows, el `MachineGuid` y el SID de la cuenta de máquina; en Linux, `/etc/machine-id`.

Cuando una copia de un disco ya instalado arranca en otra máquina, esa copia archiva la identidad que portaba y se reregistra como un nuevo equipo, con su propio nombre de máquina, usando la clave de despliegue de la organización conservada en su estado cifrado (sujeta a la regla habitual de aprobación de inscripción). La máquina original conserva su identidad.

Si no hay ninguna clave de despliegue utilizable disponible —por ejemplo, un equipo inscrito antes de esta versión y nunca reparado con el paquete de la organización, o una clave sustituida desde entonces (rotación)— la copia **abandona su identidad** y permanece sin inscribir hasta que se reinstale el paquete de la organización en ella: dos máquinas nunca comparten una identidad.

Qué herramientas de clonado modifican realmente estos identificadores sigue en fase de medición; la vía admitida es sellar la imagen como lo documenta la plataforma: `sysprep /generalize` en Windows, vaciando `/etc/machine-id` en Linux.

## En resumen

| | Windows | Linux |
| --- | --- | --- |
| Servicio | nombre visible `Milvago Agent Logger Community` / `Milvago Agent Logger Enterprise`; nombre de servicio sin cambios, `Milvago Agent Logger Community` / `Milvago Agent Logger`, cuenta NetworkService, SID propio del servicio en las carpetas ProgramData | `systemd` del sistema, usuario `milvago-agent` |
| Estado cifrado | `config` y `logs` son **hermanos** del directorio `state` | `logs` permanece **hijo** del directorio de estado (`/var/lib`); `config` queda ahora separado, bajo `/etc` |
| Archivo | `config\milvago.toml`, Administradores + SYSTEM en escritura, servicio en lectura | `milvago.toml`, root en escritura, grupo `milvago-agent` en lectura (modo `0640`) |

Un `sync` puntual en línea de comandos honra `[tls]` exactamente como el servicio: la misma configuración se aplica a cada camino que habla con el servidor.

:::enterprise

[Bloqueo de extensiones del navegador (Enterprise)](../administration/extensions-navigateur.md).

:::
