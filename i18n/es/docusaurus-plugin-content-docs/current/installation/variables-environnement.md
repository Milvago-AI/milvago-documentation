---
sidebar_position: 5
title: Variables de entorno
---

# Variables de entorno

Toda la configuración del servidor pasa por el entorno: la consola nunca lee una y nada se ajusta en caliente. Una variable ausente o inválida detiene el servidor con el mensaje exacto del problema — no hay repliegue silencioso. Las variables necesarias también dependen del rol del proceso.

## Roles de proceso

`MILVAGO_ROLE` selecciona la responsabilidad del proceso. Su valor predeterminado, `all`, conserva el proceso combinado para los despliegues existentes. En Kubernetes, separe los roles y monte solo los secretos que necesita cada pod.

El instalador y el inicializador desde las fuentes con `--start` seleccionan el perfil compacto
mediante `compose.compact.yaml`: migración puntual, API y procesos separados. La API no recibe
`MIGRATION_DATABASE_URL` ni `BOOTSTRAP_EMAIL`. Conserve este perfil en los comandos manuales de
Compose; un comando limitado al archivo base selecciona el modo de compatibilidad.

| Valor | Responsabilidad | Particularidades |
| --- | --- | --- |
| `all` | API, mantenimiento, exportaciones Enterprise y migraciones | modo de compatibilidad; reúne los secretos de los roles correspondientes |
| `migrate` | migraciones e inicialización | usa `MIGRATION_DATABASE_URL`; se ejecuta como Job antes de la API |
| `api` | HTTP, consola y agentes | no recibe URL de migración ni identidad de inicialización |
| `exports` | exportaciones Enterprise | no sirve la consola ni ejecuta migraciones |
| `maintenance` | tareas de mantenimiento | no sirve la consola ni ejecuta migraciones |
| `partitions` | Preparar y retirar particiones de almacenamiento | una conexión de migración; sin escucha HTTP ni claves de cifrado |
| `projector` | Reconstruir contadores de presencia desde los metadatos conservados | usuario PostgreSQL separado; sin escucha HTTP ni claves de sesión o contenido |

## Obligatorias según el rol

| Variable | Función |
| --- | --- |
| `DATABASE_URL` | conexión PostgreSQL de runtime |
| `MIGRATION_DATABASE_URL` | conexión del propietario de la base para `all`, `migrate` y `partitions`; no debe entregarse al proceso de proyección |
| `PROJECTOR_DATABASE_URL` | conexión PostgreSQL dedicada, obligatoria solo para `projector` |
| `APP_URL` | origen HTTP o HTTPS de la aplicación; HTTPS activa las cookies seguras |
| `OIDC_ISSUER` | emisor Keycloak (HTTP o HTTPS) |
| `OIDC_CLIENT_ID` / `OIDC_CLIENT_SECRET` | cliente OIDC de la consola |
| `SESSION_KEY` | raíz de cifrado de los tokens OIDC de sesión (AES-256-GCM, 32 bytes en base64 estándar) |
| `CONTENT_KEYS` | raíces del contenido sellado, formato `version:base64` (`1:<32 bytes base64>,2:…`); la versión más alta sella, las anteriores solo abren |
| `POLICY_SIGNING_KEY` | semilla Ed25519 de firma de las políticas y catálogos (32 bytes en base64) |

`DATABASE_URL` y `CONTENT_KEYS` son necesarios para `all`, `api`, `migrate`, `maintenance` y `exports`. La API requiere `APP_URL`, la configuración OIDC, `SESSION_KEY` y `POLICY_SIGNING_KEY`. `migrate` también requiere `APP_URL`, y `maintenance` requiere el emisor OIDC. En Milvago Enterprise, `migrate` también requiere `OIDC_ISSUER`, salvo que el servidor MCP esté desactivado (`MILVAGO_MCP`). El rol `exports` solo se acepta en Milvago Enterprise y no necesita secretos de sesión de consola, URL de migración ni identidad de inicialización.

