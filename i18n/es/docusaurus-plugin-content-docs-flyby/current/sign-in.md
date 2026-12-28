---
sidebar_position: 1
title: Iniciar sesión
description: Sesión, idioma, tema y contraseña perdida
---

# Iniciar sesión

Abra `https://<probe-address>:8443` desde una red autorizada e introduzca el nombre y la contraseña del administrador.

![Página de inicio de sesión](/img/flyby/es/login.png)

## Sesión

- La sesión se cierra tras 30 minutos sin actividad, y en todos los casos tras 12 horas.
- Tras 5 intentos fallidos, la sonda añade un retraso que se duplica cada vez. Tras 10, rechaza el inicio de sesión durante 15 minutos, incluso con la contraseña correcta.
- El mensaje es el mismo para un nombre incorrecto, una contraseña incorrecta y un bloqueo.
- Las sesiones ya abiertas siguen funcionando durante un bloqueo.
- Para cerrar la sesión, seleccione **Cerrar sesión** al final del menú.

Si ha perdido la contraseña, [restablézcala](administration.md#recover-access).

## Idioma y tema

Elija el idioma y el tema al final del menú. La interfaz está disponible en inglés, francés, español y portugués de Brasil. La elección se conserva en este navegador.

El idioma de la interfaz no limita el informe: usted elige el idioma de cada informe.

Las horas se muestran en UTC.
