---
sidebar_position: 6
title: Dimensionar PostgreSQL y el autoscaling
---

# Dimensionar PostgreSQL y el autoscaling

Milvago proporciona una distribución compacta con Docker Compose. Esta distribución no incluye manifiestos de despliegue Kubernetes, HPA ni configuración de adaptadores de métricas. Las indicaciones siguientes ayudan al administrador a diseñar su despliegue; no describen un autoscaler instalado ni garantizan un rendimiento determinado.

## Separar los roles

El [perfil Compose compacto](../installation/docker.md) separa la API, el mantenimiento, la proyección de presencias y el mantenimiento de particiones. Enterprise también dispone de un proceso de exportación dedicado. La migración se ejecuta una sola vez antes de estos procesos; espere a que termine correctamente antes de admitir tráfico. La configuración Compose base conserva el rol combinado `all` cuando se utiliza sin la configuración compacta adicional.

Para Kubernetes, planifique estos roles por separado y proporcione las cargas de trabajo, secretos, sondas y redes privadas correspondientes. Ejecute la migración en un job controlado después de drenar la versión anterior. Las réplicas API adicionales no deben iniciar migraciones por sí mismas.

## Elegir las señales de escalado

Para escalar la API según la CPU, instale Metrics Server y configure las solicitudes de CPU y un HPA. Un objetivo del 60 % con una solicitud de `100m` representa, por ejemplo, `60m` de CPU media por pod. Es un ejemplo, no un ajuste de recursos proporcionado. Las esperas de PostgreSQL pueden alargar las respuestas sin aumentar la CPU de la API; examine también la latencia, la admisión y la saturación de la base.

:::enterprise
El rol de mantenimiento expone `milvago_export_runnable_partitions` en `/metrics` autenticado. Este contador global describe las particiones que pueden trabajar ahora, principalmente los pares organización/destino; no cuenta eventos. Un bloqueo PostgreSQL serializa cada partición: añadir procesos de exportación ayuda cuando varias particiones pueden trabajar.

Un adaptador de métricas externas puede utilizar este contador tras su recopilación con Prometheus. Tome el máximo de las observaciones recientes entre réplicas de mantenimiento para evitar contar varias veces el mismo total global. Una observación completa se expone durante un máximo de 45 segundos; los datos ausentes o caducados deben permanecer desconocidos en lugar de convertirse en cero. Utilice `milvago_export_snapshot_timestamp_seconds` para comprobar la frescura.
:::

Mantenga `/metrics` en la red privada y su token de acceso en un secreto. Un `ServiceMonitor` requiere Prometheus Operator; configure una recopilación autenticada equivalente con otro colector. Proporcione la configuración del adaptador y compruebe su métrica externa antes de conectarla a un HPA.

Elija el mínimo de réplicas, las reglas de aumento y la estabilización de reducción a partir de una carga representativa. Incluya el tiempo de inicio y la capacidad PostgreSQL: un pico breve puede terminar antes de que los nuevos pods sean útiles. Consulte el [HPA de Kubernetes](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/) para su funcionamiento y configuración.

### Carga de firma de políticas híbridas

Si está probando el canal híbrido, recopile las métricas de `/metrics` de la API con el token de supervisión definido en `MILVAGO_METRICS_TOKEN`. Compare los incrementos de estos contadores durante el mismo intervalo en cada réplica.

- `milvago_policy_document_total` cuenta las respuestas con la política completa. `milvago_policy_proof_only_total` cuenta las actualizaciones en las que el agente puede reutilizar la política firmada.
- `milvago_signing_queued_total` cuenta las solicitudes que esperaron una firma de política o de catálogo. `milvago_signing_refused_total` cuenta los rechazos porque la cola estaba llena, venció la espera o el cliente canceló la solicitud mientras esperaba.
- `milvago_agent_public_rejections_total` cuenta las solicitudes de los agentes rechazadas en la API pública en modo estricto. Si aumenta tras un despliegue, compruebe el perfil instalado y las dos direcciones dedicadas a los agentes.

