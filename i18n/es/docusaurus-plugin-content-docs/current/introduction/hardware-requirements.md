---
sidebar_position: 2
title: Requisitos técnicos
---

# Requisitos técnicos

Esta página presenta los componentes y recursos que se deben prever para desplegar Milvago Community o Enterprise. El dimensionamiento depende del número de puestos activos, el volumen de eventos, los contenidos conservados y su período de retención.

## Plataforma de servidor

| Elemento | Requisito de despliegue |
| --- | --- |
| Host | Máquina física o virtual Linux x86-64, con un motor de contenedores Linux |
| Aplicación | Imagen de Milvago correspondiente a su edición; el servidor Go también sirve la consola web |
| Base de datos | PostgreSQL, con almacenamiento SSD persistente y copias de seguridad en un almacenamiento independiente |
| Identidad | Keycloak, con una base dedicada, una URL pública y un certificado TLS |
| Acceso | Nombres DNS y HTTPS para Milvago y el proveedor de identidad |
| Almacenamiento temporal | Directorio escribible para preparar instaladores y actualizaciones |

Los archivos Compose de Community y de la instalación local de Enterprise indican **PostgreSQL 19.0** y **Keycloak 26.8.3-0**. Compruebe las versiones de su distribución y la disponibilidad de imágenes para su procesador, en especial en ARM64.

