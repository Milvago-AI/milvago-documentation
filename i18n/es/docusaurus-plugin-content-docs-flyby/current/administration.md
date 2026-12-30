---
sidebar_position: 1
title: Administrar la sonda
description: Actualizaciones, acceso perdido, estado, copia de seguridad y certificado
---

# Administrar la sonda

## Actualizar la sonda {/* #update-the-probe */}

El catálogo de servicios de IA forma parte de la imagen. Actualice la imagen para renovarlo.

1. [Descargue y verifique la nueva imagen](installation.md#download-the-image). La página de instalación indica la versión actual.
2. Detenga y elimine el contenedor con `docker stop flyby` y después `docker rm flyby`. Conserve el volumen `flyby-data`.
3. Arranque la nueva imagen con las mismas opciones y el mismo volumen.
4. Abra la vista general y revise las alertas. Si se añadieron dominios, vuelva a aplicar la configuración DNS.

Cuando una actualización cambia la base de datos, la sonda primero hace una copia de ella en el volumen de datos. La copia se elimina después de 7 días, o de inmediato en una purga. No copie nunca usted el archivo de la base de datos mientras la sonda está en marcha.

La configuración se conserva: el asistente no vuelve a empezar.

## Copia de seguridad {/* #back-up */}

Descargue los informes que necesite para guardarlos. Son los únicos resultados que hay que conservar.

Para copiar el volumen completo, detenga primero el contenedor. La copia contiene los mismos datos que la sonda: protéjala y elimínela cuando termine el período de conservación.

## Recuperar el acceso {/* #recover-access */}

Ejecute estos comandos en el host del contenedor:

| Necesidad | Comando |
| --- | --- |
| Restablecer la contraseña del administrador | `docker exec -it flyby flyby-cli reset-password` |
| Permitir de nuevo que todas las redes accedan a la interfaz | `docker exec -it flyby flyby-cli reset-ui-access` |
| Mostrar la versión | `docker exec -it flyby flyby-cli version` |

La contraseña nueva se escribe dos veces y no se muestra. El comando cierra todas las sesiones y levanta un bloqueo de inicio de sesión.

Después de `reset-ui-access`, vuelva a restringir las redes en la [página Red](network.md).

## Comprobar el estado

La imagen incluye una comprobación de estado que su motor de contenedores puede usar. Para ejecutarla usted mismo:

```bash
docker exec flyby flyby-cli health
```

Falla si la sonda no responde, no puede guardar sus datos o tiene menos de 256 MiB libres. Un exportador que no envía nada no hace que falle: en su lugar, la vista general muestra una alerta.

## Certificado de la interfaz

La sonda crea un certificado autofirmado válido durante 825 días. Lo sustituye al arrancar durante los últimos 30 días. La huella cambia entonces y el navegador vuelve a advertir: compárela con la del registro.

## Ayudar a mejorar el catálogo {/* #help-improve-the-catalog */}

Este comando genera un archivo CSV con las direcciones de servicios de tipo desconocido:

```bash
docker exec flyby flyby-cli export-unknown > unknown.csv
```

Contiene solo direcciones de servicios y dominios del catálogo. No se envía nada automáticamente: revise el archivo y compártalo con Milvago si lo desea.
