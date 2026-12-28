---
sidebar_position: 6
title: pfSense
description: Exportar flujos de red desde pfSense a Milvago Flyby
---

# pfSense

:::caution

Esta guía sigue la [documentación del fabricante](https://docs.netgate.com/pfsense) y todavía no se ha validado en un dispositivo físico. Los comandos y los menús pueden variar según la versión.

:::

## Requisitos previos

- Acceso de administrador a la interfaz web de pfSense.
- Acceso a Internet en el cortafuegos para instalar el paquete (o un origen de paquetes sin conexión).
- La sonda (`192.0.2.10`) es accesible desde pfSense.
- La dirección de origen del exportador `192.0.2.1` (la dirección de pfSense desde la que sale la exportación) está declarada en la sonda, en el asistente o en la página **Red**. El origen sigue la tabla de enrutamiento; use la interfaz que tiene esa dirección, o una ruta flotante/saliente si es necesario.
- pfSense no tiene un exportador NetFlow integrado; se usa el paquete `softflowd`.

## Configuración

### 1. Instalar

System > Package Manager > Available Packages > buscar `softflowd` > Install.

### 2. Configurar

Services > softflowd:

| Ajuste | Valor |
|---|---|
| Enable | marcado |
| Interface(s) | **LAN** (solo la interfaz interna) |
| Host | `192.0.2.10` |
| Port | `2055` (NetFlow v9) o `4739` (IPFIX) |
| Netflow version | `9` (o `10` para IPFIX, si se ofrece) |
| Sampling | ninguno / 1:1 (dejar vacío) |
| Flow tracking level | full (requiere IP de origen y destino, puertos y protocolo) |
| Max flows | suficientemente alto para el número de conexiones (por ejemplo, 8192 o más) |

Guarde y aplique. Tiempos de espera:

- Si el formulario muestra ajustes de caducidad, establezca la duración máxima del flujo (active timeout) en 60 s y la caducidad por inactividad en 15 s.
- Si no los muestra, añada las opciones equivalentes de softflowd en el campo de opciones adicionales del paquete, si existe (`-t maxlife=60 -t general=15 -t tcp=15`), o acepte los valores predeterminados del paquete y tenga en cuenta que los flujos de larga duración se notificarán con retraso. Los valores predeterminados del paquete pueden superar los temporizadores recomendados.
- softflowd reenvía las plantillas v9/IPFIX con frecuencia (cada pocos paquetes), por lo que se cumple la regla de los 10 minutos para las plantillas.

### 3. Regla de cortafuegos

Si la sonda está detrás de otra interfaz, asegúrese de que se permita el tráfico UDP saliente de pfSense a `192.0.2.10` en el puerto elegido (de forma predeterminada no se requieren reglas para el tráfico originado en el propio cortafuegos).

## Asegurarse de que la exportación es anterior al NAT

- softflowd captura los paquetes en la interfaz a la que está vinculado. Vincúlelo a **LAN**: allí los paquetes llevan la propia dirección del puesto de trabajo, porque el NAT saliente se produce en la interfaz WAN.
- **No** lo vincule a WAN, ni a ambas: los flujos WAN muestran la dirección traducida y la sonda generaría la alerta de exportación después de la traducción de direcciones.
- Limitación conocida: si LAN es un puente o la interfaz padre de una VLAN, seleccione la interfaz que realmente tiene las direcciones IP de los puestos de trabajo (el puente o la interfaz VLAN), no sus puertos miembros.

## Nombres de aplicación y de host

Este exportador no tiene campo de aplicación ni de host: el volumen se atribuye solo a las direcciones exclusivas de un servicio, y la evidencia DNS cubre el resto.

## Verificación

- Status > Services: `softflowd` está en ejecución.
- Diagnostics > Packet Capture: interfaz LAN (o la interfaz de salida hacia la sonda), protocolo UDP, puerto 2055 (o 4739); confirme los paquetes de `192.0.2.1` a `192.0.2.10`.
- Shell (opcional): `softflowctl dump-flows` (si está presente) lista los flujos activos con direcciones de origen privadas.

En la sonda: **Entradas de las últimas 24 horas**, en la vista general, muestra paquetes, flujos y plantillas de `192.0.2.1` en pocos minutos.
