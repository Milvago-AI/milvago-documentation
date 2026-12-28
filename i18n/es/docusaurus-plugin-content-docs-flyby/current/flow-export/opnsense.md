---
sidebar_position: 7
title: OPNsense
description: Exportar flujos de red desde OPNsense a Milvago Flyby
---

# OPNsense

:::caution

Esta guía sigue la [documentación del fabricante](https://docs.opnsense.org) y todavía no se ha validado en un dispositivo físico. Los comandos y los menús pueden variar según la versión.

:::

## Requisitos previos

- Acceso de administrador a la interfaz web de OPNsense.
- La sonda (`192.0.2.10`) es accesible desde OPNsense.
- La dirección de origen del exportador `192.0.2.1` (la dirección de OPNsense desde la que sale la exportación) está declarada en la sonda, en el asistente o en la página **Red**.
- Use NetFlow v9 (UDP 2055) o IPFIX (UDP 4739) si su versión lo ofrece; la sonda no admite la v5.

## Configuración

Reporting > NetFlow > pestaña Capture:

| Ajuste | Valor |
|---|---|
| Listening interfaces | **LAN** (solo la interfaz interna) |
| WAN interfaces | la interfaz orientada a Internet (la captura la usa para determinar el sentido del tráfico) |
| Version | `9` (o IPFIX si aparece en la lista) |
| Destination | `192.0.2.10:2055` (o `192.0.2.10:4739` para IPFIX) |
| Egress only | sin marcar |
| Capture local | sin marcar, salvo que necesite el tráfico del propio cortafuegos |

Notas:

- Añada el destino como `address:port`. Se pueden indicar varios destinos, separados por comas; no mantenga un colector que no se use.
- Haga clic en Apply y compruebe que el servicio de captura está en ejecución.
- Es posible que el tiempo de espera activo/inactivo y el intervalo de las plantillas no se puedan configurar en la interfaz web. En ese caso, acepte los valores predeterminados y compruebe en la sonda que las plantillas llegan con regularidad (**Entradas de las últimas 24 horas**, en la vista general); si el intervalo supera los 10 minutos o los flujos se notifican con retraso, revíselo con la documentación del fabricante para su versión.
- La interfaz no ofrece muestreo; déjelo así.
- La sonda no necesita la pestaña Reporting > NetFlow > Cache (agregación local de datos); puede permanecer desactivada.

## Asegurarse de que la exportación es anterior al NAT

- La captura sigue las interfaces indicadas en "Listening interfaces". Seleccione solo **LAN**. Los paquetes observados en LAN todavía llevan la dirección del puesto de trabajo, ya que el NAT de origen se aplica en la interfaz orientada a Internet.
- **No** seleccione la interfaz WAN como interfaz de escucha: allí los flujos muestran la dirección traducida y la sonda generaría la alerta de exportación después de la traducción de direcciones.
- Limitación conocida: si existen varias interfaces o VLAN en el lado LAN, seleccione cada una de ellas (no su puerto padre).

## Nombres de aplicación y de host

Este exportador no tiene campo de aplicación ni de host: el volumen se atribuye solo a las direcciones exclusivas de un servicio, y la evidencia DNS cubre el resto.

## Verificación

- Reporting > NetFlow > Capture: el servicio aparece en ejecución.
- Interfaces > Diagnostics > Packet Capture: interfaz hacia la sonda, host `192.0.2.10`, puerto 2055 (o 4739); deberían aparecer paquetes de `192.0.2.1`.
- **Entradas de las últimas 24 horas**, en la vista general de la sonda: paquetes, flujos y plantillas de `192.0.2.1` en pocos minutos; ninguna alerta de exportación después de la traducción de direcciones.