Cada proceso de la API firma hasta dos documentos de larga duración a la vez. Las pruebas de corta duración no pasan por la cola. Consulte `milvago_signing_waiting` para ver las solicitudes en espera y `milvago_signing_reserved_bytes` para ver el volumen reservado. La cola admite hasta 62 solicitudes o 2,25 MiB, según el límite que se alcance primero. Cada catálogo reserva 384 KiB. Una solicitud de política sin huella anterior puede esperar catorce segundos y las demás cinco segundos. Si aumentan a la vez los rechazos y las respuestas HTTP 503, escalone las instalaciones y compruebe los límites de CPU. Mantenga activada la verificación de firmas.

Con documentos de 96 KiB, el límite de bytes permite mantener 24 solicitudes en espera. Vigile ambas métricas cuando cambie el tamaño de las políticas.

#### Alertas de Prometheus

Añada el archivo `deploy/monitoring/hybrid.rules.yml` del repositorio del servidor a `rule_files` en Prometheus. Ejecute `promtool check rules deploy/monitoring/hybrid.rules.yml` antes de recargar la configuración. Use la etiqueta de destino `milvago_hybrid="true"` solo en las instancias de API que deban ofrecer el canal híbrido. Compruebe las reglas en Prometheus y el envío de notificaciones en Alertmanager.

Las reglas detectan una cola con carga sostenida, rechazos de firma repetidos y errores de migración de la bóveda. Si falla una migración, compruebe los registros de mantenimiento y los tiempos de espera de la base de datos antes de retirar una clave. Supervise también el proceso que ejecuta la migración.

`milvago_channel_renew_before_seconds` indica el primer plazo de renovación en segundos Unix. Tiene en cuenta el tiempo que necesita la autoridad para emitir un nuevo certificado de dispositivo. Programe la renovación al recibir el aviso de 14 días. Las últimas 24 horas y cualquier retraso son críticos. Si falta la métrica durante tres minutos en un destino etiquetado, revise la recopilación, el token y la configuración del canal. Supervise por separado los destinos que desaparezcan del descubrimiento de servicios.

Pruebe la ruta de notificación con un destino de prueba aislado y un receptor dedicado. Mantenga el destino configurado y retire temporalmente la métrica de renovación de los datos de prueba. Tras tres minutos y los intervalos de evaluación y agrupación configurados, confirme que el receptor recibe `MilvagoHybridChannelMissing` con gravedad `critical` para la instancia correcta. Restablezca la métrica. Si se envían avisos de recuperación, confirme que llega el estado `resolved` para la misma instancia. Los reintentos de entrega pueden generar duplicados. Agrúpelos por alerta e instancia.

## Prever las conexiones PostgreSQL

Cada proceso API tiene grupos separados para el control, la ingesta y la consola, con **hasta 28 conexiones en la configuración suministrada**. La configuración suministrada asigna 8 conexiones al control, 16 a la ingesta y 4 a la consola. Cada conexión de control por encima de 8 reduce en una unidad el límite de ingesta. Un límite de control de 16 deja 8 conexiones para la ingesta y 4 para la consola. La autenticación, las comprobaciones de políticas y la sonda de disponibilidad disponen de su propio grupo cuando los otros están llenos. Los procesos dedicados a exportaciones y mantenimiento utilizan hasta 4 conexiones cada uno. El proceso combinado de Compose mantiene el mismo límite predeterminado.

Los perfiles API suministrados definen `MILVAGO_API_CONTROL_CONNECTIONS=8`. Seleccione un entero de `1` a `16` en el archivo `.env` de la instalación para cambiar este presupuesto. Este ajuste exclusivo de la API tiene prioridad sobre `pool_max_conns` y conserva `DATABASE_URL`, las credenciales, los ajustes TLS y las demás opciones de la URL, incluso durante las actualizaciones. Sin este ajuste, el runtime respeta el límite de la URL hasta un máximo de 8. Los procesos dedicados a exportaciones y mantenimiento mantienen su límite de 4 y rechazan el ajuste API. Tanto `pool_min_conns` como `pool_min_idle_conns` deben respetar el límite efectivo de control o el inicio falla. Los grupos de consola e ingesta conservan la misma identidad restringida en la base de datos y el aislamiento entre organizaciones, con los mínimos de conexiones fijados en cero. Las métricas PostgreSQL de conexiones suman los tres grupos.

