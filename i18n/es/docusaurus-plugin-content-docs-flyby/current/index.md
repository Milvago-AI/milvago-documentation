---
sidebar_position: 1
slug: /
title: Milvago Flyby
description: Diagnóstico de red del Shadow AI, sin agente
---

# Milvago Flyby

Milvago Flyby es una sonda de red gratuita que muestra qué servicios de IA se usan en una red sin la aprobación de la organización. No necesita ningún agente en los puestos de trabajo. Un socio de TI puede desplegarla para un cliente, o la organización puede ejecutarla ella misma.

La sonda recopila datos mientras usted la deje en marcha y conserva los últimos 30 días de historial. Puede generar un informe en cualquier momento, en HTML o PDF, en inglés, francés, español o portugués de Brasil.

![Vista general de Milvago Flyby](/img/flyby/es/overview.png)

## Cómo funciona

La sonda lee dos fuentes:

| Fuente | Qué configura usted | Qué muestra |
| --- | --- | --- |
| **DNS** | Sus servidores DNS reenvían a la sonda solo los dominios de los servicios de IA conocidos | Qué servicios se consultan |
| **Flujos de red** | Sus cortafuegos o enrutadores exportan NetFlow v9 o IPFIX a la sonda | Volumen medido, conexiones y equipos, cuando se pueden atribuir a un servicio |

La sonda devuelve las respuestas DNS sin modificarlas. No bloquea ni redirige nada. Sus únicas conexiones salientes van a los resolvedores DNS que usted declare.

Puede empezar solo con DNS. Añada la exportación de flujos para medir el tráfico.

## Qué no muestra {/* #what-it-does-not-show */}

- quién usó un servicio, ni qué se envió;
- si una cuenta es corporativa o personal;
- el personal que está fuera de la red, o cuyo DNS no pasa por sus servidores;
- los servicios que no están en el [catálogo](catalog.md);
- el volumen enviado a servicios alojados en infraestructura compartida, salvo que su cortafuegos indique la aplicación o el host.

Un servicio detectado no es una prueba de uso. Un servicio que no se ha detectado puede estar en uso.

## Flyby o Milvago AI

| | Milvago Flyby | Milvago AI |
| --- | --- | --- |
| Finalidad | Diagnosticar el uso de la IA desde la red | Supervisar y gobernar el uso de la IA |
| Instalación | Un contenedor y una configuración de red | Un servidor, con un agente y una extensión de navegador en los dispositivos |
| Nivel de detalle | Servicios, evidencia, volumen y un número mínimo de equipos | Dispositivos, usuarios, aplicaciones y conversaciones, según su configuración de privacidad y su edición |
| Control | Ninguno | Reglas de uso firmadas que se aplican en los dispositivos |

Después de un diagnóstico, use [Milvago AI](/docs/) para actuar sobre lo que ha encontrado.

## Pasos

Para una primera prueba, siga el [Inicio rápido](quick-start.md). Para un despliegue completo:

1. [Instale la sonda](installation.md).
2. [Complete el asistente de primer arranque](first-start.md).
3. [Reenvíe los dominios de IA desde sus servidores DNS](dns.md).
4. [Exporte los flujos de red](flow-export/index.md), si quiere medir el tráfico.
5. [Lea la vista general](overview.md) y después [genere el informe](report.md).
6. [Desinstale](uninstall.md) cuando termine el diagnóstico.

Antes de empezar, lea la [página de privacidad](privacy.md) e informe al personal según exija la legislación local.
