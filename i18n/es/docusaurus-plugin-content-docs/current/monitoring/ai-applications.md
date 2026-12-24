---
sidebar_position: 4
title: Inventario de IA
---

# Inventario de IA

Los contadores de presencia web y su detalle por equipo abarcan los últimos **31 días como máximo**, o la retención de eventos de la organización si es menor. La pantalla distingue este período de la retención de almacenamiento. El software local describe el estado actual. Esto no reduce la retención ni elimina observaciones anteriores.

Para seleccionar un período de observación o consultar datos anteriores conservados, elija **Nueva solicitud histórica**. El formulario se abre sin enviar una tarea; seleccione el período y prepare los resultados explícitamente. La disponibilidad depende de sus permisos y de la configuración de solicitudes históricas de la instancia. Las listas interactivas de eventos y conversaciones admiten períodos de hasta 31 días; los períodos más largos devuelven `async_required`. Los detalles identificados siguen accesibles según su retención y sus permisos.

Esta pantalla muestra el software y los servicios de IA de sus equipos: herramientas de orquestación de agentes, aplicaciones y motores de inferencia. Consulte las pruebas y su fecha y decida si el software o servicio está autorizado en su organización.

Abra **Supervisión > Inventario de IA**. La detección local está disponible en Community y Enterprise con `discovery.read`. Los dispositivos, entornos y pruebas individuales también requieren `devices.read` y una política de privacidad que permita la consulta individual.

## Búsqueda y filtros

Los detalles de entornos y destinos de proveedores locales también requieren `devices.read`. Sin ese permiso, la búsqueda global los omite y el filtro de entorno no está disponible; los servicios web conservan su permiso independiente `policy.manage`. Con `identity=aliases`, los detalles de entornos y destinos locales se excluyen de la búsqueda para evitar revelar indirectamente el nombre real de un equipo.

Software y servicios web comparten una lista y la misma barra de búsqueda que Conversaciones y Codificación agéntica. **Intro** aplica la consulta. **Añadir filtro**, a la derecha, también actualiza la consulta. Borrar la búsqueda se aplica inmediatamente.

Sin prefijo, Milvago busca en todos los metadatos disponibles del inventario: nombres e identificadores de aplicaciones, dominios, proveedor, tipo, entorno, fuente, estado de observación y revisión técnica. Incluye los nombres de equipos con `devices.read`. No busca contenidos de conversaciones ni pruebas sin procesar.

| Prefijo | Busca |
| --- | --- |
| `app:` | Nombre o identificador de aplicación; nombre o dominio del servicio web. |
| `service:` | Dominio observado o destino de proveedor atribuible. |
| `device:` | Nombre real del equipo, con `devices.read`. |
| `vendor:` | Proveedor registrado en los metadatos disponibles del catálogo. |
| `type:` | `software` o `web`. |
| `environment:` | Ámbito, nombre, tipo o imagen disponible del entorno; `browser` para la web. |
| `source:` | Fuente de reconocimiento, identificador de firma o método de inventario nativo; `presence` o `candidate` para la web. |
| `state:` | Estado de observación, clasificación del candidato o revisión técnica de la aplicación local. |

Todos los campos aceptan expresiones regulares sin distinguir mayúsculas. Basta un valor parcial: `service:gemini` encuentra dominios que contienen «gemini». Usa `service:gemini|gpt` para alternativas, `device:^LT-COM` para un prefijo de nombre o `app:(claude|cursor) environment:host|wsl` para combinar campos. Los valores repetidos de un campo son alternativas; los campos diferentes deben coincidir con la misma observación.

El filtro y el total se calculan antes de paginar en el servidor, en todas las fuentes autorizadas. **Siguiente** conserva la consulta; cambiarla vuelve a la primera página. El inventario no tiene una restricción automática de 24 horas.

Los metadatos ausentes siguen siendo desconocidos: `vendor:` no encuentra proveedores no registrados. En Community, los contadores de dominios candidatos no tienen atribución a equipos y no coinciden con `device:`. Enterprise puede buscar en los informes candidatos conservados durante 30 días; los contadores anteriores siguen sin atribución. Ambas ediciones atribuyen plataformas conocidas a equipos. Los dominios silenciados y servicios ya cubiertos por la edición siguen excluidos del descubrimiento web.

Las expresiones tienen límites. Se rechazan anticipaciones, referencias inversas, caracteres de control y repeticiones excesivas. Una consulta que exceda el tiempo permitido devuelve un error en lugar de resultados parciales. Acota la búsqueda y vuelve a intentarlo.

## Interpretar las observaciones

