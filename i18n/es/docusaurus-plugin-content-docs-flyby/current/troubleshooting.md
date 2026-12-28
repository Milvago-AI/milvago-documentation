---
sidebar_position: 5
title: Solución de problemas
description: Problemas habituales y qué comprobar
---

# Solución de problemas

## El contenedor no arranca {/* #the-container-does-not-start */}

Ejecute `docker logs flyby` y busque uno de estos mensajes:

| Mensaje | Corrección |
| --- | --- |
| `exec /usr/local/bin/flyby: operation not permitted` | Añada `--cap-add NET_BIND_SERVICE`. |
| `refusing to run as root` | Quite la opción `--user`. |
| `another probe is running on this data directory` | Detenga el otro contenedor o use otro volumen. |
| `the probe takes no argument` | Quite lo que sigue al nombre de la imagen. Los comandos se ejecutan con `docker exec`. |
| `must be a duration` o `must be an integer` | Corrija la [variable de entorno](reference.md#environment-variables). |

Si Docker indica que el puerto 53 ya está en uso, lo usa otro servicio del host. Algunas distribuciones de Linux ejecutan allí un resolvedor local: desactívelo, o publique el puerto en una sola dirección, por ejemplo `-p 192.0.2.10:53:53/udp`.

El volumen debe estar en un disco local y pertenecer al usuario `65532`.

## La interfaz no se abre

- Use `https://` y el puerto 8443.
- Compruebe que su red está autorizada. Si usted mismo se ha quedado sin acceso, [restablezca el acceso a la interfaz](administration.md#recover-access).

## Se rechaza el token de instalación

Cópielo de nuevo del registro, sin las comillas. Funciona una sola vez: si la cuenta de administrador ya existe, inicie sesión.

## El formulario ha caducado

Recargue la página y envíelo de nuevo. Esto ocurre después de una pausa larga o de un inicio de sesión en otra pestaña.

## Se rechaza el inicio de sesión

Espere 15 minutos después de 10 intentos fallidos. Si ha perdido la contraseña, [restablézcala](administration.md#recover-access).

## No se ve el dominio de prueba

1. Compruebe que el puesto de trabajo usa uno de sus servidores DNS configurados.
2. Compruebe que este servidor está declarado en la página **Red**.
3. Compruebe que puede alcanzar la sonda en el puerto 53, UDP y TCP.
4. Vacíe la caché DNS y vuelva a intentarlo. Con BIND, Unbound o dnsmasq, repita la prueba: una consulta puede ir al resolvedor habitual.

## La sonda responde REFUSED

El origen no es un servidor DNS declarado. Añádalo en la página **Red**.

## Un servicio no tiene volumen

El servicio funciona en infraestructura compartida, o ningún flujo llega a la sonda. Active los [nombres de aplicación o de host](flow-export/index.md#application-and-host-names) si su cortafuegos los admite.

## El número de equipos no es medible

Exporte los flujos en el lado LAN, antes del NAT. Después del cambio, el recuento puede indicar "al menos N" hasta que caduquen los datos anteriores, 30 días como máximo.

## Se pierden datos de flujo

Aumente el [búfer de recepción UDP](installation.md#prepare-the-host) y reinicie el contenedor. Si la pérdida continúa, compruebe la ruta de red y la carga del exportador. Los volúmenes y los equipos son mínimos en las horas afectadas.

Después de que un exportador se reinicie, la alerta puede indicar una interrupción en lugar de una pérdida: la cantidad que falta no se puede medir.
