---
sidebar_position: 1
title: Referencia
description: Puertos, opciones del contenedor, variables, límites y comandos
---

# Referencia

## Puertos

| Puerto | Protocolo | Uso |
| --- | --- | --- |
| 53 | UDP y TCP | Reenviador DNS |
| 2055 | UDP | NetFlow v9 |
| 4739 | UDP | IPFIX |
| 8443 | TCP | Interfaz web (HTTPS) |

## Opciones del contenedor {/* #container-options */}

| Opción | Motivo |
| --- | --- |
| `--read-only` | La sonda escribe solo en su volumen de datos |
| `--cap-drop ALL --cap-add NET_BIND_SERVICE` | Puerto 53 sin root. La sonda no arranca sin esta capacidad. |
| `--security-opt no-new-privileges` | Ningún proceso puede obtener más permisos |
| `--memory 4g` | Límite de memoria. La sonda se adapta a él. |
| `-v flyby-data:/data` | Todos los datos de la sonda. Una sonda por volumen. |
| `--restart unless-stopped` | Se reinicia junto con el host |

El contenedor se ejecuta como usuario `65532`. La imagen no contiene ningún shell.

## Variables de entorno {/* #environment-variables */}

Los valores predeterminados sirven para la mayoría de las redes. Un valor incorrecto impide que la sonda arranque, y el registro indica cuál es.

| Variable | Predeterminado | Uso |
| --- | --- | --- |
| `FLYBY_HTTPS_ADDR` | `:8443` | Dirección de escucha de la interfaz |
| `FLYBY_DNS_ADDR` | `:53` | Dirección de escucha del reenviador DNS |
| `FLYBY_NETFLOW_ADDR` | `:2055` | Dirección de escucha para NetFlow v9 |
| `FLYBY_IPFIX_ADDR` | `:4739` | Dirección de escucha para IPFIX |
| `FLYBY_EVIDENCE_MIN_DAYS` | `2` | Días necesarios para **Confirmado por resolución DNS** (de 1 a 30) |
| `FLYBY_EVIDENCE_MIN_RESOLUTIONS` | `3` | Resoluciones necesarias para el mismo nivel (de 1 a 1000) |
| `FLYBY_CORR_TOLERANCE` | `5m` | Tiempo permitido entre una respuesta DNS y un flujo (hasta `1h`) |
| `FLYBY_MAP_GRACE` | `6h` | Tiempo durante el que se recuerda una dirección después de que caduque su respuesta DNS (hasta `168h`) |
| `FLYBY_SELF_RESOLVE_EVERY` | `15m` | Frecuencia con la que la sonda consulta por sí misma los dominios del catálogo (`0` lo desactiva; en otro caso, de `1m` a `24h`) |
| `FLYBY_DATA_DIR` | `/data` | Directorio de datos |

Cambiar los umbrales de evidencia cambia los informes. Su anexo técnico muestra los valores usados.

## Comandos

Ejecútelos con `docker exec flyby flyby-cli <command>`.

| Comando | Uso |
| --- | --- |
| `version` | Muestra la versión |
| `health` | Comprueba que la sonda responde. El código de salida no es 0 si falla. |
| `reset-password` | Establece una nueva contraseña de administrador. Necesita `docker exec -it`. Cierra todas las sesiones y levanta un bloqueo. |
| `reset-ui-access` | Permite de nuevo que todas las redes accedan a la interfaz |
| `export-unknown` | Muestra en CSV las direcciones de servicios de tipo desconocido |

## Límites

| Elemento | Límite |
| --- | --- |
| Historial | 30 días |
| Cuentas de administrador | 1 |
| Contraseña | De 12 a 128 caracteres |
| Nombre de la organización | 200 caracteres |
| Nombre del socio | 100 caracteres |
| Datos de contacto del socio | 200 caracteres |
| Logotipo del socio | PNG o JPEG, 512 KB, 2000 × 2000 píxeles |
| Informes conservados | 50 archivos o 64 MiB |
| Sesión | 30 minutos sin actividad, 12 horas en total |
| Inicios de sesión fallidos | Retrasos a partir del 5.º, bloqueo de 15 minutos en el 10.º |
| Espacio libre antes de una alerta | 256 MiB |
| Certificado de la interfaz | 825 días, renovado al arrancar durante los últimos 30 |
| Formatos de flujo | NetFlow v9 e IPFIX |
| Tráfico vinculado a servicios de IA | TCP y UDP, puerto 443 |
