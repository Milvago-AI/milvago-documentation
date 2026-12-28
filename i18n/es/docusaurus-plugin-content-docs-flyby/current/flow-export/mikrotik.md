---
sidebar_position: 5
title: MikroTik (RouterOS)
description: Exportar flujos de red desde MikroTik (RouterOS) a Milvago Flyby
---

# MikroTik (RouterOS)

:::caution

Esta guía sigue la [documentación del fabricante](https://help.mikrotik.com) y todavía no se ha validado en un dispositivo físico. Los comandos y los menús pueden variar según la versión.

:::

## Requisitos previos

- Acceso de administrador al enrutador (WinBox, WebFig o CLI).
- Traffic Flow admite NetFlow v9 e IPFIX (RouterOS v7); no use la versión 5 (la sonda no la admite).
- La sonda (`192.0.2.10`) es accesible desde el enrutador.
- La dirección de origen del exportador `192.0.2.1` está asignada al enrutador y declarada en la sonda, en el asistente o en la página **Red**.
- La LAN es una interfaz puente, aquí `bridge-lan`.

## Configuración

### 1. Activar Traffic Flow solo en la interfaz LAN

```
/ip traffic-flow
set enabled=yes interfaces=bridge-lan \
    active-flow-timeout=1m inactive-flow-timeout=15s \
    cache-entries=128k
```

No deje `interfaces=all` (véase más abajo). No active `packet-sampling`.

WinBox: IP > Traffic Flow > Settings.

### 2. Destino (la sonda)

NetFlow v9, UDP 2055:

```
/ip traffic-flow target
add dst-address=192.0.2.10 port=2055 version=9 \
    src-address=192.0.2.1 \
    v9-template-refresh=20 v9-template-timeout=10m
```

IPFIX en su lugar, UDP 4739:

```
/ip traffic-flow target
add dst-address=192.0.2.10 port=4739 version=ipfix \
    src-address=192.0.2.1
```

- `v9-template-timeout=10m` (600 s) cumple el requisito de actualización de las plantillas. En algunas versiones, el destino IPFIX tiene una opción de plantilla equivalente; compruebe `?` en la suya.
- `src-address` debe coincidir con el exportador declarado.
- Use un valor de `cache-entries` suficientemente alto para su número de conexiones; si la caché se llena, se pierden flujos.

## Asegurarse de que la exportación es anterior al NAT

- Traffic Flow informa sobre las interfaces que usted indique. Con `interfaces=bridge-lan`, los paquetes se observan en el lado LAN, donde la dirección del puesto de trabajo todavía está presente.
- **No** use `interfaces=all` ni incluya la interfaz WAN: los flujos vistos en la interfaz WAN llevan la dirección traducida (enmascarada) y además duplicarían el tráfico.
- Si los puertos LAN son puertos de un puente, indique el propio puente (`bridge-lan`), no los puertos individuales.
- Limitación conocida: Traffic Flow no ve las conexiones tratadas por FastTrack después de los primeros paquetes, por lo que los volúmenes pueden quedar subestimados. Desactive la regla FastTrack (`/ip firewall filter`) mientras la sonda recopila datos, si el enrutador puede soportar la carga. La descarga de hardware del puente también puede ocultar tráfico a Traffic Flow; compruébelo en su modelo.

## Nombres de aplicación y de host

Este exportador no tiene campo de aplicación ni de host: el volumen se atribuye solo a las direcciones exclusivas de un servicio, y la evidencia DNS cubre el resto.

## Verificación

```
/ip traffic-flow print
/ip traffic-flow target print
/tool sniffer quick ip-address=192.0.2.10 port=2055
```

- El sniffer debería mostrar paquetes UDP de `192.0.2.1` a `192.0.2.10:2055` (o 4739).
- Examine algunas cargas útiles capturadas, o `/ip firewall connection print`, para confirmar que las direcciones de los puestos de trabajo son las de la LAN.

En la sonda: **Entradas de las últimas 24 horas**, en la vista general, muestra paquetes, flujos y plantillas de `192.0.2.1` en pocos minutos.