Configure `MILVAGO_API_EXTRA_INGEST_CONNECTIONS` con un entero de 0 a 4 para añadir ese número de conexiones físicas de ingesta a cada proceso API. Con `MILVAGO_API_CONTROL_CONNECTIONS` en 16 y la opción de ingesta en 4, el presupuesto es de 16 conexiones de control, 12 de ingesta y 4 de consola. Añada las conexiones adicionales por réplica de API al presupuesto predeterminado indicado más abajo.

Antes de decodificar el contenido enviado por un dispositivo, cada proceso API permite 64 solicitudes simultáneas por clase y hasta 64 solicitudes adicionales en espera. La espera se limita a un segundo y no retiene contenido decodificado ni conexiones PostgreSQL. Una cola llena o una espera vencida produce `503 ingest_busy` con `Retry-After: 2`; los colectores repiten el mismo lote con los mismos identificadores.

Supervise `milvago_ingest_admission_http_active` y `milvago_ingest_admission_http_waiting` frente a los límites `milvago_ingest_admission_http_limit` y `milvago_ingest_admission_http_waiting_limit`. El contador `milvago_ingest_admission_http_waited_total` cuenta las solicitudes que esperaron; `milvago_ingest_admission_http_queue_rejected_total` y `milvago_ingest_admission_http_wait_timeouts_total` cuentan las colas llenas y las esperas vencidas. Estas series usan solo las etiquetas de clase `business` y `technical`. Las esperas o rechazos persistentes requieren revisar las esperas de los grupos PostgreSQL, los tiempos de consulta, el WAL y la latencia del almacenamiento.

En la fase de apertura de transacciones, cada proceso API admite hasta ocho solicitudes de negocio y ocho solicitudes técnicas simultáneas. Con un límite de control de 14 a 16, estos límites pasan a diez solicitudes de negocio y seis técnicas. Ambas clases comparten las conexiones físicas del grupo de ingesta. Cada clase admite como máximo 256 solicitudes, incluido el trabajo activo. Esperar una plaza de la clase no utiliza conexiones PostgreSQL. Cada dispositivo tiene como máximo una transacción de este tipo en el proceso. Una cola llena, un dispositivo ocupado o una espera superior a un segundo produce `503 ingest_busy` con `Retry-After: 2`. Repita el mismo lote con los mismos identificadores. También se aplican las cuotas de admisión compartidas. Supervise `milvago_ingest_admission_pending`, `milvago_ingest_admission_active` y `milvago_ingest_admission_limit`, con etiquetas `business` o `technical`, junto con las respuestas 503.

Las cuotas de los dispositivos autenticados se cuentan en PostgreSQL por dispositivo y ruta normalizada, según el reloj de la base. Todas las réplicas de API comparten estos contadores; un reinicio o la cancelación de una transacción de negocio no devuelve la admisión. Estos contadores conservan una sola ventana por dispositivo y ruta, y desaparecen al eliminar el dispositivo. Son independientes de los contadores limitados de los accesos anónimos. Si una ventana de contadores anónimos alcanza el límite de claves distintas, las nuevas claves reciben `429` hasta una nueva ventana; las claves ya contadas conservan su cuota restante.

Las comprobaciones de cuota de los dispositivos comparten commits PostgreSQL en grupos de hasta 64 solicitudes. Cada solicitud se comprueba y contabiliza por separado; su procesamiento de negocio empieza solo tras confirmar el commit. Cada proceso API dispone de una cola independiente de 256 comprobaciones en espera y dos workers que comparten el pool de control. Con el presupuesto API suministrado de ocho conexiones, quedan seis conexiones de control para otros trabajos mientras ambos workers están ocupados; las dieciséis conexiones de ingestión siguen disponibles para sus cargas. Si la admisión no está disponible, devuelve `503`; los colectores reintentan con sus identificadores originales. Estos grupos no reservan cuota futura ni aumentan el presupuesto de conexiones.

Supervise `milvago_device_admission_pending` y `milvago_device_admission_active` para la espera y la ejecución. Las tasas de `milvago_device_admission_requests_total` y `milvago_device_admission_batches_total` describen agrupaciones intentadas, no eventos de negocio aceptados. Un aumento de `milvago_device_admission_failed_batches_total` o `milvago_device_admission_overload_total` exige comprobar la disponibilidad de PostgreSQL, la replicación, el WAL y la latencia del disco. Una confirmación fallida no demuestra que no se haya contabilizado cuota. Estas métricas no incluyen etiquetas de organización ni de dispositivo.