Un informe puede cubrir solo una parte del inventario. Cuando el servidor acepta un informe, retira del inventario de ese dispositivo las observaciones de más de 48 horas. Una aplicación recién desinstalada puede seguir visible. Si el dispositivo está desconectado, consulte la fecha de su último informe antes de interpretar la lista.

En una instancia grande, la lista puede mostrar inicialmente **Preparando el inventario**. Deja la pantalla abierta: los resultados aparecen automáticamente al terminar la preparación. Este estado no significa que no haya observaciones ni que el descubrimiento esté desactivado.

Busque una aplicación y abra su panel lateral. La prueba y el estado de revisión responden a preguntas distintas:

| Observación | Qué acredita |
| --- | --- |
| Indicio de presencia | Un nombre, una imagen u otro metadato coincide con una firma. |
| Instalado | Un registro de instalación coincide con el catálogo. |
| Ejecución observada | Se observó un proceso que coincidía con una firma en la fecha indicada. |
| Interfaz reconocida | Una interfaz HTTP accesible coincide con una firma. |
| Conexión con un proveedor observada | Los metadatos de red indican un destino de proveedor conocido, dentro del ámbito mostrado. |
| Dominio del proveedor consultado | El equipo solicitó un dominio de proveedor del catálogo. No demuestra una respuesta DNS correcta, una conexión ni una aplicación invitada. |

El nombre de una imagen no acredita ejecución. Una conexión con OpenAI no identifica OpenClaw ni Hermes. Las firmas pueden imitarse o producir falsos positivos: examine la fuente y la fecha. **Por revisar**, **Autorizado**, **No autorizado** y **Falso positivo** son decisiones de revisión, no reglas de bloqueo automático.

**Entornos** reúne equipos, VM, distribuciones WSL, motores de contenedores, contenedores y endpoints. Muestra nombres y direcciones cuando están disponibles. Abra un entorno para consultar sus relaciones y use **Siguiente** para continuar. **Actividad** muestra cambios y observaciones de proveedores. **Visibilidad** indica fuentes disponibles y errores de acceso. La falta de observaciones, o una visibilidad parcial o antigua, nunca acredita ausencia.

En **Actividad**, seleccione un evento para abrir sus detalles en el panel derecho sin perder de vista la lista. El panel muestra el dispositivo, el ámbito de la observación y la fecha del evento sobre las pruebas disponibles.

Aplica `type:web` en la misma lista para consultar la [detección web](./discovery.md), con `policy.manage`. Las conversaciones detalladas conservan sus pantallas.

En Enterprise, los registros del inventario existente alimentan esta misma lista si también tiene `events.read`. Un software en un equipo se cuenta una sola vez aunque lo observen varias fuentes. Los métodos de reconocimiento, la primera observación, el proveedor y la clasificación de riesgo del catálogo siguen disponibles en el panel lateral. Estos indicios de presencia complementan las pruebas más precisas sin sustituirlas. La supervisión de herramientas nativas y sus conversaciones se mantienen.

En el panel de un entorno, **Solicitar una recopilación** solicita una recopilación limitada a las fuentes ya aprobadas. El equipo debe recuperar su política antes de empezar. Siga la solicitud en **Visibilidad > Solicitudes de recopilación**; con `discovery.run`, utilice **Cancelar recopilación** mientras esté pendiente o en curso. La cancelación no elimina las pruebas ya recibidas. Una solicitud caducada significa que el equipo no terminó dentro del plazo, no que no haya IA.

Si una fuente deja de estar disponible, las observaciones anteriores pueden seguir visibles. Compruebe su fecha y el estado de la fuente antes de considerarlas actividad actual.

Abra una VM, una distribución WSL, un motor de contenedores o un contenedor en **Entornos** y elija **Comprobar la visibilidad del equipo** o la pestaña **Visibilidad del equipo**. Los estados de las fuentes se cargan solo para ese equipo; **Siguiente** muestra más fuentes. Estos estados describen el equipo y no certifican una visibilidad completa dentro de cada invitado. Un canal de invitado no disponible puede dejar el software sin identificar aunque la VM esté registrada.

## Ejemplos de resultados

| Situación | Cómo interpretar el resultado |
| --- | --- |
| Ollama utiliza otro puerto en un equipo | Milvago puede usar los procesos y puertos realmente en escucha. El puerto predeterminado no es su único medio para reconocer el servicio. |
| Un contenedor detenido utiliza una imagen OpenClaw | La imagen puede aportar un indicio de presencia. No demuestra que OpenClaw se haya ejecutado. |
| Una VM expone una interfaz reconocible | Una interfaz accesible puede reconocerse si está activada la identificación HTTP. Atribuirla a una VM concreta requiere una confirmación independiente. |
| Una VM no expone interfaces y contacta con OpenAI | Una fuente de red disponible puede revelar el destino del proveedor. Esa observación por sí sola no identifica OpenClaw, Hermes ni otra aplicación dentro de la VM. |

