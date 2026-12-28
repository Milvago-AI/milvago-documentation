---
sidebar_position: 1
title: Exportar los flujos de red
description: Enviar registros NetFlow v9 o IPFIX a la sonda
---

# Exportar los flujos de red

La exportación de flujos permite a la sonda medir el tráfico hacia los servicios de IA. Es opcional: sin ella, el diagnóstico se basa solo en el DNS.

## Guías

| Plataforma | Nombres de aplicación o de host |
| --- | --- |
| [FortiGate (FortiOS)](fortigate.md) | Sí, con control de aplicaciones |
| [Cisco IOS XE](cisco-ios-xe.md) | Sí, mediante IPFIX |
| [Palo Alto Networks (PAN-OS)](palo-alto.md) | Sí, con App-ID |
| [MikroTik (RouterOS)](mikrotik.md) | No |
| [pfSense](pfsense.md) | No |
| [OPNsense](opnsense.md) | No |
| [Otro equipo](other.md) | Según el equipo |

:::caution

Estas guías siguen la documentación de cada fabricante y todavía no se han validado en dispositivos físicos. Los menús y los comandos pueden variar según la versión. Pruebe primero en un dispositivo piloto.

:::

En los ejemplos, la sonda es `192.0.2.10` y el exportador es `192.0.2.1`. Sustitúyalos por sus propias direcciones.

## Requisitos {/* #requirements */}

- **Formato:** NetFlow v9 en UDP 2055, o IPFIX en UDP 4739. NetFlow v5 y sFlow no son compatibles.
- **Ubicación:** exporte en el lado LAN, antes de la traducción de direcciones (NAT). Después del NAT, la sonda no puede contar los equipos.
- **Dirección de origen:** debe coincidir con un exportador declarado en el asistente o en la página **Red**.
- **Temporizadores:** 60 segundos para los flujos activos y 15 segundos para los flujos inactivos. Envíe las plantillas al menos cada 10 minutos.
- **Muestreo:** ninguno (1:1). Con muestreo, los volúmenes se escalan y pueden perderse las conexiones cortas. El informe lo indica.
- **Campos:** direcciones y puertos de origen y destino, protocolo, bytes, paquetes, horas de inicio y fin, e indicadores TCP si están disponibles.

La sonda conserva solo los totales de los flujos hacia servicios de IA. Todo lo demás lo descarta en memoria.

## Nombres de aplicación y de host {/* #application-and-host-names */}

La mayoría de los servicios de IA funcionan en infraestructura compartida, por lo que una dirección por sí sola no los identifica. Si su cortafuegos añade el nombre de la aplicación o del host a su exportación, la sonda puede atribuir volumen, conexiones y equipos al servicio.

La sonda compara cada nombre con su catálogo en memoria. Descarta todo nombre que no corresponda a ningún servicio.

## Comprobar que funciona {/* #check-that-it-works */}

En la vista general, consulte **Entradas de las últimas 24 horas**. En pocos minutos deberían aparecer paquetes, flujos y plantillas de cada exportador.

| Qué ve | Qué comprobar |
| --- | --- |
| Nada | La dirección del exportador declarada, la dirección de la sonda, el puerto UDP y cualquier cortafuegos en la ruta |
| Paquetes pero no plantillas | El intervalo de las plantillas; espere un intervalo completo |
| Una alerta sobre la exportación después de la traducción de direcciones | Traslade la exportación a la interfaz LAN, antes del NAT |
| Menos equipos de lo esperado | El muestreo, o una interfaz que no se exporta |
