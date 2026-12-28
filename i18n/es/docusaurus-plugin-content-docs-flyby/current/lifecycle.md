---
sidebar_position: 6
title: Recopilación y datos
description: Estado de la recopilación, informes conservados y purga
---

# Recopilación y datos

La página **Ciclo de vida** muestra el estado de la recopilación, conserva informes en la sonda y purga los datos.

![Página Recopilación y datos, con dos informes conservados](/img/flyby/es/lifecycle.png)

## Estado de la recopilación

| Estado | Significado |
| --- | --- |
| **Recopilación en curso** | La sonda registra datos. La página muestra la fecha de inicio y la fecha más antigua conservada. |
| **Datos recopilados purgados** | La sonda retransmite el DNS pero no registra nada más. |

No hay botón de parada ni fecha de fin. La sonda conserva los últimos 30 días y elimina los datos anteriores a medida que envejecen.

## Conservar un informe {/* #keep-a-report */}

1. En **Conservar un informe**, elija el idioma y el formato.
2. Seleccione **Conservar el informe**.

El informe aparece en **Informes conservados**. Seleccione su nombre para abrirlo, o **Eliminar** para quitarlo. La sonda conserva como máximo 50 archivos o 64 MiB. Cuando el espacio está lleno, elimine informes antes de conservar otro.

Los informes conservados permanecen después de una purga.

## Purga {/* #purge */}

:::danger

Una purga es irreversible. Descargue o conserve primero los informes que necesite.

:::

1. En **Purga**, marque la casilla de confirmación.
2. Introduzca la contraseña del administrador.
3. Seleccione **Purgar los datos recopilados**.

![Página después de una purga: la recopilación ha terminado y solo quedan los informes conservados](/img/flyby/es/lifecycle-purged.png)

| Se elimina | Se conserva |
| --- | --- |
| Actividad, contadores, direcciones y huellas | Informes conservados |
| Nombre de la organización y datos del socio | Cuenta de administrador y certificado |
| Herramientas autorizadas y su historial | Servidores DNS, resolvedores ascendentes y redes autorizadas |
| Exportadores declarados y registro de inicios de sesión | Catálogo |

Después de una purga, la sonda no registra nada más. Sigue retransmitiendo el DNS hasta que usted [retire la configuración DNS](dns.md#remove-the-configuration). Para realizar un nuevo diagnóstico, empiece con un volumen de datos nuevo.
