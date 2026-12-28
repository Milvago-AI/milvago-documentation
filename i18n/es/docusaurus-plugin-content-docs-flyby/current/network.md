---
sidebar_position: 5
title: Ajustes de red
description: Cambiar los servidores DNS, los resolvedores, los exportadores y las redes autorizadas
---

# Ajustes de red

La página **Red** contiene las direcciones indicadas en el [asistente](first-start.md#4-network). Las reglas de cada campo son las mismas.

![Página Red](/img/flyby/es/network.png)

## Cambiar una dirección

1. Abra **Red** y edite las listas, con una dirección por línea.
2. Introduzca la contraseña del administrador.
3. Seleccione **Guardar**.

El cambio se aplica en unos segundos, sin reinicio. El historial se conserva.

| Cambio | Qué hacer |
| --- | --- |
| Añadir un servidor DNS | Guarde y después aplique en él la [configuración DNS](dns.md). |
| Quitar un servidor DNS | Primero retire de él la configuración. De lo contrario, la sonda responde `REFUSED` a sus consultas. |
| Añadir un exportador | Guarde y después [active la exportación](flow-export/index.md). |
| Quitar un exportador | Sus nuevos flujos se ignoran. Lo que ya envió permanece en el historial hasta 30 días. |
| Restringir la interfaz | Incluya la red desde la que se conecta. La sonda rechaza una lista que le dejaría sin acceso. |

Si ya no puede acceder a la interfaz, [restablezca el acceso](administration.md#recover-access).

Esta página no está disponible después de una purga.
