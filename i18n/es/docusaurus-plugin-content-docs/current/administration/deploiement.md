---
sidebar_position: 9
title: Despliegue
---

# Despliegue

## Acceder a los ajustes de despliegue

No hay entrada **Despliegue**. Haga clic en **Administración** > **Ajustes** > **Clave de despliegue**; en Enterprise también puede usar **Administración** > **Organizaciones** > la organización > **Clave de despliegue**. Necesita `deployment_keys.read`.

1. Haga clic en **Generar una clave**, **Rotar** o **Revocar**, según el estado mostrado.
2. Lea la advertencia que describe el efecto sobre los instaladores ya distribuidos.
3. Confirme la acción.
4. Compruebe el estado y la fecha de la última rotación en el panel; los dispositivos ya inscritos no cambian.

Esta página describe cómo se inscriben los **dispositivos**: la clave de despliegue que autoriza la inscripción, los instaladores que la llevan, y lo que le llega a un dispositivo después de su instalación. Para la instalación de la plataforma misma (servidor, base, imágenes), véase [Instalación de los componentes](../installation/composants.md).

## La clave de despliegue

La clave de despliegue autoriza la inscripción de un dispositivo. En Windows se entrega en un archivo de aprovisionamiento separado; el MSI no contiene secretos de la organización. El RPM actual de Linux aún incluye la clave. Cada dispositivo recibe sus propias credenciales tras la inscripción. El panel en [Ajustes](parametres.md), y en la página de cada [organización](organisations.md) en Enterprise, muestra el estado, la creación, la última rotación y el número de instalaciones.

- **Generar una clave** o **Rotar**: descargue después un nuevo ZIP de Windows. Los archivos anteriores y los RPM de Linux dejan de inscribir dispositivos. Los ya inscritos no cambian.
- **Revocar**: ningún dispositivo nuevo puede inscribirse hasta generar una nueva clave. Los ya inscritos no cambian.

Para un despliegue masivo, planifique un máximo de **30 solicitudes de instalación por minuto y por clave de despliegue** en `POST /v2/install`. Cada reintento cuenta. Si el servidor devuelve el código HTTP 429, espere al minuto siguiente y vuelva a intentarlo con los mismos datos de aprovisionamiento. El límite de dispositivos de la licencia sigue vigente.

## En caso de pérdida de un dispositivo o un archivo de instalación

| Elemento expuesto | Acción |
| --- | --- |
| Un dispositivo ya registrado | Con `devices.revoke`, revoque ese dispositivo en [Dispositivos](../fleet/postes.md). La rotación de la clave de despliegue por sí sola deja activa su identidad. |
| Un paquete o archivo de aprovisionamiento que contiene la clave de despliegue | Con `deployment_keys.read`, `deployment_keys.revoke` y `deployment_keys.rotate`, seleccione la organización afectada. Revoque la clave para suspender los registros nuevos o rótela para continuar con una clave nueva. Retire los paquetes anteriores de las herramientas de distribución y descargue los nuevos antes de la siguiente instalación. |
| El dispositivo y el archivo de instalación | Realice ambas operaciones. Revise los registros recientes y pendientes de esa organización. Revoque los dispositivos no autorizados por separado. |

Con `audit.read`, abra el [registro de auditoría](audit.md) de la organización afectada. Compruebe la acción, el objetivo y la hora. No adjunte claves ni archivos de aprovisionamiento a las solicitudes de soporte.

## Descargar el agente

Confirme la **URL HTTPS pública** en [Ajustes](parametres.md) y haga clic en **Windows ZIP**. Un solo archivo contiene el MSI inmutable, su script de PowerShell, el JSON de aprovisionamiento de esta organización y un `README.md` con el comando de instalación. La descarga requiere `installers.download` y `deployment_keys.read`. Si su cuenta utiliza un segundo factor, el ZIP exige una verificación de menos de 5 minutos: la consola la vuelve a pedir si hace falta y el ZIP se descarga automáticamente. Una clave API nunca puede descargarlo; el RPM de Linux no pide una nueva verificación. El ZIP y el JSON contienen un token de despliegue: protéjalos hasta eliminarlos o rotar o revocar la clave.

Extraiga `milvago-windows-package.zip` en una carpeta protegida. Allí, ejecute el script como administrador:

```powershell
powershell.exe -NoProfile -File .\milvago-windows-install.ps1 -MsiPath .\milvago-windows-installer.msi -ProvisionPath .\milvago-provision.json
```

Las tres rutas del comando corresponden a archivos del ZIP. Manténgalos juntos tras extraerlos. Los dos parámetros del script son obligatorios; sin ellos, PowerShell solicita `MsiPath` y `ProvisionPath`. El `README.md` incluido repite los pasos de instalación.

El script comprueba el hash del MSI, verifica la firma Authenticode del editor cuando se configura un certificado de firma, guarda el MSI y el JSON con acceso exclusivo de SYSTEM y administradores, ejecuta Windows Installer y elimina los archivos temporales. Abrir el MSI sin el archivo no puede inscribir un dispositivo nuevo porque no contiene la clave de la organización. Los paquetes locales fabricados antes de disponer del certificado carecen de firma Authenticode; úselos solo en un entorno de prueba controlado.

Linux aún descarga un RPM específico de la organización. La aprobación manual o basada en la red sigue aplicándose tras la instalación. También debe distribuirse la extensión del navegador.

## Después de la instalación

