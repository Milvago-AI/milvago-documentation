---
sidebar_position: 7
title: Informe de síntesis
description: Imprimir o guardar un informe del uso de la IA para el período y los filtros que elija.
---

# Informe de síntesis

El informe de síntesis resume el uso de la IA en el período y con los filtros que se muestran en la pantalla. Sirve para una revisión de seguridad o una reunión de dirección. Contiene solo metadatos: ninguna solicitud, ninguna respuesta ni ningún nombre de archivo.

Se diferencia de [Informes](reports.md), que publica cifras semanales fijas sin individuos. El informe de síntesis puede enumerar personas, con el mismo nombre o alias que en la cartografía.

## Crear el informe

1. Abra [Cartografía](cartographie.md) o [Conversaciones](conversations.md) y elija el período y los filtros.
2. Abra **Informes y exportaciones** y seleccione **Informe de síntesis**. Se abre en una pestaña nueva.
3. Compruebe el período y los **Filtros aplicados** en la portada.
4. Seleccione **Imprimir o guardar como PDF** y elija una impresora o PDF en la ventana de impresión del navegador.

Necesita `events.read` y `exports.create` para abrir el menú, y `cartography.read` para leer el informe. No está disponible cuando la organización permite solo informes agregados.

![Milvago - Portada del informe de síntesis](/img/docs/es/monitoring-rapport-synthese-01.png)

## Leer el informe

- **Portada**: organización, período, filtros, fecha y autor.
- **Síntesis**: solicitudes, respuestas, solicitudes bloqueadas, conversaciones identificadas, personas, servicios, navegadores o aplicaciones, modelos y, en Enterprise, eventos sensibles. **Sin atribuir** cuenta lo que no se pudo vincular a una persona. Un gráfico muestra las solicitudes por hora.
- **Clasificaciones**: servicios, navegadores y aplicaciones, modelos y personas. Cada tabla muestra diez filas y agrupa el resto en una línea.

![Milvago - Página de síntesis](/img/docs/es/monitoring-rapport-synthese-02.png)

Las cifras se calculan al abrir la página. Volver a abrir el informe más tarde puede dar cifras distintas; guarde el PDF para conservar una versión. Antes de compartirlo, compruebe si nombra a personas.

Si el resultado es demasiado grande, acorte el período o añada un filtro y vuelva a abrir el informe.