El proceso `partitions` recibe únicamente su conexión de migración. El proceso `projector` recibe únicamente su conexión dedicada y los parámetros de su rol: no monte en él secretos OIDC ni claves de sesión, contenido o firma de políticas. Sus permisos PostgreSQL permiten leer metadatos y escribir datos derivados; no permiten modificar eventos fuente ni leer el contenido de los mensajes o las identidades conservadas.

Las pilas gestionadas crean este usuario antes de la migración. Con PostgreSQL externo, solicite al administrador de la base que ejecute `deploy/postgres-projector.sql` antes de iniciar `migrate`. Proporcione las variables psql no secretas `projector_role` y `database_name`, y la credencial mediante la variable de entorno `MILVAGO_PROJECTOR_PASSWORD`. El script conserva una credencial existente y rechaza roles administrativos, membresías o límites de conexiones incompatibles. En Enterprise, los archivos Compose suministrados establecen `DB_PROJECTOR_ROLE=milvago_commercial_projector` y utilizan `COMMERCIAL_PROJECTOR_PASSWORD`; Community utiliza `DB_PROJECTOR_PASSWORD`.

Después de la migración, mantenga activo el servicio `projector`. Al reiniciarlo, reanuda el trabajo pendiente duradero; no reimporte eventos ni utilice la credencial de migración para eludir un error de permisos.

:::warning
`SESSION_KEY` y `CONTENT_KEYS` tienen funciones distintas **por construcción**: la sesión es desechable (una rotación cuesta reconexiones), el contenido sellado es durable. Una entrada `CONTENT_KEYS` igual a `SESSION_KEY` se rechaza en el arranque.
:::

## Con valor por defecto

| Variable | Por defecto | Función |
| --- | --- | --- |
| `DB_RUNTIME_ROLE` | `milvago_runtime` | rol PostgreSQL del runtime (RLS en Enterprise); formato `^[a-z_][a-z0-9_]{0,62}$` |
| `DB_PROJECTOR_ROLE` | `milvago_projector` | usuario PostgreSQL restringido usado por la migración y la proyección; debe ser distinto de `DB_RUNTIME_ROLE` |
| `MILVAGO_PROJECTOR_CONNECTIONS` | `2` | conexiones de proyección por proceso, de 2 a 4; un nuevo usuario tiene un límite global de 4 entre procesos, mientras se conserva un límite existente válido |
| `STATIC_DIR` | `../console/dist` | bundle de consola servido por el mismo binario |
| `LISTEN_ADDR` | `:4020` | puerto de escucha HTTP |
| `COMMUNITY_ORG_NAME` | `Milvago` | nombre de la organización Community creada en el arranque |
| `PUBLIC_URL` | valor de `APP_URL` | origen público mostrado a los agentes (solo origen: ni ruta, ni consulta, ni fragmento) |
| `OIDC_INTERNAL_URL` | — | emisor OIDC visto desde la red interna, si es diferente |
| `EDITION` | fijada en la compilación | debe corresponder a la composición compilada del binario; en caso contrario, rechazo en el arranque |
| `BOOTSTRAP_EMAIL` | vacía | dirección de la primera cuenta, creada automáticamente por `all` o `migrate` («modo automático»). Dejada vacía, es el asistente de [primera instalación](premiere-installation.md) quien crea esta cuenta en lugar de una importación. |
| `OIDC_ADMIN_CLIENT_ID` / `OIDC_ADMIN_CLIENT_SECRET` | — | necesario para las operaciones de perfil, invitaciones, directorio y SSO de los roles `api` o `all` (con un Keycloak existente, conceda a esta cuenta de servicio `manage-identity-providers` y `view-identity-providers`, y dé al cliente de la consola el ámbito `basic`, que lleva `auth_time`), para el asistente de [primera instalación](premiere-installation.md) y para las comprobaciones de mantenimiento de Keycloak; no se exige al iniciar y las exportaciones no lo usan |