Los métodos de descubrimiento compatibles no requieren instalar un agente Milvago dentro de la VM. Aun así, necesitan una interfaz utilizable, acceso autorizado a las herramientas invitadas u observaciones de red atribuibles. Si ninguno está disponible, la aplicación dentro de la VM sigue siendo desconocida.

## Activar las fuentes

Con `discovery.manage`, abra **Fuentes de detección**. Empiezan desactivadas. Elija fuentes e intervalo, escriba un motivo y guarde con MFA reciente. La política efectiva de recopilación puede seguir prohibiendo la recogida. La activación afecta a las observaciones futuras.

| Fuente | Qué puede esperar |
| --- | --- |
| Equipo | Registros de instalación accesibles, procesos y servicios en escucha. Las aplicaciones portátiles pueden no aparecer en el inventario de instalaciones. |
| Contenedores | Nombres, imágenes y servicios publicados; aplicaciones en ejecución cuando se pueden comprobar sus procesos. Incluye Docker Desktop y motores compatibles cuando su API local es accesible. |
| VM / WSL | Entornos visibles para el software de virtualización instalado. Enumerar un entorno no revela sus aplicaciones. La lectura WSL depende de un recopilador Windows compatible, una distribución ya activa, su propietario conectado y accesos invitados autorizados; consulte la guía de configuración local. |
| Herramientas invitadas | Observaciones adicionales mediante herramientas ya disponibles en las VM compatibles, con acceso autorizado configurado por separado. |
| Identificación HTTP | Reconocimiento de la interfaz pública de una aplicación accesible. Una interfaz protegida o modificada puede quedar sin identificar. |
| Destinos de red | Observaciones de proveedores cuando la fuente está disponible. En Windows, Milvago puede observar la búsqueda del dominio de un proveedor conocido. Esto no demuestra una conexión ni identifica una aplicación dentro de una VM. No se instalan controladores adicionales. En Windows, esta observación de dominio corresponde al equipo; no permite atribuirla a una VM concreta. |

La vista DNS del equipo no cubre toda la actividad DNS de los contenedores de Docker Desktop. Compruebe por separado la disponibilidad de la fuente de contenedores; una vista DNS del equipo vacía no demuestra que los contenedores estén inactivos.

## Configurar o ampliar el descubrimiento

Para los requisitos de los equipos, el acceso a contenedores y las herramientas invitadas, consulte [Configurar el descubrimiento local](../administration/discovery-setup.md). El acceso depende de la cuenta del servicio Milvago: una VM o un contenedor presente en el mismo equipo no es accesible automáticamente.

Use **Catálogo de reconocimiento** para adaptar el reconocimiento, validar una firma y simular su resultado antes de publicar. Consulte [Catálogo de reconocimiento](../administration/discovery-signatures.md) para el editor visual y los ejemplos YAML.

Para automatizar las consultas, consulte [API y MCP del descubrimiento](../avance/discovery-api.md). El MCP Enterprise permite leer y simular; no activa fuentes ni cambia decisiones de revisión.

## Qué transmite el descubrimiento

Los informes contienen la aplicación, el entorno, la fecha de observación y sus pruebas. No incluyen prompts ni respuestas de conversaciones, líneas de comandos completas ni contenido de las páginas HTTP reconocidas. La recopilación de conversaciones y el bloqueo tienen sus propios ajustes; marcar aquí una aplicación como no autorizada no los activa.

Cuando una recopilación o evaluación alcanza su límite, los resultados son parciales. Milvago conserva las observaciones positivas que puede transmitir y no interpreta la parte sin examinar como ausencia. En equipos con muchos paquetes Debian, las recopilaciones sucesivas examinan distintas partes de la lista dentro de un límite fijo. Consulte **Visibilidad** y las fechas antes de decidir.

## Si no aparece nada

Compruebe activación, versión y accesos del agente, después **Visibilidad** y la fecha de observación. Revise las API de contenedores y los canales del hipervisor. Un invitado sin herramientas accesibles, interfaz expuesta u observación de red atribuible sigue siendo desconocido. Los informes llevan metadatos y referencias de pruebas, sin cuerpos HTTP, argumentos de negocio ni conversaciones. El reconocimiento por sí solo no proporciona captura de conversaciones ni bloqueo.

Para autorizaciones por equipo, revisiones y excepciones, consulte [Autorizaciones de IA y NIST](../administration/ai-governance.md). **Ubicaciones** agrupa observaciones por equipo; **Pruebas** explica el reconocimiento y permite filtrar por ubicación.