**Presupuesto permanente = réplicas API × 28 + réplicas de exportación × 4 + réplicas de mantenimiento × 4 + procesos de proyección × su límite de conexiones configurado + procesos de particiones × 1.** La proyección utiliza 2 conexiones en el perfil compacto y admite un límite de 2 a 4. Por ejemplo, cuatro réplicas API, cuatro de exportación, un proceso de mantenimiento, uno de proyección con 2 conexiones y uno de particiones necesitan **135 conexiones**, antes de identidad, transiciones y administración. Un límite de 160 deja 25 conexiones antes de esos usos adicionales; compruebe el presupuesto completo de las actualizaciones.

Defina `MILVAGO_PROJECTOR_CONNECTIONS` como `2`, `3` o `4` en el archivo `.env` de la instalación. Un valor ausente o vacío mantiene `2`; por ejemplo, `MILVAGO_PROJECTOR_CONNECTIONS=4` selecciona cuatro conexiones. Durante una ventana de mantenimiento, vuelva a crear el servicio `projector` con los mismos archivos Compose y el mismo archivo de entorno de la instalación. Pasar de dos a cuatro añade dos conexiones a su presupuesto de base de datos. Un nuevo usuario de proyección recibe un límite global de cuatro conexiones; se conserva un límite existente válido. Pida al administrador de la base que compruebe ese límite antes de aumentar el pool y mantenga la suma de los pools que comparten ese usuario dentro de él.

Añada los pods adicionales de las actualizaciones (`maxSurge`), los pods antiguos que aún terminan, el job de migración, la administración y la supervisión. Incluya el plazo de terminación configurado en sus cargas; una actualización puede superar el número de réplicas previsto en régimen estable. Si Keycloak u otros servicios comparten PostgreSQL, incluya sus pools y las reservas de la base. La instalación compacta proporcionada reserva 67 plazas para Community o 71 para Enterprise con las dos conexiones de proyección predeterminadas; estos presupuestos no corresponden a un despliegue Kubernetes replicado. Consulte [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) para el comportamiento de las actualizaciones.

