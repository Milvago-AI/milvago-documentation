---
sidebar_position: 1
title: Configurar el DNS
description: Reenviar a la sonda los dominios de los servicios de IA
---

# Configurar el DNS

Sus servidores DNS reenvían a la sonda solo los dominios de los servicios de IA conocidos. La sonda es la primera de la lista y su resolvedor habitual el segundo. Todos los demás nombres siguen su camino actual.

## Descargar la configuración

1. En Flyby, abra **Configuración DNS**.
2. Introduzca la dirección de la sonda, tal como la alcanzan sus servidores DNS, y la dirección de su resolvedor habitual. Las dos deben ser distintas.
3. Elija el archivo para su servidor DNS y seleccione **Descargar**.

![Página Configuración DNS](/img/flyby/es/dns.png)

Lo que escribe en esta página no se guarda.

## Aplicarla

| Servidor DNS | Archivos | Guía |
| --- | --- | --- |
| Windows Server | `flyby-dns-install.ps1`, `flyby-dns-uninstall.ps1` | [Windows Server](dns/windows-server.md) |
| BIND | `flyby-bind.conf` | [BIND](dns/bind.md) |
| Unbound | `flyby-unbound.conf` | [Unbound](dns/unbound.md) |
| dnsmasq | `flyby-dnsmasq.conf` | [dnsmasq](dns/dnsmasq.md) |

Pruebe la configuración en un servidor DNS antes de aplicarla a los demás. Cada servidor debe estar declarado en la página **Red**.

## Cómo eligen los servidores entre la sonda y su resolvedor

Windows Server consulta primero a la sonda. BIND, Unbound y dnsmasq eligen según el tiempo de respuesta: si su resolvedor habitual responde más rápido, la mayoría de las consultas puede evitar la sonda. Los servicios se siguen detectando con el tiempo, pero el número de resoluciones es inferior al real.

## Comprobar que funciona {/* #check-that-it-works */}

Desde un puesto de trabajo, ejecute:

```bash
nslookup flyby-test.milvago.ai
```

La vista general muestra entonces cuándo se resolvió el dominio de prueba, en **Comprobación de la configuración**. La prueba nunca cuenta como uso de IA.

Con BIND, Unbound o dnsmasq, una sola prueba puede ir al resolvedor habitual. Espere a que la respuesta salga de la caché y repítala.

## Después de una actualización del catálogo {/* #after-a-catalog-update */}

Una nueva imagen de la sonda puede añadir dominios. Cuando la vista general muestre una alerta sobre dominios añadidos, descargue de nuevo el archivo y aplíquelo en cada servidor DNS.

## Si la sonda se detiene {/* #if-the-probe-stops */}

Su resolvedor habitual responde en segundo lugar, por lo que la resolución de nombres continúa. El diagnóstico no ve las consultas respondidas durante ese tiempo.

Con dnsmasq, los dominios de IA pueden fallar durante unos 20 segundos antes de que use el resolvedor habitual. Consulte [dnsmasq](dns/dnsmasq.md#if-the-probe-stops).

## Retirar la configuración {/* #remove-the-configuration */}

Retírela de cada servidor DNS **antes** de detener la sonda definitivamente. Cada guía indica los pasos. Para eliminarlo todo, siga [Desinstalar](uninstall.md).
