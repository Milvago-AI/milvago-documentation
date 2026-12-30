---
sidebar_position: 6
title: Registro de auditoría
---

# Registro de auditoría

## Acceder a la pantalla

En la barra lateral, haga clic en **Administración** > **Registro de auditoría**. Necesita `audit.read`.

1. Haga clic en **Actualizar**.
2. Compruebe que la tabla se recarga o informa que no hay entradas visibles.

El registro de auditoría responde a la pregunta « **quién hizo qué** » sobre la plataforma. Traza las acciones de administración: cambio de rol, retirada de acceso, modificación de política, eliminación de un dispositivo, rotación de una clave, modificación de la confidencialidad — esta última con el motivo escrito que la autorizó, mostrado en la columna **Motivo**.

El acceso exige el permiso `audit.read` — entre los roles integrados, solo lo porta el Propietario; sin él, la pantalla muestra « Se requiere acceso de propietario ».

## La tabla

Seleccione la organización afectada y actualice el registro. Se muestran hasta 200 acciones, empezando por la más reciente. Compare **Fecha**, **Autor**, **Acción** y **Objetivo**. La columna **Motivo** muestra la justificación escrita cuando existe, por ejemplo, al sustituir un certificado. Una acción anterior puede dejar de aparecer en esta lista aunque se siga conservando.

| Acción | Qué confirma |
| --- | --- |
| `deployment_key.rotate` | Creación o sustitución de la clave de despliegue |
| `deployment_key.revoke` | Revocación de la clave de despliegue |
| `device.revoked` | Revocación del dispositivo |
| `device.certificate.stage` | Certificado preparado para el registro o la renovación. Compruebe su activación en el mismo dispositivo. |
| `device.certificate.recover` | Certificado de reemplazo emitido. Compruebe que el dispositivo vuelva a conectarse. |
| `device.certificate.activate` | Certificado del dispositivo activado en el servidor. Compruebe la siguiente sincronización de la política. |
| `privacy.content_key.rotated` | Activación de la nueva clave de cifrado del contenido |
| `vault.discovery.rewrapped` | Migración de un lote de datos privados de descubrimiento |
| `vault.migration.complete` | Migración de la bóveda terminada para la versión de la clave que figura en **Objetivo** |

![Milvago - La tabla](/img/docs/en/administration-audit-01.png)

## Conservación del registro

Las entradas de auditoría no se pueden modificar. PostgreSQL también impide borrarlas antes del plazo configurado, aunque el solicitante indique una fecha de purga falsa. Al eliminar una organización se borran sus entradas de auditoría junto con sus demás datos.

La **conservación** se configura en **Administración > Ajustes > Organización**, de 730 a 1095 días. El valor predeterminado sigue siendo 730 días. Reducirlo requiere un segundo factor reciente y queda registrado; la base de datos siempre impone un mínimo de 730 días. Ampliar el plazo no recupera las entradas ya eliminadas. Consulte `audit_retention_days` en la respuesta de `GET /api/settings`.

## Consultas históricas

Si el administrador ha activado las consultas históricas, **Consultas históricas** aparece sobre la tabla de auditoría y debajo de Conversaciones. Los datos disponibles dependen de tus permisos actuales: `audit.read` para registros de auditoría, o `events.read` con acceso individual para metadatos de eventos Shadow AI.

Si también está activado el historial de salud del detector, **Consultas históricas** aparece debajo de **Inventario de IA** para los perfiles con `policy.manage` y acceso individual. Muestra los informes conservados y los contadores de los proveedores seleccionados. Los resultados excluyen el contenido de los mensajes, las identidades personales y los dominios candidatos.

Si está activado el historial DLP, elige **Decisiones DLP** en **Consultas históricas**, debajo de **Conversaciones**. Se requiere `events.read` y acceso individual. Filtra por dispositivo, evento, canal, acción, transmisión, regla, modo, consecuencia o resultado. Los filtros de regla deben coincidir con la misma decisión. Despliega el contador de decisiones para ver la revisión registrada de la regla y su resultado. No se incluyen el texto inspeccionado ni las identidades personales. Si una página es demasiado grande, usa filtros más específicos.

Con el historial DLP activado, el registro interactivo (`GET /api/dlp/decisions`) cubre como máximo los últimos 31 días dentro de la retención. Utiliza una consulta histórica para decisiones anteriores. Si una respuesta de la API contiene `next_cursor`, continúa con `before` aunque la página no tenga resultados.

