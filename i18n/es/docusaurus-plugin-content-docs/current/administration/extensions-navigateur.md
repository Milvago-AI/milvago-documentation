---
sidebar_position: 9
title: Bloquear extensiones IA del navegador
tags: [Enterprise]
---

# Bloquear extensiones IA del navegador

En **Administración → Shadow AI → Extensiones del navegador**, el bloque **Extensiones del navegador** permite a un administrador desactivar las extensiones oficiales de Claude y ChatGPT indicadas. El acceso requiere `policy.manage`.

1. Active **Bloquear Claude in Chrome**, **Bloquear ChatGPT en el navegador**, o ambos.
2. Seleccione **Guardar los cambios**.
3. Espere a que el dispositivo aprobado se sincronice y a que su navegador actualice las políticas de equipo. Reinicie el navegador si es necesario.
4. Consulte **Seguimiento de equipos**. Un informe fallido u obsoleto debe investigarse antes de considerar protegido el dispositivo.

Ambos controles están desactivados por defecto. El bloqueo afecta también a las extensiones instaladas **antes de Milvago Enterprise**: la extensión existente debe quedar inutilizable y una nueva instalación debe rechazarse una vez que el navegador consuma la política. No depende de que la extensión Milvago del navegador esté cargada.

## Entender el seguimiento de equipos

La tabla muestra la extensión y el navegador, el estado y **Qué hacer**. **Verificar el agente** significa que no se ha notificado compatibilidad; no demuestra si el navegador bloquea algo. Actualizar solo la aplicación web no actualiza el agente del dispositivo. Instale o repare el agente Enterprise actualizado con el servicio **Milvago Native Collector**.

Los **Detalles técnicos** contienen la revisión informada, la revisión esperada y el código de diagnóstico. La falta de informe se muestra como **No informado**, en lugar de revisión cero. Son revisiones de configuración, no versiones de extensión. La información se actualiza cada 30 segundos y solo se refiere a los ajustes guardados. Los informes agregados muestran recuentos sin nombres de equipos ni detalles técnicos.

La información de los equipos está paginada: utilice **Siguiente** y **Anterior** para consultar otros equipos de la organización, grupo o dispositivo seleccionado. Los recuentos agregados abarcan todo el ámbito seleccionado, más allá de la página visible.

## Objetivos exactos y navegadores cubiertos

| Control | Extensión oficial | Identificador Chromium |
| --- | --- | --- |
| Claude | Claude in Chrome | `fcoeoabgfenejglbffodgkkbkcdhcgfn` |
| ChatGPT | ChatGPT, publicada por OpenAI | `hehggadaopoacecdllhhajmbjkdcmajg` |

El objetivo ChatGPT es la extensión de control del navegador, no ChatGPT search. Las extensiones de terceros con nombres similares quedan fuera de este catálogo.

Las políticas de equipo cubren Chrome, Edge, Chromium, Brave, Vivaldi y Arc en sus plataformas Windows/Linux disponibles. Arc no está disponible en Linux. La cualificación depende de la versión del navegador y de sus fuentes de políticas; **Política escrita** no demuestra que el navegador la aplique.

Firefox indica **No aplicable — sin objetivo oficial**. No se ha verificado ningún equivalente oficial de Firefox para ninguno de los dos objetivos. Su panel de IA integrado queda fuera de estos controles. El motor de fusión de políticas de Firefox se conserva para futuros objetivos verificados.

## Organización, grupo y dispositivo

Use la misma sección **Extensiones del navegador** en **Parque → Grupos** o en el editor de política del dispositivo. La prioridad es **equipo > grupo > organización**, con herencia opcional de la organización padre.

La sección **Extensiones del navegador** se hereda completa. Desmarque su casilla de herencia para definir localmente los dos controles; márquela de nuevo para seguir el nivel superior. Una excepción de equipo puede, por tanto, permitir una extensión bloqueada por su grupo. Véase [Herencia de la configuración](../introduction/heritage-configuration.md).

## Estados, retirada y solución de problemas

- **Política escrita**: los ajustes de equipo se escribieron y se releyeron. Esto no confirma que todos los perfiles del navegador los hayan consumido.
- **Pendiente**: el informe corresponde a una revisión efectiva anterior.
- **Verificar el agente**: este dispositivo no ha notificado compatibilidad con el nuevo componente.
- **No disponible**: falta una escritura, hay un conflicto de política o falta un informe reciente. Revise el motivo y la página de políticas del navegador.
- **No aplicable**: el bloqueo está desactivado, no hay objetivo oficial o la plataforma no es compatible.

El servicio privilegiado **Milvago Native Collector** aplica la política firmada y vinculada al equipo. El agente conserva sus privilegios. Una caída de red no elimina automáticamente un bloqueo adoptado. Desactivar la recopilación no desactiva estos controles.

Para desbloquear, desactive el control correspondiente y guarde en el ámbito efectivo. Milvago restaura sus entradas anteriores sin sobrescribir cambios posteriores del administrador. Puede seguir aplicándose una restricción externa de GPO, MDM o nube del navegador. En Linux, los documentos `ExtensionSettings` en conflicto se notifican en lugar de sustituirse en silencio.

Para retirar el recopilador nativo Enterprise en Linux, ejecute `sudo python3 uninstall-native.py` desde el paquete antes de eliminar sus archivos. Esto también detiene la recopilación nativa y restaura las entradas de política del navegador del recopilador; los conflictos sin resolver impiden una retirada silenciosa. Para cambiar solo el bloqueo de extensiones, use los controles. En Windows, la retirada realiza la compensación mediante el instalador.

Una cuenta de administrador o root puede cambiar las políticas de equipo o detener servicios. Estos controles no pretenden proteger frente a esa cuenta, frente a identidades de extensión desconocidas ni frente a distribuciones de navegador sin cualificar.

Los controles de extensiones están integrados en el recopilador nativo Enterprise existente: **Milvago Native Collector** en Windows y **milvago-collector.service** en Linux. No hay ningún servicio adicional de políticas del navegador. Al actualizar una instalación anterior con un componente auxiliar separado, este se detiene y elimina, conservando su registro de políticas protegido y las restricciones adoptadas.
