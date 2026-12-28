---
sidebar_position: 3
title: Cartografía
---

# Cartografía de las solicitudes

La cartografía permite entender qué personas y aplicaciones utilizan cada servicio de IA y qué modelos se observan. Abra **Supervisión > Cartografía** con el permiso `cartography.read`. Los lectores limitados a agregados utilizan Informes.

## Explorar un servicio

1. Elija el período y abra los filtros si necesita otros criterios.
2. En **Vista guiada**, elija un servicio. La tarjeta muestra solicitudes, personas, aplicaciones, modelos identificados y bloqueos.
3. El servicio se abre en cuatro columnas: **Personas → Navegadores / aplicaciones → Servicio → Modelos**.
4. Seleccione una persona, aplicación o modelo para acotar la vista. Seleccione de nuevo el mismo valor para quitarlo. Puede buscar una persona o mostrar más entradas.
5. Abra **Recorridos observados** para consultar las combinaciones exactas y sus recuentos. Las columnas son resúmenes; no implican que cada persona haya utilizado todas las aplicaciones o modelos.
6. El enlace de solicitudes o el botón del registro de un recorrido abre Conversaciones con el período y la selección. **Todos los servicios** vuelve al resumen.

La vista guiada incluye todos los flujos devueltos para el período, sin una ventana limitada a diez personas. Un modelo desconocido permanece sin atribuir; nunca se deduce.

Si la carga supera el plazo o el resultado es demasiado grande, reduzca el período o ajuste los filtros y vuelva a intentarlo. Un mapa con más de 10 000 rutas distintas se rechaza explícitamente; Milvago no presenta un mapa truncado como un resultado completo.

## Opciones y diagrama completo

**Opciones avanzadas** contiene el selector de personas, la opción para ocultarlas y las vistas guardadas. Ocultar personas agrupa el uso por aplicaciones, servicios y modelos; los enlaces ya no identifican a una persona.

**Diagrama completo** conserva las bandas y filtros laterales para el análisis cruzado. Su ancho representa las solicitudes. Muestra hasta diez personas a la vez; los recuentos y el selector indican esa ventana. Cambiar de vista borra la selección y mantiene las exclusiones, que siguen indicadas y se pueden restablecer.

Una cuenta del sistema operativo es informativa, no una persona verificada. La explicación de atribución y las navegaciones contadas por separado están en Opciones avanzadas. Las navegaciones y los inventarios nunca se convierten en solicitudes.

## Informes y exportaciones

Abra **Informes y exportaciones** para el [informe de síntesis](rapport-synthese.md) y la exportación JSON/CSV. Este menú requiere `events.read` y `exports.create`. Se aplican el período, la selección y las exclusiones actuales. Revelar identidades requiere los permisos y la verificación correspondientes.

Si ninguna solicitud coincide, se muestra un estado vacío explícito. Enterprise también muestra la sensibilidad detectada; Community no muestra ese indicador.