Si está activado el historial de descubrimiento, elige **Eventos de descubrimiento** en **Consultas históricas**, debajo de **Inventario de IA**. Se requieren `discovery.read` y `devices.read`, además de acceso individual. Puedes filtrar por aplicación, ámbito, entidad, dispositivo o tipo de evento. La página muestra metadatos e identificadores conservados. No incluye evidencias en bruto ni nombres de dispositivos descifrados.

Si está activado el historial de inventario, elige **Inventario de IA** en el mismo panel. Se requieren `policy.manage`, `discovery.read` y `devices.read`, además de acceso individual. Elige un intervalo en UTC que empiece en la fecha de disponibilidad mostrada o después. Los resultados distinguen los servicios Web de las aplicaciones nativas y muestran dispositivos distintos, instancias nativas, estados observados y primeras y últimas observaciones. Un filtro por proveedor selecciona solo servicios Web. En Enterprise, las observaciones adicionales de herramientas requieren `events.read`. El historial no puede reconstruir observaciones que nunca se recopilaron o que se borraron.

Si el historial de conversaciones está activado, elige **Conversaciones** debajo de la vista de conversaciones. Se requieren `events.read` y acceso individual. Filtra por identificador de proveedor, UUID de equipo, nombre o alias del equipo, tipo de mensaje, herramienta, modelo, acción o presencia de adjuntos. Enterprise también permite filtrar la sensibilidad de uso. Introduce un valor por línea: los valores de un campo son alternativas y los distintos campos se combinan. Marca **Expresión regular** junto a un campo para usar expresiones extendidas sin distinción de mayúsculas, con un máximo de 20 patrones de 200 bytes por campo. Usa `unknown` para los modelos sin nombre. Las expresiones de equipo se aplican a los UUID. El filtro de adjuntos se aplica a cada registro, sin conservar todos los mensajes de una conversación. Los filtros por UUID de persona siguen disponibles con acceso a identidades. La búsqueda literal de metadatos abarca proveedor, herramienta, modelo, nombres de dispositivo accesibles y alias públicos. Para buscar en todos los metadatos accesibles, activa **Expresión regular** junto a **Búsqueda de metadatos**. Introduce un patrón de hasta 100 bytes, sin distinguir mayúsculas. También busca identificadores de evento y dispositivo, atribución pública, etiquetas, presencia de adjuntos y regla, modo, consecuencia y resultado DLP. Cada campo se busca por separado: los anclajes se aplican a cada valor. Los demás filtros seleccionados siguen aplicándose. Se excluyen los textos de mensajes y los nombres de identidad protegidos. Una selección preparada deja de estar disponible si caduca una asociación de identidad o una decisión DLP necesaria para seleccionarla. Prepara otra solicitud para actualizarla. Al abrir detalles protegidos se vuelven a comprobar los criterios originales contra los metadatos actuales y el nombre de dispositivo accesible en ese momento.

**Atribución** busca los identificadores seudónimos usados en la vista interactiva. Introduce un identificador seudónimo de persona, un identificador de cuenta del sistema `os:` o `unknown`, una alternativa por línea; activa explícitamente las expresiones regulares. Esta búsqueda de metadatos no habilita la apertura de nombres. Los filtros de personas reveladas y las identidades protegidas mantienen sus requisitos de autorización y verificación. Los vínculos de identidad caducados se consideran `unknown`. La selección preparada queda fija: prepara otra solicitud para actualizarla. Si caduca una asociación identificada usada por la selección, el resultado deja de estar disponible. El historial seleccionado cuando ya era anónimo sigue accesible dentro de la retención de datos. Los detalles protegidos comprueban de nuevo la atribución actual al abrirlos.

Los **criterios DLP** también filtran conversaciones históricas por identificador de regla, modo, consecuencia y resultado. Cada campo admite un valor literal o una expresión de hasta 100 bytes. Todos los criterios DLP deben coincidir en una misma decisión conservada. Los resultados preparados mantienen su selección; prepara otra solicitud para actualizar resultados DLP que hayan cambiado. El texto protegido, las identidades y el detalle DLP se comprueban de nuevo al abrirlos. Si caduca la evidencia coincidente, el resultado deja de estar disponible; otra política no relacionada no prolonga su validez.

**Nombre o alias del equipo** busca los nombres a los que tiene acceso tu perfil actual. Los valores literales coinciden con el nombre completo sin distinguir mayúsculas. Los nombres se resuelven al aceptar la solicitud: esta conserva la selección de equipos aunque después cambie su nombre. Prepara una nueva solicitud para actualizarla. Si ningún nombre coincide, los resultados están vacíos. La búsqueda por nombre admite hasta 10 000 registros de equipos conservados en la organización; usa UUID de equipo si se supera ese límite.

