---
sidebar_position: 6
title: Informes
description: Leer, imprimir y exportar el informe semanal del uso de la IA.
---

# Informes

El informe resume el uso de la IA semana a semana: qué ha cambiado, qué conviene revisar y las cifras correspondientes. Sirve para una revisión de seguridad o una reunión de dirección. No nombra a nadie y no contiene solicitudes ni respuestas.

## Abrir el informe

En la barra lateral, haga clic en **Supervisión** y después en **Informes**. Necesita el permiso `reports.aggregate`. La pantalla existe en ambas ediciones y sustituye a la vista general cuando la organización solo permite informes agregados.

1. Elija **1 semana** o **4 semanas**. El informe abarca las últimas semanas publicadas y las compara con el mismo tiempo inmediatamente anterior.
2. Lea **Lo esencial** y después **Por revisar**.
3. En **Servicios**, haga clic en un servicio para ver sus equipos o grupos.

![Milvago - Informe semanal](/img/docs/es/monitoring-reports-01.png)

## Leer el informe

- **Lo esencial**: número de solicitudes, evolución, primer servicio, proporción de solicitudes bloqueadas y, en Enterprise, de solicitudes sensibles.
- **Por revisar**: cinco puntos como máximo. Un punto aparece cuando un servicio es nuevo, cuando sus solicitudes aumentan al menos un 20 % y 100 solicitudes, cuando sus solicitudes bloqueadas aumentan al menos un 20 % y 20 solicitudes o, en Enterprise, cuando al menos una cuarta parte de sus solicitudes son sensibles. **Ver en la Cartografía** abre el servicio en el mismo período, si tiene acceso a la Cartografía.
- **Solicitudes por semana**: las últimas 12 semanas.
- **Servicios** y **Equipos** o **Grupos**: totales y evolución. Los equipos proceden del atributo OIDC configurado en [Privacidad](../administration/confidentialite.md). Sin él, el informe usa los grupos de equipos del parque.

Si falta un informe en uno de los dos períodos, la página no muestra ninguna comparación.

## Por qué faltan algunas cifras

Una cifra solo se publica cuando abarca al menos *k* personas distintas. Este umbral se configura en [Privacidad](../administration/confidentialite.md). También se retiene una cifra cuando permitiría deducir, por sustracción, el uso de un grupo más pequeño. Por eso el total de los equipos puede ser inferior al del servicio. **Menos de 5 personas** no es un cero.

Las solicitudes que no están vinculadas a ninguna persona no se cuentan.

## Cuándo se publica una semana

Una semana va de lunes a domingo, en UTC. Aparece alrededor de un día después de su final y nunca se recalcula.

Las semanas rayadas se publicaron antes de que existieran los totales por servicio. Conservan su formato anterior, no son comparables y siguen disponibles en CSV. Tras una actualización, la página espera la primera semana detallada.

## Imprimir o exportar

- **Imprimir o guardar como PDF** imprime el período mostrado.
- **Exportar CSV** requiere `reports.export` y descarga todas las semanas publicadas. Elija antes el contenido: totales por servicio, totales por servicio y equipo o grupo, o detalle por herramienta y modelo.

Para un análisis por persona, use la [Cartografía](cartographie.md).