Si ya utiliza PostgreSQL 18, planifique una [actualización de versión mayor](https://www.postgresql.org/docs/19/upgrading.html) para las bases de datos de la aplicación y del servicio de identidad. Pruebe las copias de seguridad y la restauración en un entorno separado antes de cambiar de imagen. Nunca inicie PostgreSQL 19 directamente sobre el directorio de datos de PostgreSQL 18.

Milvago no aloja ningún modelo de lenguaje: **no se necesita GPU ni acelerador de IA**. La consola está integrada en el servidor y no necesita un servicio Node.js en producción. Los sistemas destinatarios de las exportaciones Enterprise, como un recopilador OTLP o un SIEM, se dimensionan por separado.

## Dimensionar CPU y memoria

Dimensione conjuntamente **Milvago, PostgreSQL y Keycloak**, así como el sistema host y el motor de contenedores. Estos servicios pueden compartir una máquina o alojarse por separado.

| Entorno | vCPU | RAM | Espacio en disco |
| --- | ---: | ---: | ---: |
| Laboratorio | 1 | 2 GB | 50 GB |
| Producción, menos de 1.000 puestos | 2 | 4 GB | 150 GB |
| Producción, a partir de 1.000 puestos | 4 | 8 GB | 300 GB |

Estos valores son puntos de partida para un host compartido. Ajústelos según el número de eventos enviados por cada puesto, el período de retención y los picos de actividad. Mantenga el almacenamiento de PostgreSQL en SSD, como se indica en la sección [Almacenamiento y retención](#almacenamiento-y-retención).

Para 8.000 puestos, determine CPU, memoria y almacenamiento según los flujos sostenidos de eventos e informes técnicos, las consultas simultáneas y los contenidos conservados. Los puntos de partida anteriores no dimensionan la carga descrita más abajo.

| Componente | Factores que deben tenerse en cuenta |
| --- | --- |
| Milvago | Flujo de eventos, sincronizaciones simultáneas de puestos, consultas, informes y exportaciones activadas |
| PostgreSQL | Volumen conservado, índices, búsquedas, escrituras simultáneas, purgas y copias de seguridad |
| Keycloak | Inicios de sesión simultáneos, renovaciones de sesión e integraciones de identidad |

Reserve memoria por separado para PostgreSQL, los servicios Go, Keycloak, el proxy inverso y el host. Incluya los procesos de proyección, mantenimiento, copia de seguridad y restauración en ese presupuesto.

`work_mem` se aplica a operaciones de consulta, incluidos los workers paralelos. Presupueste ordenaciones y hashes concurrentes, buffers compartidos y mantenimiento. Consulte los [parámetros de memoria PostgreSQL](https://www.postgresql.org/docs/18/runtime-config-resource.html).

Para cada instancia PostgreSQL, sume las conexiones máximas de todos los pools y workers y reserve capacidad para mantenimiento, copias de seguridad y administración. La [guía de dimensionamiento PostgreSQL](../avance/dimensionnement-postgresql-hpa.md) describe los parámetros suministrados y la interfaz de supervisión restringida.

Defina la capacidad a partir de una carga representativa de su despliegue y conserve margen para los picos de actividad, reinicios y mantenimiento. Mida ráfagas repetidas con un historial representativo, que cubran la ingestión y la entrega de las exportaciones; siga la CPU, las esperas de PostgreSQL y los pools antes de modificar los recursos o las réplicas. El número de puestos por sí solo no basta: la frecuencia de uso y la conservación de contenidos influyen directamente en las necesidades.

La [guía de dimensionamiento de Keycloak](https://www.keycloak.org/high-availability/single-cluster/concepts-memory-and-cpu-sizing) completa esta evaluación para el servicio de identidad. Los recursos de compilación de imágenes y agentes se deben prever por separado de los recursos de explotación.

## Prueba breve de carga con 8.000 puestos

Una prueba de tres minutos en Docker Desktop utilizó 8.000 puestos simulados en una sola organización con 512.000 eventos de negocio precargados. PostgreSQL se limitó a 14 vCPU y 8 GiB de RAM. El proceso Go, que alojaba la API, los workers de proyección y el generador de carga, se limitó a 10 vCPU y 3 GiB. Los pools de la API permitieron 16 conexiones de control, 8 de ingesta y 4 de consola.

La prueba procesó 278 eventos de negocio y 1.600 señales de presencia por segundo, informes de estado y comprobaciones de políticas cada 30 segundos por puesto, y consultas del catálogo de detección cada 60 segundos. Las 100 sesiones simuladas de consola enviaron en total 10 solicitudes por segundo. Las 1.800 solicitudes de consola se completaron correctamente. El p95 máximo de la consola fue de 506 ms y el p99 máximo, de 544 ms. Los 48.000 informes de estado fueron visibles en menos de cinco segundos tras la confirmación de ingesta.

La carga medida utilizó metadatos de negocio con la recopilación de contenido deshabilitada. Tome estas cifras como referencia para las condiciones de la prueba. Compruebe la carga sostenida, los datos históricos, los picos de recuperación, los inicios de sesión simultáneos y el crecimiento del almacenamiento antes de dimensionar un despliegue real.

Las tres muestras de recursos tomadas durante la carga breve alcanzaron unos 8 GiB de memoria para PostgreSQL y 0,59 GiB para el proceso Go. El volumen de datos de la prueba alcanzó 6,0 GiB durante la ejecución completa. En otra prueba de lectura en frío con 4.096.000 eventos precargados, PostgreSQL alcanzó su límite de 8 GiB y el volumen de prueba, 16,8 GiB. Estas cifras corresponden a los dos conjuntos de datos y al almacenamiento del entorno de pruebas.

### Prueba Enterprise de cinco minutos con un historial mayor

La prueba Enterprise del 30 de noviembre de 2026 utilizó rutas HTTP aisladas, credenciales sintéticas, el esquema `2026110563`, 4.096.000 eventos de negocio precargados, 8.000 puestos simulados y 100 sesiones de consola. PostgreSQL tenía un límite de 18 vCPU. Los pools de la API permitían 16 conexiones de control, 12 de ingesta y 4 de lectura. El generador envió 83.400 eventos de negocio, 480.000 heartbeats, 80.000 informes de salud, 80.000 solicitudes de políticas y 40.000 solicitudes de catálogo. Al finalizar, la base contenía 4.179.400 hechos y la misma cantidad de recibos. En 3.000 lecturas de consola, el p95 más alto fue de 644 ms y el p99 más alto de 783 ms.

Con esta configuración, la prueba al triple de la tasa nominal se detuvo a los 15,07 segundos cuando la actualización de Shadow más antigua en cola superó los cinco segundos. La prueba de recuperación del atraso se detuvo a los 18,33 segundos al llenarse la cola del generador. Estas cifras sirven de referencia a carga nominal. Quedan por determinar la capacidad en picos, la tasa de recuperación del atraso y los recursos necesarios para una carga sostenida en esta versión.

Una segunda compilación con el mismo esquema incorporó un índice para purgar los informes de salud. Con esta versión, la cola del generador se llenó a los 36,97 segundos de carga nominal y quedaron siete solicitudes sin enviar. En el pico de carga, la actualización de Shadow más antigua llevaba 5,335 segundos en espera. La prueba de recuperación del atraso se detuvo a los 15,73 segundos con tres solicitudes sin enviar. Queda por demostrar la capacidad sostenida para 8 000 equipos con esta versión.

El 1 de diciembre, la versión con la corrección de retención DLP completó cinco minutos a 278 eventos de negocio por segundo. Cada uno de los 83.400 eventos tenía su recibo. En 3.000 lecturas de consola, el p95 máximo por ruta fue de 764 ms y el p99 máximo, de 906 ms. Durante los 299 segundos de tráfico medidos, PostgreSQL utilizó una media de 12,33 núcleos. La API y el generador de carga sintética compartieron un contenedor que utilizó una media de 7,24 núcleos.

En el pico de carga, la actualización de Shadow más antigua llevaba 5,413 segundos en espera y la prueba se detuvo a los 10,92 segundos. La recuperación del atraso se detuvo a los 9,78 segundos al agotarse el plazo de la consulta HTTP de inventario que comprobaba la visibilidad tras el acuse de recibo. Queda por verificar la capacidad con carga sostenida.

## Almacenamiento y retención

Prevea almacenamiento SSD persistente para PostgreSQL. Su volumen debe cubrir los datos de la aplicación, los índices, los registros de transacciones (WAL), los datos de identidad y el espacio necesario para el mantenimiento.

Para estimar el volumen de eventos, utilice la fórmula siguiente:

**Puestos activos × eventos por puesto y por día × días de retención × tamaño medio almacenado en base de datos de un evento.** El tamaño de un mensaje OTLP transmitido es distinto de esta fórmula; no representa ni el volumen almacenado ni el crecimiento de PostgreSQL.

Añada los contenidos conservados, inventarios, auditorías e índices si no están ya incluidos en ese tamaño medio. Los eventos y contenidos pueden tener períodos de retención diferentes. Prevea también espacio para las imágenes, los instaladores y los registros operativos.

Las copias de seguridad deben disponer de un almacenamiento distinto y de un procedimiento de restauración comprobado. Mantenga espacio libre para las migraciones y los picos de escritura; una purga de datos no reduce necesariamente de inmediato el tamaño del volumen PostgreSQL.

Por ejemplo, 8.000 equipos que envían 1.000 eventos diarios producen los siguientes volúmenes. La columna de contenido ilustra una carga útil cifrada conservada de 4 KiB por evento:

| Retención | Eventos | Solo carga útil del contenido cifrado |
| --- | ---: | ---: |
| 30 días | 240 millones | Aproximadamente 0,98 TB |
| 365 días | 2.920 millones | Aproximadamente 11,96 TB |
| 1.095 días | 8.760 millones | Aproximadamente 35,88 TB |

Aquí, 1 KiB equivale a 1.024 bytes y 1 TB a 1.000.000.000.000 bytes. Ajuste la estimación a la configuración de recopilación, la proporción de eventos con contenido, el tamaño cifrado y la retención del contenido. Mida la compresión de los datos cifrados almacenados antes de contar con un ahorro.

Cuente por separado los informes de estado de los detectores y las observaciones de inventario, según el número real de navegadores activos y la frecuencia de los informes. Incluya los informes sin observaciones, sus recibos, auditorías y vistas derivadas. Aumentar la retención conserva los datos recopilados que siguen siendo elegibles; no activa la recopilación de texto ni recrea datos eliminados.

Las capacidades de disco iniciales anteriores no dimensionan esta carga. Mida los bytes almacenados por evento, incluya todos los índices y cada réplica y añada WAL y copias de seguridad separadas. Incluya también el proceso de proyección en el presupuesto de CPU y memoria; utiliza su propio pool PostgreSQL limitado.

En una prueba de almacenamiento se insertaron 100.000 eventos de negocio. Los metadatos, los acuses de recibo y sus índices crecieron una media de 1.628 bytes por evento en Community y 2.055 en Enterprise. Una muestra independiente de 10.000 mensajes cifrados con 1 KiB de texto cada uno añadió una media de 1.726 bytes por mensaje en ambas ediciones.

Con estas medias, 240 millones de eventos ocuparían unos 391 GB en Community o 493 GB en Enterprise para metadatos y acuses de recibo. Conservar un mensaje comparable por evento elevaría las estimaciones a 805 GB y 907 GB respectivamente (GB decimales). Calcule por separado las proyecciones, las demás familias de datos, el WAL, el mantenimiento y las copias de seguridad.

## Rendimiento del almacenamiento y margen disponible

Mida los caudales de lectura y escritura, las IOPS y la latencia en el almacenamiento previsto, con ingestión, consultas, checkpoints, autovacuum y copias de seguridad simultáneos. Cuente por separado las escrituras en el destino de las copias y la restauración cuando compartan host o ruta de almacenamiento.

Los contadores I/O de PostgreSQL no distinguen las lecturas servidas por la caché del sistema de las lecturas físicas del disco. Compare variaciones durante el mismo intervalo y tenga en cuenta los reinicios de contadores. Consulte las [estadísticas PostgreSQL](https://www.postgresql.org/docs/18/monitoring-stats.html).

Presupueste por separado datos, WAL, copias y espacio de mantenimiento. Mantenga `fsync=on`, `full_page_writes=on` y `synchronous_commit=on`. El WAL puede superar `max_wal_size` por retrasos de archivado o slots de replicación retenidos. Consulte los [parámetros WAL](https://www.postgresql.org/docs/18/runtime-config-wal.html).

Una medición en Docker Desktop o en una máquina virtual describe esa ruta de almacenamiento y cachés. Compruebe el host de producción previsto con un historial y contenidos representativos antes de considerar suficientes sus recursos de CPU, memoria o disco. Los inicios de sesión simultáneos, TLS, las exportaciones activadas y la configuración de recopilación también influyen en el resultado.

## Despliegue con Docker

Para una instalación de producción, configure TLS, los nombres DNS, el relé SMTP, los secretos y los volúmenes persistentes. El archivo Compose proporcionado inicia Keycloak en modo de producción (`start`) y ofrece un servidor de correo de prueba. Conecte un relé SMTP de producción antes de la puesta en servicio.

## Puestos equipados con el agente

Los paquetes de instalación están destinados a **Windows x64** y **Linux x86_64**. La matriz de navegadores y los modos de servicio Windows/Linux se detallan en [Arquitectura técnica](architecture.md).

Prevea espacio para los binarios, el estado local, los registros y la coexistencia de la versión antigua y la nueva durante una actualización. Las necesidades de memoria del puesto también incluyen el navegador y su extensión. En Enterprise, tenga en cuenta los servicios de recopilación y filtrado activados.

La cola principal sin conexión tiene por defecto un límite de **10 000 eventos y 8 MiB serializados**. Reúne eventos heredados y de Shadow AI; este límite no se aplica a toda la memoria ni a todo el almacenamiento del agente. La caché de respaldo SYSTEM del navegador sigue siendo distinta, con sus propios límites de 1000 eventos o lotes de estado y 8 MiB. Los cuatro umbrales `queue.max_events`, `queue.max_size_mb`, `logging.max_file_mb` y `logging.retained_files` se pueden ajustar en `milvago.toml`; los registros utilizan por defecto un archivo actual y cinco archivos archivados, con rotación a 10 MiB. Consulte la [configuración del agente](../avance/agent-configuration.md).

## Red y preparación de la explotación

Los puestos deben poder acceder a la URL HTTPS de Milvago. Los navegadores utilizados para la consola también deben poder acceder al proveedor de identidad. Prevea la resolución DNS y la sincronización horaria; mantenga PostgreSQL en una red privada. Las conexiones y los puertos se detallan en [Arquitectura técnica](architecture.md).

Estime el ancho de banda entrante de las cargas útiles como **eventos por segundo × bytes medios transmitidos por evento × 8**, en bits por segundo. Por ejemplo, 8 millones de eventos en ocho horas activas representan unos 278 eventos/s; con 1 KiB transmitido por evento, solo las cargas útiles requieren unos 2,28 Mbit/s.

Añada heartbeats, informes de detectores, sobrecarga HTTP/TLS, respuestas, consultas, exportaciones, copias de seguridad y descargas de actualizaciones en cada enlace afectado. Utilice los bytes transmitidos para la red y los bytes cifrados almacenados para el almacenamiento. Incluya el reenvío tras una interrupción además del tráfico habitual. Escalone los despliegues en grandes flotas para limitar los picos de transferencia.

Antes de poner en producción, compruebe los tiempos de respuesta, el crecimiento del almacenamiento, las operaciones de purga, la restauración de las copias de seguridad y la recuperación tras una interrupción. Utilice estos resultados para ajustar los recursos y los umbrales de supervisión de su entorno.


Para un clúster 18.x existente, consulte las [indicaciones de actualización a PostgreSQL 18.7](https://www.postgresql.org/docs/18/release-18-7.html#RELEASE-18-7-MIGRATION) antes de actualizarlo.