Abre un resultado listo y pulsa su número de mensajes. Se leen del más reciente al más antiguo, hasta 128 a la vez; **Página siguiente** continúa y **Primeros mensajes** vuelve a la primera página. El texto protegido y las identidades se cargan por separado mediante **Abrir texto** y **Abrir identidad**, si se autorizaron antes de la preparación y siguen autorizados. Se aplican las reglas de verificación, retención y visualización temporal descritas a continuación. **Decisiones DLP** abre el detalle conservado del mensaje sin texto inspeccionado. El detalle desaparece en un máximo de 30 segundos. Si caduca su evidencia, prepara otra consulta; una decisión caducada no significa ausencia de DLP.

1. Pulse **Nueva consulta histórica** y elija los datos que desea preparar.
2. Seleccione las fechas de inicio y fin en UTC. El inicio está incluido y el final excluido. Una consulta abarca como máximo 1095 días; no recupera datos borrados o fuera de la retención actual.
3. Para auditoría o eventos Shadow AI, puedes introducir una búsqueda literal. Para los informes de salud, puedes introducir identificadores de proveedores o equipos separados por comas. El período de salud usa la fecha de recepción de los informes en el servidor, en UTC.
4. Pulse **Preparar resultados**. La consulta pasa de **En cola** a **Preparando**, y después a **Listo** o **Error**. Puede seguir utilizando la consola durante el procesamiento.
5. Abra una consulta lista y pulse **Leer página**. Cada página vuelve a comprobar los permisos y lee los registros accesibles actualmente. Los resultados pueden cambiar o desaparecer tras un cambio de retención, borrado o pérdida de acceso; no constituyen un archivo inmutable.

Para la salud del detector, abre **Proveedores** en una fila de resultados para consultar los contadores de navegaciones, prompts y respuestas. Si una página es demasiado grande, prepara una consulta con menos proveedores. Ampliar la retención no recupera informes caducados.

Los resultados están disponibles durante 24 horas desde la aceptación. Guarde el identificador y utilice **Abrir consulta** para volver a abrir su propia consulta durante ese período. La lista muestra únicamente las consultas abiertas durante esta visita; cambiar de cuenta u organización la borra. Un identificador no permite acceder a los resultados de otra cuenta.

**Cancelar consulta** interrumpe el acceso a los resultados. La capacidad reservada se libera después de la limpieza en segundo plano, que puede tardar más que la cancelación. Si alcanza el límite, espere a la limpieza o caducidad antes de volver a intentarlo.

## Consultar el texto conservado de los eventos

Para los eventos Shadow AI, seleccione **Permitir consultar el texto conservado** antes de preparar la consulta. Esta opción requiere `content.read` en la misma organización y un segundo factor reciente. En un resultado listo, pulse **Abrir texto** en una solicitud o respuesta. En modo seudónimo, la identidad asociada también debe tener una autorización de revelación activa. El texto debe seguir conservado; preparar una consulta no prolonga su retención.

El texto se carga solo al abrirlo y se muestra durante un máximo de 30 segundos, o hasta que salga de la ventana. Vuelva a abrirlo para comprobar el acceso. Cada lectura correcta queda auditada. Si se requiere otra verificación, utilice **Verificar en una nueva pestaña**, vuelva a la pestaña original, pulse **Actualizar sesión** e inténtelo de nuevo. Su búsqueda permanece en la pestaña original y no se guarda para una repetición automática.


## Identidades históricas y filtros por persona

Cuando el historial de identidades está disponible, seleccione **Permitir abrir identidades conservadas** para una solicitud de eventos Shadow AI. Se requieren `identity.reveal`, acceso individual y MFA reciente. Una lista opcional de UUID de personas limita la solicitud a sus asociaciones conservadas. En modo seudónimo, revele cada persona seleccionada mediante los controles habituales antes de preparar o leer la solicitud.

Las páginas contienen metadatos de eventos. Pulse **Abrir identidad** para cargar por separado el nombre asociado y la cuenta del sistema operativo. La identidad se muestra durante un máximo de 30 segundos y desaparece cuando la ventana pierde el foco. Cada divulgación correcta queda auditada. Las asociaciones caducadas siguen sin estar disponibles aunque después se amplíe la retención; una solicitud existente no conserva el derecho de lectura.

La opción de identidad no está disponible hasta que el administrador instale los controles necesarios de retención de identidades. Los identificadores de dispositivos siguen disponibles en los metadatos independientemente del acceso a identidades personales.
