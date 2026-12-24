---
sidebar_position: 2
title: Instalación con Docker
---

# Instalar Milvago Community

Esta página trata de Milvago Community. Para Enterprise, consulte [Instalación Enterprise](enterprise.md).

## 1. Preparar el servidor

Use un servidor Linux con acceso a Internet, Bash, `curl` y una cuenta `root` o permiso para usar `sudo`. El comando `curl` debe estar disponible antes de ejecutar el comando siguiente.

Para acceso compartido, elija la dirección que usarán las personas para abrir Milvago, por ejemplo `https://milvago.example.com`. Configure su DNS y un proxy inverso HTTPS que reenvíe las solicitudes al puerto **4020** de la dirección IP privada del servidor de Milvago. Permita esa conexión en el cortafuegos del servidor. El instalador configura la URL de la aplicación; no crea registros DNS ni emite su certificado HTTPS.

Asegúrese de que el reloj del servidor esté sincronizado, en particular antes de configurar la autenticación de dos factores.

A partir del instalador 1.0.3, se comprueba cualquier comando Docker existente antes de instalar requisitos previos o paquetes Docker. En WSL, se rechaza un comando encontrado bajo `/mnt/` y se indica que debe activar **Docker Desktop > Settings > Resources > WSL integration** para esa distribución. Si falla `docker --version`, repare o elimine el comando existente antes de volver a intentarlo. Se conserva un comando Docker de Linux que funciona; Docker o Compose ausentes todavía pueden instalarse en distribuciones compatibles.

### Operación de producción

El perfil instalado ejecuta Keycloak con `start` en modo de producción detrás del proxy inverso HTTPS que usted proporciona. Mantenga ese proxy delante del puerto `4020`, conserve la cabecera `Host` y envíe `X-Forwarded-Proto: https`.

Mailpit está deshabilitado en el perfil instalado. Solo está disponible mediante el perfil `development-mail` para uso intencional de desarrollo; no es un servicio de correo de producción. Configure un servidor SMTP real durante la configuración o más tarde en **Administración > Configuración**, y envíe un mensaje de prueba antes de depender de las invitaciones de miembros o del correo de restablecimiento de contraseña. Sin SMTP, esos mensajes no están disponibles.

En cada ejecución, el instalador detiene un servicio Mailpit de desarrollo que ya estuviera en ejecución sin borrar sus mensajes capturados. Elimina únicamente la configuración SMTP de fábrica (`mail:1025` con `no-reply@milvago.test`) y conserva la configuración SMTP establecida por un operador.

Los contenedores gateway y development-mail se ejecutan como `65532:65532` con todas las capacidades Linux eliminadas; gateway solo añade la capacidad necesaria para enlazar su puerto. Use una cuenta de instalación dedicada con permiso para `sudo` que no pertenezca al grupo `docker`. Mantenga la propiedad de cada volumen específica del servicio que lo posee. Esta instalación no promete Docker rootless. Docker `userns-remap` todavía no está habilitado ni cualificado: pruebe el sondeo de disponibilidad de red del host y la propiedad de los volúmenes antes de habilitarlo.

### Copias de seguridad y recuperación

El instalador todavía no configura copias automáticas fuera del sitio ni recuperación a un instante concreto. Antes de confiar datos operativos a una instancia, establezca y pruebe un procedimiento que cubra PostgreSQL, el servicio de identidad, la configuración privada y las claves de cifrado de la instancia. Guarde las copias fuera del servidor y restrinja el acceso a las claves.

