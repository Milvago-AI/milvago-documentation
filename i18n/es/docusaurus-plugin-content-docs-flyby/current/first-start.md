---
sidebar_position: 4
title: Asistente de primer arranque
description: Los seis pasos que configuran una sonda nueva
---

# Asistente de primer arranque

El asistente tiene seis pasos. No se recopila nada hasta que usted termine el último. Puede salir y volver: los pasos completados se conservan.

Flyby no necesita clave de activación ni cuenta en línea.

## 1. Administrador

![Paso Administrador](/img/flyby/es/setup-administrator.png)

| Campo | Qué introducir |
| --- | --- |
| **Token de instalación** | El valor que muestra el registro del contenedor. Funciona una sola vez. |
| **Nombre de usuario** | De 1 a 64 caracteres visibles |
| **Contraseña** | De 12 a 128 caracteres. Se rechazan las contraseñas comunes y el nombre de usuario. |
| **Confirme la contraseña** | La misma contraseña |

Esta es la única cuenta de la sonda. No existe ninguna contraseña predeterminada.

Si se rechaza el token, cópielo de nuevo de `docker logs flyby`, sin las comillas:

![Mensaje que aparece cuando el token de instalación es incorrecto](/img/flyby/es/setup-administrator-error.png)

## 2. Organización

![Paso Organización](/img/flyby/es/setup-organization.png)

Introduzca el nombre de la organización diagnosticada, con un máximo de 200 caracteres. Aparece en la vista general y en la portada del informe. Permanece en la sonda.

## 3. Herramientas autorizadas

![Paso Herramientas autorizadas, con dos servicios seleccionados](/img/flyby/es/setup-tools.png)

Seleccione los servicios de IA que la organización permite. Ninguno está seleccionado de forma predeterminada. Puede [cambiar la lista](tools.md) en cualquier momento.

## 4. Red {/* #4-network */}

![Paso Red, con los servidores DNS, el resolvedor ascendente, los exportadores y la red de administración](/img/flyby/es/setup-network.png)

Introduzca una dirección por línea, en IPv4 o IPv6.

| Campo | Qué introducir | Obligatorio |
| --- | --- | --- |
| **Servidores DNS del cliente autorizados a consultar la sonda** | Los servidores que reenviarán los dominios de IA, no los puestos de trabajo. Cualquier otro origen recibe `REFUSED`. | Sí |
| **Resolvedores ascendentes** | Los resolvedores que sus servidores DNS usan normalmente | Sí |
| **Exportadores de flujos autorizados** | La dirección de origen de cada cortafuegos o enrutador que exporta flujos. Sin ninguno, los servicios se detectan solo por DNS. | No |
| **Redes autorizadas a acceder a esta interfaz** | Sus redes de administración, en notación CIDR, por ejemplo `192.0.2.0/24`. Un campo vacío permite todas las redes. | No |

La sonda rechaza una configuración que no funcionaría:

| Mensaje | Corrección |
| --- | --- |
| Una de las líneas no es una dirección IP o una red válida. | Quite los nombres, los puertos y las direcciones locales como `127.0.0.1`. |
| Un resolvedor ascendente no puede ser también un servidor DNS declarado | Introduzca otro resolvedor. Las consultas entrarían en bucle. |
| Su propia dirección no está en las redes autorizadas | Añada la red desde la que se conecta. |

![Mensaje que aparece cuando un resolvedor es también un servidor DNS declarado](/img/flyby/es/setup-network-error.png)

## 5. Realizado por

Elija quién realiza el diagnóstico. La elección cambia el informe.

**Un socio, para su cliente.** Introduzca el nombre del socio, sus datos de contacto y su logotipo. Aparecen en el informe. El logotipo es obligatorio: PNG o JPEG, como máximo 512 KB y 2000 × 2000 píxeles.

![Paso Realizado por, con el nombre, los datos de contacto y el logotipo del socio](/img/flyby/es/setup-run-by.png)

**El propio cliente.** No se necesita ninguna otra información. El informe remite los próximos pasos a Milvago.

![Paso Realizado por, para una organización que realiza su propio diagnóstico](/img/flyby/es/setup-run-by-customer.png)

## 6. Resumen

![Paso Resumen, con todos los ajustes y enlaces para modificarlos](/img/flyby/es/setup-summary.png)

Revise los ajustes. Use los enlaces **Modificar** para corregir un paso y después seleccione **Finalizar**. Comienza la recopilación y se abre la vista general, todavía vacía:

![Vista general de una sonda nueva, antes de recibir datos](/img/flyby/es/overview-empty.png)

El nombre de la organización y los datos del socio ya no se pueden cambiar después de este paso. Las [herramientas autorizadas](tools.md) y los [ajustes de red](network.md) sí.

A continuación, [configure sus servidores DNS](dns.md).
