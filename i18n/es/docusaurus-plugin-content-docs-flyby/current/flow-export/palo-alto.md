---
sidebar_position: 4
title: Palo Alto Networks (PAN-OS)
description: Exportar flujos de red desde Palo Alto Networks (PAN-OS) a Milvago Flyby
---

# Palo Alto Networks (PAN-OS)

:::caution

Esta guía sigue la [documentación del fabricante](https://docs.paloaltonetworks.com) y todavía no se ha validado en un dispositivo físico. Los comandos y los menús pueden variar según la versión.

:::

## Requisitos previos

- Acceso de administrador al cortafuegos (interfaz web o CLI), y la posibilidad de hacer commit.
- PAN-OS exporta **solo NetFlow v9**; use UDP 2055. IPFIX no está disponible en esta plataforma.
- La sonda (`192.0.2.10`) es accesible desde el cortafuegos.
- La dirección desde la que exporta el cortafuegos (aquí `192.0.2.1`) está declarada en la sonda, en el asistente o en la página **Red**.
- Sin muestreo: exporte todos los flujos (1:1). Si alguna vez se aplica muestreo, los volúmenes se escalan y pueden perderse las conexiones cortas; el informe lo indica.
- La interfaz LAN es una interfaz de capa 3 (por ejemplo, `ethernet1/2`). NetFlow no está disponible en todos los tipos de interfaz (por ejemplo, las interfaces de capa 2 o de túnel); consulte la documentación de su versión.

## Configuración (interfaz web)

### 1. Perfil de servidor NetFlow

Device > Server Profiles > NetFlow > Add:

- Name: `FLY-NETFLOW`
- Template Refresh Rate: 10 minutos (y el contador de paquetes, si se ofrece, con su valor predeterminado)
- Active Timeout: 1 minuto (= 60 s)
- Export Enterprise Fields: déjelo desactivado, salvo que quiera el App-ID (vea más abajo la sección sobre nombres de aplicación y de host)
- Servers > Add: name `probe`, NetFlow Server `192.0.2.10`, Port `2055`

PAN-OS no tiene un ajuste independiente de tiempo de espera por inactividad; los flujos también se exportan cuando termina una sesión.

### 2. Asignar el perfil a la interfaz LAN

Network > Interfaces > Ethernet > `ethernet1/2` > Config (o Advanced) > **NetFlow Profile** = `FLY-NETFLOW` > OK.

### 3. Dirección de origen del exportador

De forma predeterminada, la exportación sale por la interfaz que selecciona la ruta hacia la sonda. Para forzar `192.0.2.1`, defina una ruta de servicio: Device > Setup > Services > Service Route Configuration > Customize > NetFlow > elija la interfaz/dirección de origen. Después haga commit.

## Configuración (esquema CLI)

```
set shared server-profile netflow FLY-NETFLOW export-enterprise-fields no
set shared server-profile netflow FLY-NETFLOW template-refresh-rate minutes 10
set shared server-profile netflow FLY-NETFLOW active-timeout 1
set shared server-profile netflow FLY-NETFLOW server probe host 192.0.2.10 port 2055
set network interface ethernet ethernet1/2 layer3 netflow-profile FLY-NETFLOW
commit
```

La sintaxis varía según la versión; use el autocompletado `?` para confirmarla.

## Asegurarse de que la exportación es anterior al NAT

- Asigne el perfil NetFlow solo a la interfaz **interna (LAN)**, para que los flujos se observen en el lado LAN, donde la dirección del puesto de trabajo todavía está presente.
- **No** lo asigne a la interfaz orientada a Internet (untrust): allí los registros llevan direcciones traducidas.
- Limitación conocida: los registros contienen las direcciones originales tal como se ven en la interfaz de entrada; confirme en su versión que el campo de dirección de origen es el anterior al NAT (véase Verificación). Si los campos NAT se exportan como elementos adicionales, la sonda usa solo los campos estándar de dirección de origen y destino indicados en [Exportar los flujos de red](index.md#requirements).

## Nombres de aplicación y de host

En Device > Server Profiles > NetFlow, marque **PAN-OS Field Types**. El perfil exporta entonces el App-ID (campo 56701). El esquema CLI anterior deja desactivados los campos enterprise: actívelos para exportar el App-ID (compruebe el nombre exacto de la opción en el dispositivo).

## Verificación

- En el cortafuegos, confirme que el perfil aparece en la interfaz (Network > Interfaces) y que el commit se completó correctamente.
- Capture en el lado de la sonda el tráfico `udp port 2055` procedente de `192.0.2.1`. Las direcciones de origen contenidas en los registros de flujo deben ser las de los equipos.
- En la sonda, **Entradas de las últimas 24 horas** muestra paquetes, flujos y plantillas de `192.0.2.1` en pocos minutos. No debería aparecer ninguna alerta de exportación después de la traducción de direcciones.
