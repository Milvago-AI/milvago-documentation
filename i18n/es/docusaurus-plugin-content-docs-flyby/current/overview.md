---
sidebar_position: 2
title: Vista general
description: Resultados, niveles de evidencia, gráficos, entradas y alertas
---

# Vista general

La vista general muestra lo que se encontró en 24 horas, 7 días o 30 días. Se recarga cada 30 segundos.

![Vista general, con el resultado, las alertas, las tres cifras y los servicios detectados](/img/flyby/es/overview.png)

Las capturas de pantalla muestran datos ficticios de una sonda que lleva poco tiempo en marcha.

## El resultado

El título indica el número de servicios de IA no autorizados. La línea de debajo lo desglosa por [nivel de evidencia](#evidence-levels). Allí también se nombran los servicios que estaban ausentes el primer día del historial.

Elija el período arriba a la derecha. **Generar el informe** abre la página [Informe](report.md).

## Las tres cifras

![Volumen enviado, equipos y elusión del DNS](/img/flyby/es/overview-facts.png)

| Cifra | Significado |
| --- | --- |
| **Enviado a servicios no autorizados** | Volumen medido. La nota indica en cuántos servicios se pudo medir. |
| **Equipos** | El mayor número de equipos observados en un mismo servicio. No es un total. |
| **Elusión del DNS** | Conexiones a resolvedores DNS cifrados, que evitan sus servidores DNS |

## Servicios detectados

![Servicios detectados, con su evidencia, actividad, volumen y equipos](/img/flyby/es/overview-services.png)

Los servicios **Por tratar** aparecen primero y después los **Autorizados**.

| Columna | Significado |
| --- | --- |
| **Evidencia** | El nivel de evidencia, sobre todo el historial conservado |
| **Actividad** | Una casilla por hora o por día. El tono es relativo al pico del propio servicio: no lo use para comparar dos servicios. |
| **Resoluciones** | Consultas con éxito, una por minuto como máximo, y el número de días |
| **Enviado** | Volumen enviado y después recibido |
| **Equipos** | Número de equipos y después conexiones |

Use **Autorizar** o **Retirar** para cambiar el estado de un servicio. Consulte [Herramientas autorizadas](tools.md).

### Niveles de evidencia {/* #evidence-levels */}

| Nivel | Significado |
| --- | --- |
| **Confirmado por el tráfico** | Se midieron conexiones a direcciones usadas solo por este servicio, o su cortafuegos identificó el servicio en su exportación de flujos. |
| **Confirmado por resolución DNS** | El servicio se consultó en al menos 2 días o al menos 3 veces, sin prueba de tráfico. No se indica ningún volumen. |
| **Indicio aislado** | Menos consultas que las anteriores. |

El nivel de evidencia y el primer rastro usan todo el historial conservado, sea cual sea el período que seleccione.

### Leer las cifras

- **"—"** significa que no se pudo atribuir ningún volumen. No significa cero.
- **Las resoluciones** son un mínimo, porque las cachés DNS ocultan algunas consultas.
- **Los equipos** son un mínimo de los últimos 30 días. El recuento es el más alto alcanzado entre dos reinicios de la sonda.
- **"Al menos N"** significa que algunos equipos no se pudieron contar.
- **"No medible"** significa que la exportación se produce después del NAT, que han llegado muy pocos flujos para determinarlo, o que el servicio solo se observó desde direcciones IPv4 públicas. Un solo puesto de trabajo que use IA también puede parecer NAT.
- **Ausentes el primer día del historial conservado** no siempre significa nuevo. Cuando ya se conservan 30 días, puede haberse eliminado un rastro anterior.

## Gráfico de actividad

Seleccione una medida encima del gráfico. La hora o el día en curso está marcado, porque todavía está creciendo.

![Gráfico del volumen enviado a servicios de IA](/img/flyby/es/overview-chart-sent.png)

| Medida | Muestra |
| --- | --- |
| **Resoluciones** | Consultas de servicios de IA |
| **Volumen enviado** | Volumen medido enviado a servicios de IA |
| **Elusión** | Conexiones a resolvedores DNS cifrados |
| **Flujos** | Todos los flujos recibidos de los exportadores. Úselo para comprobar que funcionan sin interrupciones. |
| **Fuera del catálogo** | Consultas DNS que no deberían llegar a la sonda. El valor normal es cero. |

## Entradas de las últimas 24 horas {/* #inputs */}

Esta sección le indica si la sonda recibe datos.

![Entradas, con los contadores DNS, la comprobación de la configuración y una línea por exportador](/img/flyby/es/overview-inputs.png)

| Elemento | Significado |
| --- | --- |
| **Última consulta de un servidor DNS declarado** | Si sigue siendo antigua, compruebe la [configuración DNS](dns.md). |
| **Comprobación de la configuración** | Hora de la última prueba con `flyby-test.milvago.ai` |
| **Paquetes, Flujos** | Lo que envió el exportador |
| **Conservados** | Flujos que afectan a un servicio de IA o a una elusión |
| **Plantillas** | Debe ser al menos 1. Sin plantilla, no se pueden leer los flujos. |
| **Muestreo** | **ninguno**, o la tasa, por ejemplo `1:100` |
| **Visto por última vez, Últimos flujos (hora)** | Hora del último paquete y hora de los últimos flujos |

## Este diagnóstico

La última sección muestra la organización, el identificador del diagnóstico, quién lo realiza, la revisión del catálogo y las herramientas autorizadas. El mismo identificador aparece en el informe.

## Alertas {/* #alerts */}

Las alertas aparecen encima de las cifras. Son importantes para el diagnóstico: el informe repite las que afectan a las mediciones.

| Alerta | Qué hacer |
| --- | --- |
| Ninguna consulta DNS desde hace más de 6 horas | Compruebe la [configuración DNS](dns.md) con el dominio de prueba. |
| Consultas fuera del catálogo | Compruebe que sus servidores DNS reenvíen solo los dominios de IA. |
| Ningún resolvedor ascendente responde | Compruebe los resolvedores en la página **Red** y la ruta desde la sonda. |
| Ningún servidor DNS declarado ni resolvedor es utilizable | Ha introducido la dirección de la propia sonda. Corrija la página **Red**. |
| Ningún flujo desde hace más de 6 horas | Compruebe el exportador y la ruta de red. |
| Exportación después de la traducción de direcciones | Traslade la exportación al lado LAN, antes del NAT. |
| Registros de flujo perdidos | Compruebe el búfer de recepción, la carga del host y la ruta de red. Los volúmenes y los equipos son mínimos. |
| Interrupciones de la numeración de los flujos | Un exportador se reinició o dejó de enviar. La cantidad que falta no se puede medir. |
| Datagramas que no se pudieron decodificar | Es normal durante unos minutos después de un reinicio. Si continúa, compruebe el formato y el intervalo de las plantillas. |
| Búfer de recepción pequeño | [Aumente `net.core.rmem_max`](installation.md#prepare-the-host) en el host y reinicie el contenedor. |
| Catálogo de más de 30 días | [Actualice la imagen de la sonda](administration.md#update-the-probe). |
| Dominios añadidos por una actualización | Vuelva a aplicar la [configuración DNS](dns.md#after-a-catalog-update). |
| Menos de 256 MiB libres | Libere espacio en el volumen. |
| Límite de equipos alcanzado | Los recuentos afectados son mínimos. |
