---
sidebar_position: 16
title: Configurar el descubrimiento local
---

# Configurar el descubrimiento local

Esta guía se dirige al administrador que prepara un equipo para el descubrimiento. Active primero las fuentes correspondientes en **Supervisión > Inventario de IA** y compruebe después los accesos indicados. Activar una fuente en la consola no le concede permisos adicionales en el equipo.

Una VM debe ser visible para la cuenta del servicio y estar en ejecución antes de intentar el acceso invitado. Milvago no inicia una VM detenida. Las herramientas invitadas son opcionales: use un acceso autorizado existente para examinar las aplicaciones de la VM. No incluya credenciales invitadas en las firmas de reconocimiento.

Para interpretar los resultados, vuelva a [Inventario de IA](../monitoring/ai-applications.md).

Los nombres e imágenes de contenedores siguen siendo indicios de presencia. Solo se muestra ejecución si el canal disponible permite una verificación suficiente. En Linux, un motor de contenedores de un usuario también necesita información de procesos coincidente del sistema. En Windows, las observaciones de la API de contenedores aportan actualmente indicios de presencia; no acreditan ejecución dentro de la VM Linux del motor.

Con Podman rootless, un contenedor puede aparecer en el inventario sin que se confirme su ejecución si el sistema no permite vincular el proceso a ese contenedor, por ejemplo cuando el seguimiento mediante grupos de control (cgroups) está desactivado. Consulte **Visibilidad** y compruebe la configuración del motor y los accesos de la cuenta del servicio antes de interpretar una ejecución no confirmada como ausencia de IA.

Para containerd sin privilegios en Linux, incluido un entorno aislado mediante RootlessKit, el recolector necesita acceso al socket API local e información de procesos verificable desde el sistema anfitrión. Una ubicación estándar es `/run/user/<uid>/containerd-rootless/containerd.sock`. El propietario del proceso y su grupo de control deben coincidir con la información del motor para confirmar la ejecución. Si un espacio de nombres, los permisos o un socket personalizado impide comprobarlo, consulte **Visibilidad**: el nombre o la imagen siguen siendo indicios de presencia. Esto no hace accesible un socket oculto dentro de una VM Desktop.

Para K3s en Linux, Milvago también comprueba el socket containerd local `/run/k3s/containerd/containerd.sock`. Active la fuente de contenedores para el equipo y consulte **Visibilidad**. Confirmar la ejecución requiere acceso a la API del motor e información de procesos coincidente en el sistema operativo. Si K3s se ejecuta dentro de una VM Desktop, este socket no es accesible automáticamente desde el anfitrión.

## Acceder a los contenedores

Docker Desktop y sus alternativas son visibles mediante las API compatibles accesibles a la cuenta del servicio. Un motor oculto dentro de su VM no se vuelve accesible automáticamente. Una VM sin interfaz expuesta puede producir una observación de proveedor mediante una fuente de red disponible; esto no identifica su aplicación invitada.

En Windows, los canales API locales compatibles son `\\.\pipe\docker_engine`, `\\.\pipe\dockerDesktopLinuxEngine` y `\\.\pipe\podman-machine-default`. El canal propio de Podman permite la detección cuando Docker ya utiliza su canal predeterminado. Los nombres de pipe Podman personalizados requieren configuración local por un administrador. Rancher Desktop requiere una API compatible con Docker o un socket containerd accesible al recopilador; un motor oculto dentro de su VM queda fuera de esta visibilidad. En Linux, los enlaces simbólicos al mismo socket se recopilan como un único entorno. Los sockets distintos y los canales Windows siguen separados aunque anuncien el mismo identificador de motor; un motor expuesto por canales distintos todavía puede aparecer varias veces.

Para una API local compatible con Docker en un canal personalizado, cree `config/discovery-runtime-channels.json` en el directorio privado del agente. Indique `version: 1`, el `device_id` registrado y una matriz `channels` de rutas absolutas de sockets Unix o pipes Windows locales, por ejemplo `\\.\pipe\podman-custom` (escape las barras invertidas en JSON). El archivo admite como máximo 16 KiB y 32 canales. En Linux, el archivo y todos sus directorios padre deben pertenecer a root y estar protegidos contra escritura de usuarios; use el modo `0600` para el archivo. En Windows, restrinja el acceso a administradores y al servicio del agente. Se rechazan URL de red, pipes remotos y comandos. La detección de contenedores también debe estar autorizada en Milvago. La fuente «Canales de motores configurados» indica si se aceptó la configuración local; la visibilidad de contenedores indica el acceso real a las API. Esta configuración no inicia motores ni VM. La detección automática de canales personalizados arbitrarios sigue sin estar disponible.

```json
{"version":1,"device_id":"<enrolled-device-id>","channels":["/run/custom/podman.sock"]}
```

Los nombres de contenedores, las referencias de imágenes y los puertos publicados son declaraciones de la API del motor. Ayudan a investigar, pero no certifican el software. Una interfaz reconocida en un puerto publicado del equipo no demuestra, por sí sola, una ejecución dentro del contenedor declarado.

