---
sidebar_position: 0.5
title: Iniciar sesión
description: Iniciar sesión en la consola, usar un segundo factor y confiar en un navegador privado.
---

# Iniciar sesión

1. Abra la dirección de su consola Milvago.
2. En **Correo electrónico o nombre de usuario**, introduzca su dirección o su nombre de usuario y seleccione **Iniciar sesión**.
3. Introduzca su contraseña, o continúe con el proveedor que use su organización, como Google o Microsoft.
4. Si se le pide, introduzca el código de su aplicación de autenticación.

![Milvago - La página de inicio de sesión](/img/docs/es/mon-profil-connexion-01.png)

La parte superior de la página permite cambiar el idioma y el tema claro u oscuro antes de iniciar sesión.

:::enterprise

En Enterprise, la dirección que introduce le lleva a su organización y a su método de inicio de sesión. Use su dirección de trabajo.

:::

## Confiar en este navegador durante seis meses

En la página que pide el código, **Confiar en mi dispositivo durante 6 meses** evita introducir un código en cada inicio de sesión desde este navegador. Úselo solo en un dispositivo privado.

- Sigue introduciendo su contraseña. Las acciones sensibles siguen pidiendo un código.
- Los seis meses empiezan cuando marca la casilla; volver a iniciar sesión no los prolonga.
- Cambiar la contraseña, o añadir o eliminar un dispositivo de segundo factor, pone fin a esta confianza.
- El registro de auditoría anota la elección como `session.trust_device`.

La opción no se ofrece en una instancia de demostración.

## Si no puede iniciar sesión

- **Ha olvidado su contraseña**: seleccione **¿Olvidó su contraseña?** en la página de la contraseña. El correo solo llega si su administrador ha configurado un servidor de correo. Las contraseñas SSO y LDAP se cambian en su proveedor.
- **Ha perdido su autenticador**: use otro dispositivo registrado o contacte con su administrador.
- **El código se rechaza**: compruebe que su teléfono ajusta la hora automáticamente.
- **Se rechaza el acceso después de Google o Microsoft** (`membership_required`): un administrador debe invitarle primero en [Miembros](../administration/membres.md).
- **El enlace de invitación ya no funciona**: es válido durante un día. Pida una nueva invitación.

Una vez iniciada la sesión, gestione su contraseña y su segundo factor en [Mi perfil](profil.md).