Un volumen Docker persistente sobrevive a la sustitución del contenedor; no protege frente a la pérdida de su host. La recuperación física de PostgreSQL restaura todo el clúster, incluida la base de identidad cuando comparte ese clúster. Consulte la [recuperación de PostgreSQL](https://www.postgresql.org/docs/18/continuous-archiving.html). También puede revertir cambios de cuentas, sesiones y credenciales MFA. Mantenga detenido el tráfico de la aplicación hasta reconciliar las revocaciones de acceso y las decisiones de eliminación vigentes. Una comprobación de copia correcta no basta para determinar que la recuperación sea segura.

## 2. Ejecutar el instalador

```bash
curl -fsSL https://get.milvago.ai | bash
```

No se necesita cuenta de GitHub, token ni inicio de sesión en un registro. Esta dirección sirve el instalador publicado más reciente; cada instalador fija una versión y un resumen exactos de la imagen del servidor.

El instalador comprueba las utilidades necesarias, incluidas `tar`, `gzip` y los certificados de CA. Puede instalar los requisitos que falten mediante `apt-get`, `dnf` o `yum`, e instalar Docker Engine y Compose en las distribuciones compatibles. Puede pedir su contraseña de `sudo`. Esto no garantiza la compatibilidad con todas las distribuciones o versiones de Linux.

La imagen del servidor es pública. El instalador verifica su firma cosign y comprueba el SHA-256 del paquete del agente Community, los manifiestos de actualización firmados con Ed25519 y su caducidad antes de ofrecer las descargas de agentes.

Cada instalador de versión generado también fija los archivos auxiliares de instalación y la clave pública de verificación de imágenes. Comprueba su contenido antes de utilizarlos. Una actualización renueva estos archivos gestionados y conserva el Compose base, el script de inicialización de PostgreSQL y la configuración privada existente. Coloque sus ajustes en otro archivo de configuración; no edite los archivos auxiliares gestionados ni sustituya su clave de verificación.

## 3. Elegir acceso local o público

En la pregunta:

```text
Milvago public URL [http://localhost:4020]:
```

Para acceso compartido, introduzca la dirección pública completa:

```text
https://milvago.example.com
```

El prefijo `https://` o `http://` es obligatorio. Puede incluir un puerto, pero no ruta, consulta ni fragmento. Una URL no válida detiene el instalador con un mensaje explicativo. No añade el protocolo automáticamente. Este modo público enlaza la pasarela a la red del host en el puerto `4020`; mantenga el proxy inverso HTTPS delante de ella.

Deje la pregunta vacía para una instalación local. Usa `http://localhost:4020` y enlaza el puerto `4020` solo a `127.0.0.1`. Un valor explícito `http://localhost:4020` o `http://127.0.0.1:4020` selecciona el mismo modo local. El modo local no abre puertos adicionales en el host; la aplicación y el servicio de identidad siguen siendo internos.

Abra una instalación local en un navegador del propio servidor. Desde otro equipo, cree primero un túnel SSH y después abra `http://localhost:4020` localmente:

```bash
ssh -L 4020:127.0.0.1:4020 usuario@servidor
```

La pregunta se lee desde el terminal, incluso cuando el script se canaliza a Bash. Sin terminal de control y sin URL indicada, el instalador selecciona el modo local.

### Proporcionar la URL directamente

Para omitir la pregunta sobre la URL, proporciónela a Bash en el mismo comando:

```bash
curl -fsSL https://get.milvago.ai | MILVAGO_PUBLIC_URL=https://milvago.example.com bash
```

Sustituya la dirección de ejemplo por la suya. Se aplica la misma validación. Esto omite la pregunta sobre la URL; no suprime la autenticación `sudo` que se requiera. Sin terminal, `MILVAGO_PUBLIC_URL` es obligatoria.

Para una instalación local no interactiva, establezca la variable vacía:

```bash
curl -fsSL https://get.milvago.ai | MILVAGO_PUBLIC_URL='' bash
```

El modo localhost predeterminado está disponible a partir de la versión `1.0.2` del instalador.

En una ejecución posterior, el instalador conserva la URL configurada. Se detiene si una URL proporcionada, incluido un cambio entre modo local y público, entra en conflicto con ella; cámbiela en **Administración > Configuración**.

## 4. Completar la configuración

Cuando termine la instalación:

1. Abra la URL que muestra el instalador.
2. Consulte `MILVAGO_SETUP_TOKEN` en el archivo privado `.env` de la ruta indicada por el instalador. Una instalación nueva suele usar `$HOME/milvago-community`. Cuando se ejecuta desde una copia existente del repositorio de Milvago, el instalador puede usar ese directorio. Una ruta absoluta en `MILVAGO_DIR` tiene prioridad.
3. Introduzca este token de configuración en el asistente del navegador y complete la configuración, incluida la creación de la cuenta de administrador. Es un token de configuración de Milvago, no un token de GitHub.
4. Siga [Instalar los componentes](composants.md) para inscribir su primer dispositivo.

Mantenga el archivo `.env` en privado: contiene los secretos generados de la instancia.

## Instalar una versión fijada

En un servidor Linux, descargue anónimamente los recursos inmutables de la versión `v1.0.5`, compruébelos y ejecute el instalador:

```bash
mkdir -p milvago-install && cd milvago-install
release_url=https://github.com/Milvago-AI/milvago-server/releases/download/v1.0.5
curl -fLO "$release_url/install-private.sh"
curl -fLO "$release_url/SHA256SUMS"
curl -fLO "$release_url/release.json"
sha256sum --check SHA256SUMS
bash install-private.sh
```

Ejecute el instalador solo si ambas comprobaciones de checksum indican `OK`. El nombre `install-private.sh` es histórico; no requiere credenciales de GitHub.

## Actualizar una instalación existente

El instalador y la inicialización desde las fuentes con `--start` utilizan el perfil compacto.
La API, el mantenimiento, la proyección de presencias y el mantenimiento de particiones se
ejecutan por separado; Enterprise también dispone de su proceso de exportación. El servicio
puntual `migrate` prepara el almacenamiento e inicializa la instancia antes de iniciar la API.
La API no recibe credenciales de migración. PostgreSQL y Keycloak deben estar listos antes
de esta inicialización.

El perfil gestionado almacena Keycloak en un clúster PostgreSQL separado. Durante una actualización, el instalador detiene la aplicación, el servicio de identidad y los procesos de almacenamiento antes de preparar o transferir los datos de identidad, y verifica ese paso antes de iniciar Keycloak. Conserve los volúmenes `database`, `identity-database` e `identity-state`, junto con la configuración privada y las claves de cifrado de la instancia. Si falla la preparación de identidad, mantenga cerrado el tráfico, corrija la causa y repita el mismo instalador. No elimine estos volúmenes ni omita la verificación de identidad.

Para ejecutar Compose manualmente, añada `compose.compact.yaml` después del archivo base y
antes de la configuración privada generada, conservando el mismo archivo de entorno.
El instalador gestiona el perfil compacto; coloque sus ajustes en otro archivo de configuración.
Si la migración falla, consulte los registros del servicio `migrate`, corrija la causa y repita
el mismo instalador o inicializador. Conserve los puntos de reanudación confirmados y los
volúmenes de la base.

Este perfil funciona en un host. Con una API y los límites suministrados para los procesos y
el servicio de identidad, reserve 67 conexiones PostgreSQL en Community o 71 en Enterprise,
incluidos los márgenes de inicio y operación. Cada réplica adicional o sustitución simultánea
requiere recalcular el presupuesto; estas cifras no califican un tamaño de flota.

Programe una ventana de mantenimiento. El instalador y el comando de inicialización local con `--start` drenan las API y los procesos de almacenamiento anteriores antes de crear el usuario de proyección e iniciar la nueva versión. Se conservan las claves de sesión y contenido, la configuración de identidad y los volúmenes de base de datos. Las credenciales de proyección ausentes se generan por separado; las existentes no se rotan.

La preparación del almacenamiento puede tardar más que un reinicio normal. La migración tiene un plazo de 30 minutos y el instalador espera esa fase antes de indicar que el servicio está listo. Si se agota el plazo de inicio, revise los registros de la migración y reinicie con la misma configuración; se conservan los puntos de reanudación confirmados. Actualice todas las API y los procesos de almacenamiento a la misma versión antes de reabrir el tráfico.

Si falla la validación del rol PostgreSQL, corrija ese rol o la credencial proporcionada y repita la actualización. No elimine el volumen de la base ni entregue una credencial de propietario al proceso de proyección. Para PostgreSQL externo, el administrador debe realizar el aprovisionamiento del rol descrito en [Variables de entorno](variables-environnement.md).

Utilice `/health/live` para comprobar que el proceso de la aplicación está activo y `/readyz` para comprobar la disponibilidad del almacenamiento. Si la proyección está configurada, esta última sonda también comprueba las estructuras e índices de base necesarios para la proyección. Si `/readyz` devuelve `503` después de una intervención en la base, revise los registros PostgreSQL y de migración y siga el procedimiento de actualización anterior para repetir la migración con la versión correspondiente. Conserve los volúmenes y las credenciales existentes.

### Identificar el componente que falla

- Si `/health/live` responde pero `/readyz` devuelve `503`, el proceso funciona pero el almacenamiento no está listo. Compruebe el resultado de la migración y la disponibilidad de PostgreSQL antes de reabrir el tráfico; conserve la base y el estado de la migración.
- En Enterprise, una comprobación de disponibilidad correcta no activa la licencia. Una ruta de negocio que devuelve `402 license_required` requiere una licencia Enterprise válida para esta instancia, introducida en el asistente inicial o en **Administración > Configuración > Licencia**.
- Un `504` de la pasarela significa que no recibió a tiempo la respuesta del servicio de destino. Desde la red privada de los servicios, compare la respuesta de la API con la de la pasarela. Si la API responde normalmente, compruebe la dirección de destino del proxy y su conectividad. Si también responde lentamente, examine las esperas de PostgreSQL, la latencia del almacenamiento y la admisión de solicitudes antes de aumentar los tiempos de espera.

## Activar fuentes históricas opcionales

Si ya utiliza consultas históricas con el diseño compacto y `compose.historical.yaml`, active las fuentes que necesite en el archivo de entorno de ese perfil. Las cinco opciones están desactivadas de forma predeterminada y se pueden activar por separado.

- `MILVAGO_HISTORICAL_HEALTH=true` para los informes de salud del detector.
- `MILVAGO_HISTORICAL_DLP=true` para las decisiones DLP.
- `MILVAGO_HISTORICAL_DISCOVERY=true` para los eventos de descubrimiento.
- `MILVAGO_HISTORICAL_INVENTORY=true` para el inventario de IA.
- `MILVAGO_HISTORICAL_CONVERSATIONS=true` para el historial de conversaciones.

Use la misma versión y el mismo archivo de entorno para la API, los trabajos de migración y todos los procesos históricos. El perfil histórico ejecuta `schema-migrate` para preparar el almacenamiento antes de que `migrate` inicialice la instancia. Espere a que ambos terminen correctamente antes de reiniciar la API, `historical-worker`, `historical-maintenance` e `identity-maintenance`. Si alguno falla, mantenga cerrado el tráfico, revise sus registros y repita la misma configuración. Conserve los volúmenes, las claves y las credenciales separadas del perfil histórico. La API conserva su cuenta restringida de PostgreSQL.

Programe la migración de descubrimiento en una ventana de mantenimiento. La migración bloquea el registro particionado de descubrimiento en PostgreSQL mientras añade la información de admisión de los eventos.

El procesamiento histórico, su limpieza y el mantenimiento de la retención de identidades usan una conexión PostgreSQL cada uno. Incluya las tres en el presupuesto de conexiones del diseño compacto. El proceso de mantenimiento de identidades no dispone de claves para descifrar identidades ni contenido. Consulte [Consultas históricas](../administration/audit.md) para conocer el acceso a la consola.

`HISTORICAL_JOB_RESERVATION_BYTES` define el presupuesto lógico de almacenamiento reservado por cada nueva consulta histórica. El valor predeterminado es 16 MiB (`16777216`) y acepta un entero de 1 MiB a 64 GiB, dentro de los límites por actor, organización y globales ya configurados para el perfil histórico. Por ejemplo, `268435456` reserva 256 MiB por consulta. Este ajuste no asigna esa cantidad de RAM. Prevea espacio adicional para índices, WAL y copias de seguridad: la cuota lógica no mide el uso total del disco. Aumentar este valor no eleva los límites guardados del perfil y puede reducir el número de consultas admitidas simultáneamente.