Aumentar los pools o `max_connections` no crea CPU ni rendimiento de disco. Puede aumentar la competencia y las esperas. Prevea un margen de conexiones y memoria, y compruebe su uso real; consulte los [parámetros de conexión de PostgreSQL](https://www.postgresql.org/docs/current/runtime-config-connection.html).

Las actualizaciones de presencia repetidas en un intervalo de cuatro segundos se agrupan. El estado y las credenciales del dispositivo se siguen verificando en cada solicitud; un cambio de usuario, versión o capacidad declarada se guarda inmediatamente. Esto no modifica el intervalo de sincronización del agente.

Los heartbeats sin lotes de informes de detectores pueden compartir una transacción corta en la base de datos, incluidos los metadatos de estado de los colectores compatibles con la edición. Cada equipo conserva sus comprobaciones de credenciales y estado, y la API espera un commit confirmado antes de responder con éxito. Una transacción fallida devuelve un error reintentable para todo el grupo; su cuota de admisión independiente puede seguir consumida. Los lotes de informes de detectores mantienen su propia vía de ingestión. Esta agrupación utiliza el presupuesto de conexiones de ingestión existente.

Supervise `milvago_heartbeat_group_pending`, `milvago_heartbeat_group_active` y los contadores terminados en `_requests_total`, `_batches_total`, `_failed_batches_total` y `_overload_total` con el mismo prefijo. Describen intentos de agrupación de metadatos y presión sobre la cola; no cuentan informes de detectores aceptados. No contienen etiquetas de organización ni de equipo. El crecimiento persistente de la cola o los fallos requieren investigar las esperas de la base de datos, el WAL y la latencia del almacenamiento antes de aumentar las conexiones.

La limpieza de retención confirma como máximo 5 000 filas raíz por transacción, junto con su auditoría de eliminación. También pueden eliminarse filas dependientes. La limpieza de autenticaciones aplica el mismo límite; los informes semanales confirman una semana completa cada vez. Tras una interrupción, el mantenimiento continúa con las filas o semanas restantes. Supervise el retraso de purga y la actividad vacuum de PostgreSQL al reducir la retención; la recuperación de espacio es gradual.

Al iniciarse, la API carga indicaciones de enrutamiento limitadas para los dispositivos ya aprobados antes de aceptar solicitudes HTTP. Esto evita tratar como anónima una flota registrada que comparte una dirección NAT tras reiniciar la API. Estas indicaciones contienen huellas de credenciales, no secretos de acceso; cada solicitud sigue comprobando la credencial y la aprobación actuales en PostgreSQL. Las cuotas anónimas no cambian. La inicialización del enrutamiento tiene un plazo de cinco segundos de acceso a la base; compruebe este acceso si el inicio indica que no puede inicializar las indicaciones de enrutamiento.

## Perfil PostgreSQL instalado

La configuración incluida para la base de negocio establece `max_connections=160`, `shared_buffers=1GB`, `work_mem=16MB`, `temp_file_limit=256MB`, `max_wal_size=1GB` y `wal_compression=lz4`. La base de identidad separada conserva su límite de 48 conexiones. Estos ajustes no reservan recursos del host ni garantizan capacidad para una flota.

Incluya los búferes compartidos, la caché del sistema, las conexiones y el mantenimiento en el presupuesto de memoria. `work_mem` se aplica a cada operación de consulta y puede multiplicarse con operaciones concurrentes y workers paralelos. El límite de archivos temporales se aplica por proceso PostgreSQL, no a toda la instancia. Consulte los [ajustes de recursos PostgreSQL](https://www.postgresql.org/docs/18/runtime-config-resource.html).

Mantenga activados `fsync`, `full_page_writes` y `synchronous_commit`. LZ4 comprime las imágenes de páginas del WAL sin eliminar estos controles de durabilidad. `max_wal_size` es un objetivo de checkpoint, no una cuota de disco: escrituras intensas o errores de archivado pueden retener más WAL. Supervise su tamaño real y el espacio libre. Consulte los [ajustes WAL](https://www.postgresql.org/docs/18/runtime-config-wal.html).

### Supervisión restringida de la base

Los instaladores y el inicio local preparan la supervisión privada después de la migración y antes de iniciar los procesos de aplicación. Un fallo de preparación los mantiene detenidos. Tras una actualización, aplique la configuración gestionada de la instalación y programe un reinicio PostgreSQL si cambian la precarga o la memoria compartida.

`pg_stat_statements` registra las ejecuciones, incluidas las instrucciones anidadas, con hasta 10 000 entradas. La recopilación de comandos utilitarios y de planificación permanece desactivada; no utilice los contadores de planificación para medir la actividad actual. La medición de tiempos de I/O y de I/O WAL está activada. Consulte las [estadísticas de instrucciones](https://www.postgresql.org/docs/18/pgstatstatements.html).

Pida al administrador de la base que conceda `milvago_observer` a una cuenta de supervisión dedicada, mediante su procedimiento habitual de gestión de credenciales. Este grupo no puede iniciar sesión por sí mismo. No lo conceda a cuentas API, de proyección o de migración. Conecte la cuenta de supervisión a la base de negocio y ejecute:

```sql
SELECT * FROM milvago_ops.statement_metrics()
ORDER BY total_exec_time DESC LIMIT 20;
SELECT * FROM milvago_ops.io_metrics();
SELECT * FROM milvago_ops.wal_metrics();
SELECT * FROM milvago_ops.wait_metrics();
SELECT * FROM milvago_ops.table_metrics();
```

Estas funciones exponen costes, esperas y contadores de mantenimiento sin texto SQL, parámetros ni contenido de conversaciones. Los costes SQL corresponden a la base conectada; los contadores I/O y WAL describen la instancia PostgreSQL. La extensión puede conservar SQL representativo: restrinja sus interfaces originales a los administradores de la base. Compare variaciones durante el mismo intervalo y tenga en cuenta los reinicios de estadísticas. Configure su colector y sus alertas; esta interfaz no instala un panel.

## Cachés MultiXact

Los perfiles suministrados para la base de datos de negocio establecen `multixact_member_buffers=16MB` y `multixact_offset_buffers=4MB`, también con las copias de seguridad. Incluya estos 20 MiB de páginas de caché compartidas en el presupuesto de memoria de PostgreSQL. Para una instancia PostgreSQL administrada por separado, revise los ajustes con su administrador y planifique el reinicio necesario de la base. Consulte los [ajustes de memoria de PostgreSQL](https://www.postgresql.org/docs/18/runtime-config-resource.html).

Si los tiempos de respuesta aumentan con esperas `MultiXactMember` o `MultiXactOffset`, compare las variaciones de estos contadores durante un mismo intervalo de carga:

```sql
SELECT name, blks_hit, blks_read, blks_written
FROM pg_stat_slru
WHERE name IN ('multixact_member', 'multixact_offset');
```

Relaciónelos con las esperas de `pg_stat_activity` y la latencia de la aplicación antes de ajustar las cachés. La reducción de estas lecturas por sí sola no demuestra la capacidad de ingestión. Consulte las [estadísticas de PostgreSQL](https://www.postgresql.org/docs/18/monitoring-stats.html).

## Preservar la capacidad y la durabilidad

Las cuotas de admisión de la API se comparten en PostgreSQL: añadir pods no multiplica el presupuesto autorizado. Los lotes de exportación están limitados por el número de eventos y el tamaño JSON; un lote parte sin esperar a estar lleno. Por tanto, los volúmenes pequeños no esperan un umbral de eventos.

El registro de entrega se valida después de la confirmación remota. Una interrupción entre esta confirmación y el commit puede provocar una retransmisión: la idempotencia del registro local no garantiza una recepción de red exactamente una vez. Consulte [Observabilidad](../administration/observabilite.md) para las reglas de entrega.

Dimensione la CPU, la memoria y el almacenamiento de PostgreSQL con el historial conservado, los índices, el WAL, las purgas y las copias de seguridad. Mantenga actualizados el autovacuum y las estadísticas; examine los planes de las consultas costosas y las esperas antes de modificar los recursos. Consulte el [mantenimiento de PostgreSQL](https://www.postgresql.org/docs/current/routine-vacuuming.html).

Cuente los informes de salud de los detectores por separado de los eventos de negocio y los heartbeats, incluidos los informes sin observaciones. Con un informe cada 30 segundos, un navegador activo en cada uno de 8000 dispositivos durante ocho horas produce 7,68 millones de informes al día, o 230,4 millones en 30 días. Ajuste esta estimación al número real de navegadores y horas de actividad. Incluya los recibos de los informes, los índices y el WAL en el presupuesto de almacenamiento, y mida los picos y las recuperaciones de colas además del promedio diario.

Mantenga `fsync` activado. Milvago abre sus conexiones de aplicación y almacenamiento con `synchronous_commit=on`; este ajuste no configura la replicación hacia servidores secundarios. La [documentación del WAL](https://www.postgresql.org/docs/18/runtime-config-wal.html) explica los ajustes de durabilidad. Los tamaños y las retenciones deben estimarse a partir de los datos almacenados, según los [requisitos técnicos](../introduction/hardware-requirements.md).

Cuando PostgreSQL indica una confirmación de replicación incierta, la API devuelve `503 database_commit_uncertain` con `Retry-After: 2`. La operación puede estar almacenada. Los colectores conservan los identificadores del lote al reintentar; para un cambio en la consola, actualice su estado antes de enviarlo de nuevo. Revise la salud de la replicación y la conectividad de PostgreSQL. Una respuesta correcta de la aplicación no acredita por sí sola las garantías de conmutación o recuperación: pruebe los fallos previstos y el procedimiento de restauración.

### Distinguir las tres fallas

- **PostgreSQL temporalmente no disponible**: la API responde `503`. El agente conserva los eventos en su almacén cifrado y los reproduce con los mismos identificadores. La autorización, la revocación y las cuotas nunca pasan a un modo permisivo.
- **Pérdida del almacenamiento PostgreSQL**: los eventos ya reconocidos dependen de la replicación, de las copias físicas y del [archivado WAL con restauración a un momento dado](https://www.postgresql.org/docs/current/continuous-archiving.html). Prepare esta restauración y mida en la práctica su RPO y su RTO.
- **Destino OTLP no disponible**: Milvago conserva los eventos que el receptor no ha reconocido y los reintenta. Si un Collector acepta y luego retransmite los lotes, su propia cola persistente pasa a ser responsable de su custodia.

La retención configurada y las eliminaciones voluntarias siguen teniendo prioridad: una indisponibilidad prolongada no debe prolongar implícitamente la conservación. La entrega después de la recuperación puede repetirse; los destinos deben aceptar una semántica de al menos una vez.

### Dimensionar las colas de recuperación

Primero fije la duración de caída que quiere absorber. Para cada cola, estime `máximo rendimiento observado × tamaño alto de un evento × duración` y añada después el margen necesario para lotes, índices, escrituras temporales y variaciones de tráfico. Verifique el resultado en el volumen real: una capacidad expresada en lotes no garantiza ninguna duración sin estas mediciones.

Supervise la cola local de los agentes, la antigüedad de la exportación Milvago pendiente más antigua y, para el Collector, `otelcol_exporter_queue_size`, `otelcol_exporter_queue_capacity`, los fallos de enqueue y los fallos de envío. Alerte antes del 70 % de capacidad. Una cola que crece continuamente indica un destino más lento que la entrada; añadir pods puede entonces aumentar la presión sin resolver la causa.

Pruebe por separado la recuperación de PostgreSQL, la recuperación de un Collector tras reiniciarse y una restauración PITR en una base de datos desechable. Concilie los identificadores reconocidos, almacenados y entregados; que las sondas vuelvan a estar sanas no demuestra por sí solo la conservación de los eventos.

### Estimar el ancho de banda del enlace de la API

Calcule por separado el tráfico entrante y el saliente. Para cada ruta, mida en el mismo intervalo las solicitudes por segundo, incluidos los reintentos, y el tamaño medio de las solicitudes y las respuestas. En cada sentido, use `Mbit/s = 8 × suma(solicitudes/s × bytes/solicitud) / 1000000` con los bytes de ese sentido. Use los tamaños medidos en el enlace si están disponibles. Si parte de los cuerpos HTTP, tenga en cuenta las cabeceras, TLS y el transporte.

Con 8 000 agentes que envían un heartbeat cada cinco segundos, la tasa es de 1 600 solicitudes/s. Un cuerpo de 1 000 bytes supondría 12,8 Mbit/s de entrada solo para los heartbeats. Sume los informes de salud y las consultas de políticas (cada uno cada 30 segundos por agente en la carga de referencia), las lecturas del catálogo (cada 60 segundos), el tráfico de negocio y las lecturas de la consola. Convierta los eventos/s en solicitudes/s a partir del número real de eventos por lote. Durante la recuperación del atraso, cuente tanto los lotes reenviados como los eventos nuevos.

Repita el cálculo para el intervalo de mayor tráfico. Si las copias de seguridad comparten el enlace, añada en el sentido correspondiente los bytes transferidos divididos por la duración, convertidos a Mbit/s. Compruebe el presupuesto con los contadores de la interfaz durante un pico y una copia de seguridad reales.

### Crecimiento medido de las tablas y del WAL

Una carga directa en la base de datos para 8.000 equipos insertó 64.000 eventos de negocio, 8.000 registros por cada familia (DLP, salud, descubrimiento y auditoría) y sus acuses de recibo. El contenido cifrado incluía 8.000 mensajes de 1 KiB y 1.024 de 16 KiB. El crecimiento de las tablas medidas incluye sus índices y el almacenamiento TOAST.

| Edición | Crecimiento de las tablas medidas | WAL generado |
| --- | ---: | ---: |
| Community | 212,7 MiB | 416,5 MiB |
| Enterprise | 230,1 MiB | 501,1 MiB |

Las vistas de lectura derivadas estaban vacías durante la prueba. Mida su crecimiento con tráfico real y calcule por separado el espacio de los archivos WAL retenidos y las copias de seguridad.

## Planes de las consultas históricas

Las transacciones de una organización y los trabajos de almacenamiento usan planes PostgreSQL personalizados. Las fechas reales permiten excluir las particiones históricas antes de adquirir sus bloqueos de relación. Este ajuste es local a la transacción; un heartbeat sin informes de detección conserva el modo habitual de planificación de la conexión. Durante un diagnóstico SQL, reproduzca el modo de planificación de la aplicación y examine los bloqueos de relación junto con las filas recorridas y el tiempo de planificación.

## Mantener las particiones históricas

El historial de descubrimiento, los eventos Shadow AI y su contenido conservado, los informes de salud y sus observaciones de inventario, y los eventos antiguos usan particiones diarias UTC. Las trazas DLP también usan particiones diarias UTC, según su propia fecha registrada. La auditoría usa particiones mensuales UTC; el mismo proceso prepara el mes actual y los tres siguientes. Los eventos y sus datos dependientes cambian juntos durante la migración. Los informes de salud usan su fecha de recepción; los eventos de negocio usan la fecha del evento. Mantenga activo el servicio Compose `partitions`: comprueba las particiones cada minuto y prepara siete días de antelación con una conexión de migración. No expone puertos HTTP ni necesita credenciales del proveedor de identidad o claves de contenido. La configuración incluida establece `max_locks_per_transaction=1024` y `max_connections=160`; cambiar estos ajustes requiere reiniciar PostgreSQL de forma planificada. Compruebe el límite de 160 conexiones con todas las réplicas y los solapamientos de despliegue antes de cambiar la topología.

Antes de actualizar una base existente, haga una copia de seguridad verificada y programe una ventana de mantenimiento. El historial se copia en lotes confirmados; su acceso puede no estar disponible hasta completar el cambio. Si se interrumpe, repita la migración con la misma base y credenciales. No borre los volúmenes ni el estado de migración. Una partición diaria ausente produce `503 storage_not_ready` con un plazo de reintento; restablezca el proceso de particiones antes de considerar los reintentos como una ingestión completada.

Detenga todos los procesos API de la versión anterior, incluidos los procesos combinados `all`, y deje terminar sus solicitudes en curso antes de ejecutar la migración. Inicie únicamente la nueva versión cuando la migración termine correctamente: los formatos de admisión antiguos y nuevos no deben funcionar simultáneamente.

## Diagnosticar antes de ajustar

| Observación | Comprobación útil |
| --- | --- |
| Respuestas API `429` | Identificar la cuota alcanzada y respetar la reanudación indicada; aumentar el HPA no eleva las cuotas. |
| Respuestas API `503` | Examinar el código de error, los registros, la admisión, los pools y la disponibilidad de PostgreSQL. |
| Cola del Collector cerca de su capacidad | Comprobar el rendimiento del destino, el espacio persistente y los fallos de enqueue; no aumentar la cola a ciegas. |
| Archivado WAL retrasado o fallido | Restablecer el archivo y comprobar la cadena de restauración antes de considerar protegidos los eventos reconocidos. |
| CPU de API limitada, pods listos | Examinar el throttling y la capacidad de los nodos antes de modificar requests, limits o réplicas. |
| PostgreSQL saturado o esperas de pool | Distinguir CPU, entradas/salidas, bloqueos y planes SQL; más pods pueden agravar la contención. |
| Backlog con PostgreSQL disponible | Comprobar el número de particiones ejecutables y las respuestas del destinatario; sus `429`, `503` o plazos de reanudación también limitan el rendimiento. |
| Métrica HPA desconocida o caducada | Controlar mantenimiento, scrape autenticado, etiquetas, adaptador y frescura; no sustituir la ausencia por cero. |
| Pods adicionales Pending o no Ready | Controlar los recursos del clúster, los eventos Kubernetes, la imagen y las sondas. |
| Réplicas aún presentes después de un pico | Observar la ventana deslizante de 300 segundos y la reducción progresiva antes de concluir que hay un defecto. |

## Ajustar con una carga representativa

1. Fije sus objetivos de tiempo de respuesta de API y de plazo de entrega completo, así como el tráfico, los destinos y la retención previstos.
2. Reproduzca picos repetidos con un historial representativo. Mida por separado el final de la ingestión, la recepción en el destinatario y la validación del registro; compruebe los eventos faltantes, las reanudaciones y los duplicados.
3. Registre las réplicas realmente Ready, la CPU/throttling, la memoria, las conexiones, las esperas de PostgreSQL, los pools y el tiempo de red. Compruebe que los pods añadidos realizan trabajo.
4. Modifique una sola variable justificada por estas mediciones, y compárela con una carga y un historial idénticos. No oculte una saturación alargando simplemente los tiempos de espera.
5. Controle la vuelta natural al mínimo, una actualización con sustitución de pods y la reanudación tras una indisponibilidad antes de conservar sus ajustes.