## Configurar el acceso a máquinas virtuales

En Windows, los agentes con inventario de VM por usuario pueden complementar el inventario de la cuenta del servicio con los registros de VirtualBox y las VM de VMware Workstation en ejecución de una cuenta no administradora con sesión iniciada. Esto no concede acceso al interior de esas VM ni demuestra que ejecuten una aplicación de IA. Las cuentas sin sesión y las ubicaciones de configuración VirtualBox personalizadas pueden quedar fuera de esta visibilidad. Consulte **Visibilidad** antes de interpretar un resultado vacío.

Configure accesos invitados en `config/discovery-guests.json`, dentro del directorio privado de datos del agente y vinculado a su `device_id` inscrito. Autorice solo UUID de VM conocidos. Hyper-V también necesita una credencial protegida en `config/discovery-secrets/<nombre>.xml`, creada para la identidad del servicio agente. No incluya secretos en YAML ni en solicitudes API. Solo se consultan las VM observadas en ejecución. Tras un rechazo de autenticación confirmado, corrija la configuración o credencial local antes de reintentar. Los errores temporales, como un tiempo de espera agotado o herramientas que aún están arrancando, se reintentan en las siguientes recopilaciones autorizadas. QEMU Guest Agent utiliza un canal local del equipo sin credenciales del invitado: un canal no disponible vuelve a intentarse en las siguientes ejecuciones autorizadas y puede recuperarse cuando las herramientas estén listas.

Para VirtualBox en Windows, establezca `hypervisor` en `virtualbox`, `vm_id` en el UUID de la VM, `username` en la cuenta autorizada del invitado y `credential_file` en un nombre `<nombre>.password`. Guarde solo la contraseña de esa cuenta en el archivo protegido `config/discovery-secrets/<nombre>.password`, accesible únicamente a administradores y al servicio del agente. La VM debe ser visible para la cuenta del servicio, con Guest Additions activo y `/usr/bin/python3` instalado. Este canal no inicia una VM detenida. Un inventario parcial conserva las detecciones positivas y mantiene la visibilidad incompleta.

Si el agente instalado admite el descubrimiento HTTP dentro del invitado, active el reconocimiento HTTP y los dos permisos de acceso al invitado para comprobar también los servicios HTTP que escuchan en la dirección local IPv4 del invitado Linux VirtualBox autorizado. No hace falta redirigir puertos al anfitrión ni instalar Milvago dentro de la VM. El agente usa los puertos que realmente están en escucha, incluidos los modificados, y las rutas del catálogo de reconocimiento. Una interfaz reconocida aparece en esa VM; no demuestra la ejecución de su aplicación ni una conexión con un proveedor externo. Esta vía no cubre servicios que solo usan IPv6 o HTTPS, otros espacios de red del invitado ni invitados sin acceso autorizado y operativo mediante Guest Additions. Consulte **Visibilidad** si falta un resultado. Un servicio lento, una redirección o una respuesta demasiado grande deja la visibilidad incompleta; no significa que no haya servicios de IA.

En un anfitrión Linux, los agentes que admiten el descubrimiento HTTP dentro del invitado pueden realizar las mismas comprobaciones mediante un canal libvirt/QEMU Guest Agent ya configurado. Establezca `hypervisor` en `libvirt` y `vm_id` en el UUID de la VM en el archivo local de acceso al invitado. El invitado Linux necesita `/usr/bin/python3` y un canal QEMU Guest Agent disponible que permita el comando fijo de descubrimiento. Active el reconocimiento HTTP y ambos permisos de acceso al invitado. Se examinan los puertos que realmente están en escucha sin exponerlos al anfitrión. Esta operación no inicia una VM detenida ni instala Milvago dentro del invitado. Un canal rechazado o no disponible deja la visibilidad incompleta; revise las herramientas del invitado y los accesos del anfitrión con el administrador del equipo.

Para VMware Workstation en Windows, establezca `hypervisor` en `vmware`, `vmx_file` en la ruta local exacta del archivo `.vmx` ya presente en el inventario, `vm_id` en el identificador de ese registro y `credential_file` en un nombre `<nombre>.json`. El archivo protegido `config/discovery-secrets/<nombre>.json` contiene únicamente `username` y `password`. Restrinja su acceso a administradores y al servicio del agente. VMware Tools debe estar activo en el invitado Linux. El archivo de configuración y todos sus directorios superiores bajo la raíz del disco deben estar administrados, por ejemplo en un árbol protegido dentro de Program Files. Proteger solo el último directorio dentro de un perfil de usuario no basta. Se rechazan las configuraciones modificables por usuarios. Este canal lee metadatos de procesos sin ejecutar comandos en el invitado ni iniciar una VM detenida. Ambas activaciones de acceso siguen siendo necesarias. Un destino de proveedor por sí solo no identifica la aplicación invitada.

