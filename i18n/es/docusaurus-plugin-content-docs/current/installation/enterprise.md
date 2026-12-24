---
sidebar_position: 2.5
title: Instalación Enterprise
description: Preparar el servidor, instalar Milvago Enterprise y comprobarlo antes de inscribir dispositivos.
tags: [Enterprise]
---

# Instalar Milvago Enterprise

Milvago Enterprise no se descarga desde la dirección pública de Community. Milvago AI proporciona el paquete de instalación, el acceso a las imágenes y una licencia para su instancia. Esta página describe qué preparar, el orden de las operaciones y las comprobaciones. Las instrucciones entregadas con su versión indican los comandos exactos.

## 1. Preparar el servidor

- Un servidor Linux con Docker, dimensionado según los [Requisitos técnicos](../introduction/hardware-requirements.md).
- Una cuenta sin privilegios de root dedicada a la instalación.
- La dirección HTTPS definitiva de la consola, por ejemplo `https://milvago.example.com`, con su registro DNS y su certificado.
- Un proxy inverso HTTPS delante de Milvago. Conserve la cabecera `Host` y envíe `X-Forwarded-Proto: https`.
- Un reloj sincronizado, necesario para los códigos de segundo factor.
- Un servidor SMTP para las invitaciones y los mensajes de restablecimiento de contraseña.
- Una ubicación de copias de seguridad fuera del servidor y un gestor de secretos para las claves.

## 2. Pedir la entrega a Milvago AI

Antes de la fecha de instalación, compruebe que dispone de:

- el paquete de la versión y sus instrucciones;
- las credenciales que dan acceso a las imágenes Enterprise;
- un contacto para obtener la licencia una vez conocido el identificador de instancia.

Mantenga las credenciales fuera de tickets, correos y archivos versionados. No sustituya ningún archivo del paquete: su contenido se comprueba antes del uso.

## 3. Preparar y abrir

La instalación tiene dos fases.

1. La **preparación** comprueba la versión y prepara el almacenamiento, la identidad y la configuración privada. La consola permanece cerrada a los usuarios.
2. El **arranque** abre el tráfico solo después de que las comprobaciones de almacenamiento, identidad, copias de seguridad y disponibilidad tengan éxito.

Si una comprobación falla, mantenga cerrado el tráfico, corrija la causa indicada y repita la misma fase. No elimine los volúmenes de la base de datos ni omita la comprobación.

## 4. Completar la configuración

1. Abra la dirección de la consola. Aparece el asistente de [primera instalación](premiere-installation.md).
2. Introduzca el token de configuración.
3. Copie el **identificador de instancia**, envíelo a Milvago AI y pegue la licencia que reciba. Enterprise requiere una licencia.
4. Cree la cuenta de administrador y configure la seguridad, la organización, el correo y la privacidad.
5. Inicie sesión y confirme la URL pública en **Administración → Ajustes**.

Una licencia pertenece a una instancia. Una base de datos nueva tiene un identificador nuevo y necesita una licencia nueva.

## 5. Comprobar antes de inscribir dispositivos

- `/health/live` responde y `/readyz` indica que el almacenamiento está listo.
- La licencia figura como **Válida** y su límite de dispositivos corresponde a su plan.
- Llega un correo de prueba.
- Se ha restaurado una copia de seguridad en un entorno aislado, junto con las claves de cifrado.

Después, [instale los componentes](composants.md) en algunos dispositivos piloto antes que en el resto del parque.

## Copias de seguridad y actualizaciones

Haga juntas las copias de la base de datos de negocio, la base de identidad, la configuración privada y las claves de cifrado. Una base sin sus claves no se puede leer. Guarde una copia fuera del servidor.

Para una actualización, programe una ventana de mantenimiento, compruebe la última copia y siga las instrucciones de la nueva versión. Conserve los mismos volúmenes, la configuración y las claves. Tras la actualización, repita las comprobaciones anteriores.

## Si la instancia no se abre

- `/readyz` devuelve `503`: el almacenamiento no está listo. Revise PostgreSQL y los registros de preparación.
- **Licencia requerida**, o `402 license_required`: introduzca una licencia válida para esta instancia. Véase [Ajustes](../administration/parametres.md#licencia).
- `504` en el proxy: Milvago no respondió a tiempo. Compruebe la dirección de destino del proxy y después el servidor y la base de datos.

Véase también [Solución de problemas](../avance/depannage.md) y [Variables de entorno](variables-environnement.md).
