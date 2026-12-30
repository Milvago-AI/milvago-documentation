---
sidebar_position: 6
title: Preguntas frecuentes
description: Respuestas breves para administradores y socios
---

# Preguntas frecuentes

## ¿Flyby bloquea los servicios de IA?

No. Solo observa. Para aplicar reglas de uso, use [Milvago AI](/docs/).

## ¿Puede ver lo que escriben los empleados?

No. Nunca ve el contenido de una conexión. Cuenta consultas, conexiones y volumen.

## ¿Puede nombrar a las personas o los equipos implicados?

No. Cuenta los equipos con huellas con clave y nunca muestra una dirección interna. No conoce los nombres de usuario.

## ¿Envía datos a Milvago?

No. Sus únicas conexiones salientes van a los resolvedores DNS que usted declare. No hay telemetría.

## ¿Necesita la exportación de flujos?

No. El DNS por sí solo muestra qué servicios se consultan. Los flujos añaden el volumen, las conexiones y un número de equipos.

## ¿Por qué ChatGPT no tiene volumen y Claude sí?

Algunos servicios usan direcciones reservadas para ellos: su tráfico se puede medir. Otros comparten direcciones con muchos sitios. Su volumen solo aparece si su cortafuegos [indica la aplicación o el host](flow-export/index.md#application-and-host-names).

## ¿Cuánto tiempo debe estar en marcha?

El suficiente para cubrir la actividad normal, por ejemplo unas cuantas semanas de trabajo completas. La sonda conserva como máximo 30 días.

## ¿Puede una sonda cubrir varias sedes?

Sí, si sus servidores DNS y sus exportadores pueden alcanzarla. El informe no separa las sedes. Use una sonda por sede para compararlas.

## ¿Puede usarse una sonda para varios clientes?

No. Una sonda contiene un solo diagnóstico. Use un contenedor nuevo y un volumen nuevo para cada organización.

## ¿Qué ocurre si la sonda se detiene?

La resolución de nombres continúa a través de su resolvedor habitual. El diagnóstico tiene un hueco durante ese tiempo. Consulte [Si la sonda se detiene](dns.md#if-the-probe-stops).

## ¿Puedo añadir un servicio de IA al catálogo?

No. El catálogo forma parte de la imagen y está firmado. Puede [compartir las direcciones desconocidas](administration.md#help-improve-the-catalog) con Milvago.

## ¿Ve al personal que trabaja desde casa?

Solo si su DNS o su tráfico pasan por su red, por ejemplo mediante una VPN que use sus servidores DNS.
