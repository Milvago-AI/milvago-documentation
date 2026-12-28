---
sidebar_position: 3.5
title: En el navegador
description: Lo que ve una persona en el navegador cuando la política Shadow AI revisa, enmascara, rechaza o bloquea.
---

# En el navegador

[Shadow AI](shadow-ai.md) controla el acceso a los servicios; [Data Loss Prevention](data-loss-prevention.md) gestiona la inspección del texto y las reglas de carga de archivos. La extensión del navegador y el agente local aplican estas políticas en las superficies compatibles. Esta página describe lo que ve la persona y lo que registra la consola.

En Community, los envíos y los pegados se revisan en **ChatGPT** y **Claude**. Las visitas a las demás plataformas de IA conocidas siguen registrándose.

:::enterprise

Enterprise revisa los envíos y los pegados en los nueve proveedores cubiertos y añade el control por modelo.

:::

## Cuando se revisa un envío

Cuando una política DLP activa aplicable requiere inspección, la extensión retiene los envíos compatibles hasta que el agente local comprueba el texto. La regla define la consecuencia y el mensaje que se muestra a la persona.

- **Sin coincidencias**: el envío sale tal como se escribió. La simulación informa de coincidencias sin modificar ni bloquear el texto.
- **Bloquear**: el envío se rechaza con el mensaje de la regla. Si se activa el registro de decisiones, Monitoring identifica la regla aplicada y su revisión.
- **Enmascarar o reemplazar**: el texto inspeccionado se transforma. Una regla con revisión interactiva muestra el texto transformado con **Confirmar y enviar** y **Cancelar**; solo se envía el texto aprobado. Las etiquetas pueden numerarse, por ejemplo `[EMAIL1]` y `[EMAIL2]`.
- **Inspección no disponible**: una protección activa aplicable rechaza el texto que no puede comprobar, por ejemplo si el agente no responde, la entrada supera su límite o la solicitud difiere del borrador inspeccionado. Monitoring distingue la falta de inspección de una coincidencia de regla.

## Texto pegado

En las mismas condiciones, y mientras la política no haya llegado, el texto pegado o soltado en la zona de entrada se revisa **antes de insertarse**:

1. Aparece el aviso « Comprobando el texto pegado »: « El texto pegado se comprueba localmente antes de insertarse. »
2. Si hay elementos enmascarados, el aviso « Información confidencial » muestra el texto enmascarado con **Confirmar y pegar**. **Cancelar** no inserta nada.
3. El texto revisado se inserta en la zona de entrada y luego se envía como cualquier borrador.

El límite de tamaño depende de la política:

- sin una política [Data Loss Prevention](data-loss-prevention.md) dedicada, un pegado puede llegar a 192 KiB;
- con una, el pegado completo debe caber en una sola inspección de 32 KiB en UTF-8, para que no se escape una regla que abarque el texto.

Por encima del límite, el aviso « Pegado rechazado » pide pegar en varias partes. Un portapapeles sin texto sin formato se rechaza pidiendo pegar el contenido como texto sin formato. Solo se revisa un pegado a la vez.

Límite: el texto que la propia página escribe mediante la API del portapapeles del navegador no se intercepta.

## Archivos

- Con **Bloquear el envío de archivos**, un archivo añadido al compositor se rechaza con el aviso « Archivo rechazado ». El registro es un envío bloqueado con el motivo « Archivo rechazado por la política », con el nombre del archivo solo si se conservan los nombres de archivo.
- Un envío (Intro o botón) hecho mientras se revisa un archivo espera a que termine esa revisión y luego pasa por la revisión del texto como de costumbre. Ya no se pierde.

## Servicios bloqueados o redirigidos

- **Bloquear**: la página del servicio se sustituye por el aviso de Milvago « Servicio bloqueado » — « Su organización bloquea este servicio. » — con el dominio del servicio. Chrome, Edge y Firefox muestran la misma página.
- **Redirigir**: la página va al **destino de la redirección**. El destino debe ser una URL HTTPS sin credenciales, puerto, consulta ni fragmento. Un destino que a su vez está bloqueado o redirigido se trata como un bloqueo.
- **Pestañas ya abiertas** en un servicio que pasa a estar bloqueado o redirigido: cambian al aviso o al destino en la siguiente actualización de la política, sin recargarse.
- **Vuelta a la normalidad**: cuando el servicio vuelve a estar permitido, o pasa de Bloquear a Redirigir, las pestañas que muestran el aviso vuelven al servicio o siguen la redirección. Esta vuelta no registra ninguna visita nueva.

:::enterprise

Una [plataforma de IA bloqueada por dirección](controle-acces-ia.md#block-an-ai-platform) no muestra el aviso de Milvago: Chrome muestra su propia página de error y Firefox una página en blanco.

:::

Cada visita bloqueada o redirigida se registra como una navegación con el motivo « Servicio bloqueado por la política » o « Servicio redirigido por la política » (consulte [Conversaciones](../monitoring/conversations.md)).

## Avisos

- Los avisos de Milvago usan rojo para una acción bloqueada, ámbar para texto enmascarado y verde para un servicio autorizado. El mensaje y las acciones disponibles explican la decisión sin depender solo del color. Las comprobaciones pendientes y las confirmaciones tienen un aspecto neutro.
- Abre la extensión Milvago desde la barra de herramientas del navegador para elegir **Apariencia → Sistema, Oscuro o Claro**. Sistema sigue el ajuste del dispositivo; una elección explícita también se aplica a los avisos dentro de las páginas web. La vista previa del texto enmascarado es de solo lectura. **Cancelar** conserva el borrador original y devuelve el foco al campo de mensaje.

- Los avisos siguen el idioma de la página y luego el del navegador: inglés, francés, español o portugués. Una página en inglés muestra por tanto avisos en inglés incluso en un navegador en español.
- Tras una actualización de la extensión, una pestaña abierta antes de la actualización muestra « Extensión actualizada: recarga la página para enviar. » en cada intento, en lugar de perder el envío sin avisar.
- En Community, los avisos van firmados « Protegido por Milvago Community ».