## Facultativas `MILVAGO_*`

| Variable | Efecto |
| --- | --- |
| `MILVAGO_INSTALLER_DIRECTORY` | directorio de los MSI y manifiestos servidos a los dispositivos; las actualizaciones se sirven junto a los instaladores |
| `MILVAGO_UPDATE_PUBLIC_KEY` | clave de verificación de los manifiestos de actualización (32 bytes base64), separada de la clave de firma de las políticas |
| `MILVAGO_HYBRID_CONFIG` | Ruta absoluta del archivo privado de configuración del canal híbrido de la API. Limite la lectura a la cuenta de servicio. Utilícelo solo en pruebas aisladas hasta validar cada plataforma de destino. |
| `MILVAGO_AGENT_CHANNEL_MODE` | Con `MILVAGO_HYBRID_CONFIG`, el modo predeterminado es `strict`. La API pública rechaza las solicitudes de los agentes con el código HTTP 403. Use la dirección de registro híbrido y después la de TLS mutuo. Defina `strict` explícitamente para impedir el inicio si falta la configuración. Reserve `migration` para el período en que los agentes antiguos aún necesiten la API pública. Ambos modos requieren el archivo. Si omite ambas variables, el servicio anterior sigue activo. |
| `MILVAGO_PUBLISHER_V2` | Claves públicas Ed25519 y SLH-DSA para verificar los paquetes firmados. Obligatorias cuando la API híbrida distribuye instaladores. Utilice el mismo valor de confianza para el servidor y la compilación del agente. |
| `MILVAGO_PREVIOUS_UPDATE_PUBLIC_KEY` | Clave pública de actualización anterior, solo durante una transición planificada. Requiere la clave activa y las claves independientes del editor. |
| `MILVAGO_VAULT_KEY` | Clave de envoltura de la bóveda compartida por los procesos del servidor, 32 bytes aleatorios en Base64. Consulte [Antes de activar la bóveda](../administration/confidentialite.md). |
| `MILVAGO_SETUP_TOKEN` | token de un solo uso de al menos 32 caracteres que abre el asistente de [primera instalación](premiere-installation.md) mientras `BOOTSTRAP_EMAIL` está vacía; el servidor solo conserva su huella SHA-256, nunca registrada |
| `MILVAGO_SHADOW_METRICS` | cierra `GET /api/shadow/metrics` en la instancia si `0`/`false`/`off`/`no`; abierta por defecto |
| `MILVAGO_MCP` | cierra el servidor MCP Enterprise si `0`/`false`/`off`/`no`; servido por defecto (la ausencia de la variable es el estado normal) |
| `MILVAGO_DEBUG` | abre el editor del catálogo de detección y sus rutas de escritura si `1`/`true`/`on`/`yes`; la publicación sigue sujeta al Propietario raíz y a una MFA reciente — es un ajuste de ruido, no una frontera de seguridad |
| `MILVAGO_DEMO_READONLY` | rechaza toda mutación de consola, sea cual sea el rol (instancia de demostración no supervisada); la ingestión de los dispositivos queda voluntariamente fuera del alcance |
| `MILVAGO_DEMO_MCP_KEY` | clave MCP mostrada en la página de perfil de una instancia de demostración — conservada únicamente si `MILVAGO_DEMO_READONLY` está activo: una instancia que acepta escrituras nunca muestra una clave que no ha servido |
| `MILVAGO_PUBLISHER_URL` + `MILVAGO_PUBLISHER_CREDENTIAL` + `MILVAGO_PUBLISHER_PUBLIC_KEY` | conexión al servicio del editor: los tres valores se proporcionan juntos; consulte [Conectar al servicio del editor](../avance/service-editeur.md) |
| `MILVAGO_METRICS_TOKEN` | token deliberado que expone la ruta de métricas más allá de la consola |
| `MILVAGO_OTEL_HTTP_HOSTS` | hosts HTTP OTLP autorizados, separados por comas; cada entrada se valida estrictamente (solo host, sin usuario, ruta, consulta ni fragmento) |
| `MILVAGO_EXPORT_CA_FILE` | archivo PEM (≤ 1 MB) de autoridades raíz para los destinos de exportación; debe contener al menos un certificado explotable |

