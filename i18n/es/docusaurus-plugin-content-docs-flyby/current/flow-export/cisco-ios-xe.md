---
sidebar_position: 3
title: Cisco IOS XE
description: Exportar flujos de red desde Cisco IOS XE a Milvago Flyby
---

# Cisco IOS XE

:::caution

Esta guía sigue la [documentación del fabricante](https://www.cisco.com/c/en/us/support/index.html) y todavía no se ha validado en un dispositivo físico. Los comandos y los menús pueden variar según la versión.

:::

## Requisitos previos

- Acceso EXEC privilegiado; una plataforma y una licencia compatibles con Flexible NetFlow.
- La interfaz de origen del exportador tiene la dirección `192.0.2.1`, y esa dirección está declarada en la sonda, en el asistente o en la página **Red**.
- La sonda (`192.0.2.10`) es accesible desde el enrutador (VRF si corresponde).
- Use `netflow-v9` en UDP 2055, o `ipfix` en UDP 4739.

## Configuración

### 1. Registro de flujo

```
flow record FLY-RECORD-V4
 match ipv4 source address
 match ipv4 destination address
 match ipv4 protocol
 match transport source-port
 match transport destination-port
 collect transport tcp flags
 collect counter bytes long
 collect counter packets long
 collect timestamp absolute first
 collect timestamp absolute last
```

- En versiones anteriores, las líneas de marca de tiempo son `collect timestamp sys-uptime first` / `last`.
- Para IPv6, cree un segundo registro con `match ipv6 source address`, `match ipv6 destination address`, `match ipv6 protocol` y las mismas líneas transport/collect.

### 2. Exportador de flujos

```
flow exporter FLY-EXPORTER
 destination 192.0.2.10
 source GigabitEthernet0/2
 transport udp 2055
 export-protocol netflow-v9
 template data timeout 600
```

- `source` debe ser la interfaz cuya dirección es `192.0.2.1` (una loopback es válida).
- Para IPFIX: `transport udp 4739` y `export-protocol ipfix`.
- Con una VRF, añada `vrf <name>` en el exportador si la sonda está en esa VRF.

### 3. Monitor de flujo

```
flow monitor FLY-MONITOR-V4
 record FLY-RECORD-V4
 exporter FLY-EXPORTER
 cache timeout active 60
 cache timeout inactive 15
```

Repita para IPv6 con `FLY-RECORD-V6` si es necesario.

### 4. Aplicar en la interfaz LAN

```
interface GigabitEthernet0/1
 ip flow monitor FLY-MONITOR-V4 input
```

Si creó el monitor IPv6, añada también `ipv6 flow monitor FLY-MONITOR-V6 input` a la interfaz.

Flexible NetFlow no usa muestreo a menos que configure un muestreador; no añada ninguno.

## Asegurarse de que la exportación es anterior al NAT

- Aplique el monitor en `input` en la interfaz **inside** (LAN). Las funciones de entrada se ejecutan antes de la traducción NAT outside, por lo que se registra la propia dirección del puesto de trabajo.
- **No** lo aplique en `output` en la interfaz outside, ni en `input` en la interfaz outside del lado de Internet: esos registros llevan direcciones traducidas.
- Limitación conocida: el orden de NetFlow y NAT en la cadena de procesamiento puede variar en algunas plataformas y versiones (por ejemplo, para el tráfico de inside a outside en ciertos modelos ASR/ISR). Si la sonda genera la alerta de exportación después de la traducción de direcciones, compare las direcciones de origen exportadas con una captura y mueva el monitor.

## Nombres de aplicación y de host

Use Flexible NetFlow sobre IPFIX. En el registro de flujo, añada `collect application name` y, opcionalmente, `collect application http host`. En el exportador, añada `option application-table` para que la sonda pueda resolver los ID de aplicación en nombres.

## Verificación

```
show flow monitor FLY-MONITOR-V4 cache
show flow exporter FLY-EXPORTER statistics
show flow interface GigabitEthernet0/1
```

- La caché muestra direcciones de origen que son direcciones (privadas) de puestos de trabajo, no la dirección del conjunto NAT.
- Las estadísticas del exportador muestran que los paquetes enviados aumentan y que no hay fallos de envío.

En la sonda: **Entradas de las últimas 24 horas**, en la vista general, muestra paquetes, flujos y plantillas de `192.0.2.1` en pocos minutos.
