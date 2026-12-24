---
sidebar_position: 8
title: Solución de problemas
description: Partir del síntoma que observa y encontrar qué comprobar.
---

# Solución de problemas

Parta de lo que observa. Antes de pedir ayuda, anote la hora, la organización, el nombre del dispositivo y el mensaje exacto. No envíe nunca claves, archivos de aprovisionamiento ni contenido de conversaciones.

## Inicio de sesión y acceso

### El inicio de sesión se rechaza después de Google o Microsoft

`membership_required` significa que la cuenta no ha sido invitada. Invítela en [Miembros](../administration/membres.md) y vuelva a intentarlo.

### No llega ningún correo de invitación o de restablecimiento

Compruebe la configuración del servidor SMTP y la carpeta de correo no deseado. Las cuentas SSO y LDAP no reciben invitación: inician sesión directamente.

### Falta un menú o un botón

La consola oculta lo que su rol no permite. Abra **Mi perfil → Permisos efectivos** y compare con [Roles](../administration/roles.md). Community sin licencia oculta además Roles, LDAP y SSO.

### La consola vuelve a pedir un código

Las acciones sensibles requieren un segundo factor reciente, incluso en un navegador de confianza. Introduzca el código: la consola reanuda la acción.

### El dominio de correo se queda en « Esperando el registro DNS »

Compare el registro TXT publicado con el que se muestra, nombre y valor incluidos, y espere la propagación DNS. Véase [SSO](sso.md).

## Dispositivos

### El dispositivo no aparece

1. Compruebe que el servicio del agente está en ejecución y que el dispositivo alcanza la URL pública.
2. Compruebe que esta URL se confirmó en **Administración → Ajustes** antes de la descarga.
3. Si la clave de despliegue ha cambiado desde la descarga, vuelva a descargar el paquete.
4. Compruebe el límite de dispositivos de la licencia.

### El dispositivo sigue pendiente

Apruébelo en **Parque → Dispositivos**, o revise el modo de aprobación en [Shadow AI](../administration/shadow-ai.md#aprobación-de-los-dispositivos). Mientras tanto no informa de nada y el acceso a la IA permanece cerrado en él.

### El dispositivo ya no se ve

Compruebe que está encendido y conectado, y luego su estado. Un dispositivo revocado no se puede volver a aprobar: elimínelo y reinstale el paquete de la organización. Para una conexión híbrida, véase [esta página](connexion-hybride.md).

### La extensión del navegador no se notifica

Abra el navegador con el perfil gestionado y compruebe que la extensión está presente y habilitada. En Windows, Chrome requiere un dispositivo unido a Active Directory o Microsoft Entra ID.

## Datos

### No aparece ninguna conversación

1. Amplíe el período y restablezca los filtros.
2. Compruebe que la recopilación está activada en la política efectiva.
3. Compruebe que el dispositivo está aprobado y la extensión activa.
4. Envíe un mensaje nuevo en un servicio cubierto y espere la siguiente sincronización.

### El texto de los mensajes está oculto

La burbuja indica el motivo: lectura no autorizada, texto no conservado o identidad no revelada. El texto que no se conservó no se puede recuperar. Véase [Conversaciones](../monitoring/conversations.md#lo-que-muestra-una-burbuja).

### Una aplicación está instalada pero no muestra ninguna sesión

La instalación no demuestra la recopilación. Lea el estado del recolector en la [ficha del dispositivo](../fleet/postes.md#native-collectors).

### La carga tarda demasiado o el resultado es demasiado grande

Acorte el período, añada un filtro y vuelva a intentarlo. Para períodos de más de 31 días, use las [consultas históricas](../administration/audit.md) cuando estén activadas.

### Faltan filas en Informes

Los grupos pequeños se omiten para proteger a las personas. Véase [Informes](../monitoring/reports.md).

## Políticas y protección

### Una regla DLP no surte efecto

1. Compruebe que se publicó el borrador: un borrador guardado no cambia nada en los dispositivos.
2. Compruebe que la regla está en **Activo** y que **Inspeccionar los datos** está marcado.
3. Compruebe a quién se aplica la regla y los sitios web, navegadores o aplicaciones seleccionados.
4. Revise **Despliegue** para el dispositivo.

Véase [Data Loss Prevention](../administration/data-loss-prevention.md).

### Un cambio de política no llega a un dispositivo

Compruebe la fecha de la última conexión y si un ajuste de grupo o de dispositivo sustituye la sección. Véase [Herencia de la configuración](../introduction/heritage-configuration.md).

### Se rechaza un pegado

El texto supera el límite de inspección o el portapapeles no tiene texto sin formato. Pegue en varias partes. Véase [En el navegador](../administration/controle-navigateur.md#texto-pegado).

### Se rechaza el envío aunque ninguna regla coincide

La protección rechaza el texto que no puede comprobar. Compruebe que el agente está en ejecución y vuelva a cargar la página, en particular tras una actualización de la extensión.

## Servidor

### La consola muestra « Licencia requerida »

Introduzca una licencia válida para esta instancia. Véase [Ajustes](../administration/parametres.md#licencia).

### `/readyz` devuelve `503`

El almacenamiento no está listo. Revise PostgreSQL y los registros de migración. No elimine los volúmenes. Véase [Instalación con Docker](../installation/docker.md#identificar-el-componente-que-falla).

### No se puede descargar ningún agente

La URL pública debe estar confirmada y la clave de despliegue activa. Si la consola indica que no hay una versión verificada disponible, el administrador del servidor debe añadirla.