## Cambiar la clave de actualización en un entorno de prueba híbrido

Mantenga las claves del editor durante la operación. Indique la nueva clave pública en `MILVAGO_UPDATE_PUBLIC_KEY` y la clave pública que aún reconocen los agentes antiguos en `MILVAGO_PREVIOUS_UPDATE_PUBLIC_KEY`. La clave anterior solo permite anunciar la nueva clave hasta que caduque el anuncio firmado. Las nuevas versiones requieren la firma de la clave activa. Ambos documentos también requieren las firmas del editor.

Compruebe que un dispositivo piloto acepta la nueva versión. Retire la clave anterior cuando todos los dispositivos hayan cambiado de clave. Los que se hayan perdido la transición necesitan un paquete de confianza con la clave actual. La clave de despliegue de la organización se conserva. Mantenga sin conexión las claves privadas de actualización y del editor.

En macOS, el instalador con privilegios también comprueba la clave de actualización en su configuración local protegida. Prevea un nuevo paquete de confianza si cambia esa clave. El servidor exige un manifiesto de componentes firmado para cada arquitectura de Mac. Si la prueba falta o no coincide, se bloquea esa actualización.

## Funcionalidades de Keycloak que hay que desactivar

« Milvago desactiva en Keycloak las funcionalidades que no usa y que un cliente que se registra por sí mismo podría activar para obtener tokens sin dirección de redirección: `KC_FEATURES_DISABLED=device-flow,ciba,token-exchange-standard`. Un proveedor de identidad existente que sirva a Milvago debe aplicar el mismo ajuste. »

## Comprobar el inicio de sesión tras actualizar Keycloak

Con [Keycloak 26.8.2](https://www.keycloak.org/docs/26.8.2/upgrading/), una cuenta existente con segundo factor puede recibir un error HTTP 503 después de introducir la contraseña correcta. Si Keycloak registra un error HTTP 401 en su API de administración, compruebe el cliente de servicio antes de cambiar las credenciales del usuario.

1. En la consola de administración de Keycloak, seleccione el dominio afectado. Abra **Clients**, seleccione `milvago-management` o el cliente de servicio definido por `OIDC_ADMIN_CLIENT_ID` y abra **Client scopes**.
2. Confirme que el cliente es confidencial, utiliza una cuenta de servicio y tiene desactivado el inicio de sesión interactivo. Asigne el alcance integrado `kc-admin-api` como predeterminado solo a este cliente. Conserve la configuración de `milvago-console` y los valores predeterminados del dominio.
3. Repita la comprobación en cada dominio de organización afectado. Si Enterprise crea dominios separados, utilice el instalador de la misma versión para actualizar `milvago-provisioner` en `master`. Conserve únicamente el rol `create-realm`.
4. Cuando el servicio obtenga un token nuevo, inicie sesión en un navegador sin cookie de confianza. Valide el segundo factor, abra el registro de auditoría, cierre la sesión y vuelva a iniciarla. Compruebe los eventos `session.login` y `session.logout`. Mantenga el segundo factor activado durante todo el procedimiento.

## Los rechazos de arranque son salvaguardas

La configuración se valida en bloque: raíces de 32 bytes exactamente, versiones `CONTENT_KEYS` positivas y únicas, claves de contenido distintas de `SESSION_KEY`, orígenes HTTP o HTTPS, emisor OIDC bien formado, roles de base bien formados. Un defecto de configuración es un error, no una sustitución silenciosa por una raíz de otro uso.
