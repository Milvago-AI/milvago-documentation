---
sidebar_position: 8
title: Otro equipo
description: Exportar los flujos de red de un equipo sin guía propia
---

# Otro equipo

¿Su cortafuegos, enrutador o conmutador no tiene guía aquí? Puede funcionar con Flyby si exporta **NetFlow v9** o **IPFIX**. Busque "NetFlow", "IPFIX" o "flow export" en la documentación del fabricante.

:::caution

Milvago no ha validado estos ajustes en todos los equipos. Pruebe primero en un equipo piloto.

:::

## Ajustes que debe aplicar

| Ajuste | Valor |
| --- | --- |
| Dirección del colector | La dirección de la sonda, por ejemplo `192.0.2.10` |
| Formato y puerto | NetFlow v9 en UDP `2055`, o IPFIX en UDP `4739` |
| Dirección de origen | La dirección declarada en la página **Red**, por ejemplo `192.0.2.1` |
| Interfaz | El lado LAN, antes del NAT |
| Temporizador de flujos activos | 60 segundos |
| Temporizador de flujos inactivos | 15 segundos |
| Intervalo de envío de plantillas | 10 minutos como máximo |
| Muestreo | Ninguno (1:1) |

Exporte ambos sentidos del tráfico, e IPv6 si su red lo utiliza. Si el equipo permite elegir los campos, incluya los que figuran en los [requisitos](index.md#requirements).

## Nombres de aplicación y de host

Si su equipo puede añadirlos a la exportación, active uno de estos campos:

| Campo | Número |
| --- | --- |
| Nombre de aplicación (`applicationName`) | 96 |
| Identificador de aplicación (`applicationId`), con la tabla que da los nombres | 95 |
| Host HTTP (`httpRequestHost`) | 460 |

Sin ellos, el volumen se atribuye solo a las direcciones que usa un único servicio. El DNS cubre el resto.

## Si el equipo no puede exportar

- **Solo NetFlow v5 o sFlow:** la sonda no lee estos formatos. Compruebe si una actualización añade NetFlow v9 o IPFIX.
- **Otro equipo en el trayecto:** exporte desde un enrutador o conmutador interno que vea el tráfico antes del NAT.
- **Ninguna exportación posible:** utilice [solo el DNS](../dns.md). El diagnóstico enumera los servicios resueltos, sin volumen ni número de máquinas.

## Comprobar que funciona

1. Declare el exportador en la página **Red** o en el asistente.
2. Active la exportación y abra algunos sitios web desde un equipo de trabajo.
3. En la vista general, consulte las **Entradas de las últimas 24 horas**. Los paquetes, flujos y plantillas deben aparecer en pocos minutos.

Si no aparece nada, consulte la [tabla de comprobaciones](index.md#check-that-it-works).