Después de cambiar una credencial, actualice la fecha de modificación del archivo o edite la configuración local de invitados para desbloquear un acceso fallido. Las herramientas de despliegue que conservan tanto el tamaño como la fecha de modificación no lo desbloquean automáticamente.

## Examinar distribuciones WSL

La existencia de una distribución WSL y la lectura de sus aplicaciones son resultados distintos. En una instalación Windows compatible con un recopilador de descubrimiento del sistema asociado, la lectura de procesos se dirige actualmente a WSL 2.6.3. La distribución debe estar en ejecución y su propietario Windows debe tener una sesión iniciada. Milvago no inicia una distribución detenida. Otra versión o una sesión no accesible puede limitar el resultado al inventario.

Active la fuente de máquinas virtuales y ambos permisos de acceso invitado antes de configurar una distribución autorizada. En el archivo local de accesos invitados, use `hypervisor: "wsl"` y un `vm_id` formado por el SID de la cuenta Windows y el UUID de la distribución, separados por `/`. Estos identificadores designan al propietario y a la distribución; sus nombres visibles no los sustituyen. No se proporciona una credencial Linux. La distribución necesita `/usr/bin/python3`, Python 3.9 o posterior con su módulo estándar `ctypes`. El recopilador ejecuta una lectura fija de metadatos de procesos, sin instalar un agente Milvago en la distribución.

Después de una recopilación autorizada, consulte **Visibilidad** antes de interpretar una lista de aplicaciones vacía. La falta de acceso, una versión no compatible o una lista de procesos incompleta no demuestra ausencia. Esta vía de descubrimiento no recopila prompts ni conversaciones.

## Asociar el recopilador del sistema Linux

El instalador Linux prepara la conexión de los navegadores de las cuentas locales, incluido Firefox, y conserva la configuración existente del administrador. Vuelva a abrir el navegador después de instalar. Si la extensión sigue indicando que el agente está desconectado, pida al administrador del equipo que compruebe el paquete instalado y el servicio del navegador antes de activar más fuentes de descubrimiento.

Los paquetes Linux que incluyen el recopilador del sistema lo separan del servicio del navegador sin privilegios. Una instalación nueva de la organización aprovisiona su identidad desde una configuración protegida del administrador. La captura de red y el acceso a procesos de otros usuarios siguen requiriendo los permisos de las fuentes correspondientes. Un recopilador ausente o rechazado mantiene una visibilidad incompleta.

Una instalación existente conserva su identidad registrada. Con `discovery.manage` y `devices.read`, abra el equipo Linux en **Entornos** y seleccione **Descargar asociación del recopilador Linux**. Entregue el archivo al administrador del equipo para importarlo localmente:

```sh
sudo /opt/milvago-discovery/milvago-discovery-system install-anchor < milvago-linux-binding.json
sudo systemctl start milvago-discovery-enroll.service
```

El archivo contiene el identificador del equipo, la dirección del servidor y la clave pública de verificación, sin credenciales del dispositivo. La instalación local protegida proporciona la cuenta del servicio. La importación rechaza otra organización o una asociación existente incompatible; corrija el perfil de instalación antes de reintentar. Esta acción no activa fuentes de descubrimiento.

El paquete Linux actualiza el recopilador; actualizar solo el ejecutable del navegador no actualiza este componente separado. Su conexión de registro utiliza `/etc/milvago-discovery/milvago.toml` para una CA privada o un proxy configurados por el administrador. Configure los accesos de invitados y los canales API de motores personalizados de este recopilador en `/var/lib/milvago-discovery/config/`, vinculados al identificador del equipo. Las instalaciones Windows sin un recopilador de descubrimiento independiente asociado conservan el directorio de datos del agente. La eliminación del componente Linux conserva la identidad y los archivos modificados por el administrador.

## Preparar la asociación del recopilador Windows

Con `discovery.manage` y `devices.read`, abra el equipo Windows en **Entornos** y seleccione **Descargar asociación del recopilador Windows**. Entregue `milvago-windows-binding.json` al administrador del equipo. Solo contiene el identificador del equipo, la dirección del servidor, la clave pública de verificación y la versión del archivo. No contiene credenciales del dispositivo.

Descargar el archivo no instala ni inicia servicios, no otorga permisos Windows ni activa fuentes de descubrimiento. El recopilador independiente debe estar presente y asociado localmente por un administrador. Compruebe **Milvago Discovery Community** en Community o **Milvago Discovery** en Enterprise. Si falta, pida al administrador que compruebe el paquete y la versión instalados; la descarga no añade el componente a una instalación anterior. Un recopilador no disponible mantiene una visibilidad incompleta en **Visibilidad**.

Cuando se usa este recopilador independiente, su configuración administrada de accesos invitados y canales de motores se guarda en `%ProgramData%\MilvagoDiscovery\community\config` o `%ProgramData%\MilvagoDiscovery\commercial\config`, según la edición. Use el identificador del equipo inscrito. La configuración del directorio del agente del navegador no se importa automáticamente a este componente privilegiado. El descubrimiento, los accesos invitados y la recopilación de conversaciones mantienen permisos separados.