Un dispositivo inscrito solicita su aprobación según el modo elegido, luego recibe la política Shadow AI y sus revisiones siguientes. Las actualizaciones del agente pasan por instaladores firmados; la pantalla de un dispositivo expone su estado de actualización, y la sección « Operaciones » de [Shadow AI](shadow-ai.md) configura parque piloto y versiones en pausa cuando está abierta al diagnóstico.

:::enterprise

En Enterprise multiorganización, cada organización porta **su propia** clave de despliegue. El administrador de una organización principal la rota o la revoca desde la página de la hija, sin cambiar a su contexto — es el primer bloque de esta página.

Las imágenes Docker Enterprise incluyen el MSI inmutable, su script de despliegue correspondiente a la versión y un manifiesto de actualización firmado. El servidor entrega los mismos bytes MSI a todas las organizaciones.

:::

## Preparar un Mac para la autenticación TLS mutua

La autenticación TLS mutua desde la primera instalación sigue en fase de validación en macOS. Conserve el paquete actual en producción. Si el paquete de prueba exige esta autenticación, compruebe que el Mac puede acceder a las dos direcciones HTTPS, la de registro y la del servicio del agente.

Cada Mac necesita su propio secreto aleatorio de 32 bytes en el llavero Sistema, con el servicio `ai.milvago.device-key.v1` y la cuenta `community` o `commercial` para Enterprise. Limite el acceso al instalador y al servicio autorizados. Nunca guarde la clave de despliegue de la organización en esta entrada.

En un Mac nuevo, un paquete de prueba con configuración automática solo crea el secreto local si falta la entrada. Al reparar o reanudar la instalación, el agente debe poder leer el secreto original. Si el llavero está bloqueado o se deniega el acceso, compruebe los permisos del agente firmado antes de volver a intentarlo. No elimine ni sustituya esta entrada. Si ha perdido el secreto, siga el procedimiento de sustitución del certificado del dispositivo que se describe a continuación.

Si el Mac está pendiente de aprobación, conserve los datos locales de instalación. Apruebe el Mac en **Dispositivos** y vuelva a ejecutar el mismo paquete en ese Mac.

## Sustituir el certificado de un dispositivo

Esta acción está disponible para dispositivos aprobados que ya usan un certificado. Requiere los permisos `devices.approve` y `devices.revoke` y una MFA verificada en los últimos cinco minutos. Desactiva de inmediato el certificado anterior y conserva el historial del dispositivo y la clave de despliegue de la organización.

Si se pierde la clave o caduca el certificado, restablezca primero el acceso al almacén protegido del sistema. El agente debe conservar su estado cifrado. Si se perdió el estado, revoque el dispositivo y vuelva a registrarlo.

1. En el dispositivo, ejecute el agente con `request-recovery <directorio-de-estado>`. Mantenga la clave privada en el dispositivo. Transmita únicamente la solicitud JSON pública por un canal autenticado.
2. En los detalles del dispositivo, seleccione **Sustituir el certificado**. Compruebe el origen y el contenido de la solicitud directamente con el responsable del dispositivo. Pegue la solicitud, indique el motivo, confirme y envíe. Si se requiere MFA, vuelva a enviar la solicitud después de la verificación.
3. Seleccione **Descargar certificado**. En los diez minutos siguientes a la aprobación, pase el JSON descargado al agente del mismo dispositivo por la entrada estándar con `finish-recovery <directorio-de-estado>`. Deje tiempo para que el agente active el certificado antes de que venza el plazo.

| ¿Qué ha ocurrido? | Cómo proceder |
| --- | --- |
| Se perdió la solicitud o el archivo descargado | Vuelva a ejecutar `request-recovery` en el mismo dispositivo para obtener la misma solicitud mientras tenga acceso a su clave protegida. Si perdió la respuesta, pida al administrador el archivo auténtico. La renovación automática se suspende mientras el agente espera la respuesta. |
| Se interrumpió la conexión durante la activación | Conserve el estado local y restablezca la conexión mTLS. El agente reintenta la activación pendiente. En el [registro de auditoría](audit.md), busque `device.certificate.recover` y luego `device.certificate.activate` para el mismo dispositivo. Compruebe que el dispositivo vuelve a sincronizar la política. |
| La aprobación caducó antes de la activación | Verifique de nuevo la solicitud con el responsable del dispositivo. Pida una nueva aprobación de la misma solicitud e importe solo la última respuesta. |
| Error `409 device_state_conflict` al aprobar | Antes de volver a intentarlo, compruebe la organización, el estado de aprobación del dispositivo y el certificado actual. Es posible que una activación anterior haya tenido éxito. No modifique el JSON ni cambie la clave de despliegue de la organización para resolver este conflicto. |

Para descartar la solicitud local, ejecute `discard-recovery-request <directorio-de-estado>`. Este comando conserva las decisiones del servidor y cualquier activación ya preparada. Si pierde la clave de recuperación, restablezca el almacén protegido, descarte la solicitud inutilizable y comience de nuevo. Nunca apruebe una solicitud descartada.

## Reparar un dispositivo que utiliza TLS mutuo

Para confirmar una reparación, el agente presenta el certificado del dispositivo y la clave de despliegue actual de su organización. Si el dispositivo sigue registrado, conserva su identidad. Un dispositivo revocado permanece bloqueado. Si se ha eliminado el dispositivo, la reparación no vuelve a registrarlo automáticamente. Confirme la eliminación con el administrador antes de volver a registrarlo.

La rotación de la clave de despliegue invalida los archivos de instalación anteriores y conserva los certificados de los dispositivos. Si la reparación sigue pendiente, compruebe que dispone del archivo de aprovisionamiento más reciente, que el certificado es válido y que el agente puede conectarse al servidor mediante TLS mutuo.
