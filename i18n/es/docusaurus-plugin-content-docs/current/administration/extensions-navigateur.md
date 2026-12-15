---
sidebar_position: 9
title: Bloquear extensiones IA del navegador
tags: [Enterprise]
---

# Bloquear extensiones IA del navegador

En **Administración → Shadow AI → Extensiones del navegador**. Se requiere `policy.manage`.

1. Activar **Bloquear Claude in Chrome**, **Bloquear ChatGPT en el navegador**, o ambos.
2. Guardar los cambios.
3. Esperar la sincronización del equipo aprobado y la actualización de las políticas del navegador; reiniciarlo si es necesario.
4. Consultar **Seguimiento de equipos** y resolver los errores antes de considerar el equipo protegido.

Ambos controles están desactivados por defecto. También afectan a extensiones instaladas **antes de Milvago Enterprise**: deben quedar inutilizables y se rechazan nuevas instalaciones tras aplicar la política. No dependen de que la extensión Milvago esté cargada.

## Entender el seguimiento de equipos

La tabla muestra la extensión y el navegador, el estado y **Qué hacer**. **Verificar el agente** indica que no ha notificado compatibilidad; no confirma ningún bloqueo en el navegador. Reconstruir la aplicación web no actualiza el agente. Instale o repare el agente Enterprise actualizado con el servicio **Milvago Native Collector**.

Los **Detalles técnicos** contienen las revisiones informada y esperada y el código de diagnóstico. Sin informe, no se presenta cero como una revisión aplicada. Son revisiones de configuración, no versiones de extensión. La tabla se actualiza cada 30 segundos y solo describe reglas guardadas. Los informes agregados muestran recuentos sin nombres de equipos ni detalles técnicos.

La información de los equipos está paginada: utilice **Siguiente** y **Anterior** para consultar otros equipos de la organización, grupo o dispositivo seleccionado. Los recuentos agregados abarcan todo el ámbito seleccionado, más allá de la página visible.

## Extensiones y navegadores

| Control | Extensión oficial | Identificador Chromium |
| --- | --- | --- |
| Claude | Claude in Chrome | `fcoeoabgfenejglbffodgkkbkcdhcgfn` |
| ChatGPT | ChatGPT, publicada por OpenAI | `hehggadaopoacecdllhhajmbjkdcmajg` |

ChatGPT es la extensión de control del navegador. ChatGPT search y las extensiones de terceros quedan fuera del catálogo.

Se usan políticas de equipo para Chrome, Edge, Chromium, Brave, Vivaldi y Arc en las plataformas Windows/Linux disponibles; Arc no está disponible en Linux. El comportamiento depende de la versión y de las fuentes de políticas del navegador.

Firefox indica **No aplicable: sin extensión oficial identificada**. No se ha verificado un equivalente oficial de las dos extensiones. Su panel de IA integrado queda fuera del control; el motor de fusión de políticas Firefox queda preparado para futuras extensiones verificadas.

## Herencia y estados

Los grupos y equipos tienen la misma sección **Extensiones del navegador**. Prioridad: **equipo > grupo > organización**, con herencia opcional de la organización superior. La sección se hereda completa: desmarcar la herencia permite definir los dos controles; marcarla restaura los valores superiores. Una excepción de equipo puede permitir lo bloqueado por su grupo. Véase [Herencia](../introduction/heritage-configuration.md).

**Política escrita** confirma escritura y relectura de los ajustes, no su aplicación por cada perfil del navegador. **Pendiente** indica una revisión antigua; **Verificar el agente**, ausencia de informes del componente; **No disponible**, error, conflicto o informe obsoleto; **No aplicable**, bloqueo desactivado o ausencia de extensión oficial o plataforma compatible.

El servicio privilegiado **Milvago Native Collector** aplica una política firmada y vinculada al equipo. El agente conserva sus privilegios. Una caída de red no elimina un bloqueo adoptado; desactivar la recopilación tampoco lo elimina.

Para desbloquear, desactivar el control y guardar en el ámbito efectivo. Se restauran las entradas anteriores sin sobrescribir cambios administrativos posteriores. Pueden persistir restricciones GPO, MDM o cloud. En Linux, fuentes `ExtensionSettings` concurrentes provocan un conflicto explícito.

Para retirar el recopilador nativo Enterprise en Linux, ejecutar `sudo python3 uninstall-native.py` desde el paquete antes de borrar archivos. Esto también detiene la recopilación nativa y restaura las políticas del navegador del recopilador. Para cambiar solo el bloqueo de extensiones, usar los controles. Windows realiza la restauración mediante el instalador. Los conflictos sin resolver impiden una retirada silenciosa.

Un administrador local o root puede cambiar las políticas o detener servicios. No se garantiza cobertura frente a ese acceso, extensiones desconocidas o distribuciones de navegador sin cualificar.

El control de extensiones está integrado en el recopilador nativo Enterprise existente: **Milvago Native Collector** en Windows y **milvago-collector.service** en Linux. No se instala ningún servicio adicional de políticas del navegador. Al actualizar una instalación anterior con un componente separado, este se detiene y elimina, conservando el registro protegido y las restricciones adoptadas.
