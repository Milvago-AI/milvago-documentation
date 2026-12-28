---
sidebar_position: 4
title: Informe
description: Previsualizar, descargar, conservar y presentar el informe de diagnóstico
---

# Informe

El informe cubre el historial conservado, como máximo 30 días, hasta el momento en que lo genera. La sonda lo crea localmente, sin conexión a Internet.

![Página Informe, con el idioma y el formato](/img/flyby/es/report.png)

## Generar

1. Abra **Informe**.
2. Elija el idioma y el formato, HTML o PDF.
3. Seleccione **Vista previa** para abrirlo en el navegador, o **Descargar**.

La versión HTML es un único archivo que puede abrir sin conexión. Para guardar una copia en la sonda, use [Conservar un informe](lifecycle.md#keep-a-report).

## Qué contiene

![Primera página de un informe realizado por un socio](/img/flyby/es/report-cover.png)

| Sección | Contenido |
| --- | --- |
| Portada | Organización, quién realizó el diagnóstico, período e identificador. El logotipo de un socio aparece en la parte superior. |
| 1. Resumen | Número de servicios por nivel de evidencia, volumen, equipos y elusión |
| 2. Servicios no autorizados detectados | Evidencia, días, resoluciones, volumen y equipos de cada servicio |
| 3. Servicios autorizados observados | La misma información para los servicios permitidos |
| 4. Servicios nuevos durante el período | Servicios vistos por primera vez después del primer día del período |
| 5. Elusión del DNS corporativo | Resolvedores DNS cifrados contactados |
| 6. Metodología y niveles de evidencia | Cómo se deciden los niveles de evidencia |
| 7. Lo que este diagnóstico no ve | Límites que debe indicar al presentar los resultados |
| 8. Próximos pasos | El contacto para comentar los resultados |
| 9. Anexo técnico | Umbrales, revisión del catálogo, exportadores, alertas y huella |

El informe no contiene ninguna dirección interna: los exportadores aparecen como "Exportador 1", "Exportador 2".

La huella es un valor SHA-256 del contenido. Las versiones HTML y PDF de los mismos datos, en el mismo idioma, tienen la misma.

## Presentar los resultados

- Indique qué servicios se **confirmaron por el tráfico** y cuáles solo por **DNS**.
- Presente los recuentos de equipos y las resoluciones como mínimos.
- Comunique toda alerta que haya afectado a las mediciones.
- Explique lo que [el diagnóstico no muestra](index.md#what-it-does-not-show). La red no puede distinguir una cuenta corporativa de una personal.
- No presente la ausencia de un servicio como prueba de que no se usa.
