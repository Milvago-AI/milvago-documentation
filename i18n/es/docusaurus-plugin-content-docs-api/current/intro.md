---
title: API de Milvago
---

# API de Milvago

Consulte sus dispositivos, el uso de la IA y el inventario de IA desde un script u otra herramienta. Esta referencia cubre las operaciones de lectura más útiles, en el formato estándar OpenAPI. Las páginas de las operaciones están en inglés.

## Crear una clave

Abra [Mi perfil > Claves de API](/docs/mon-profil/cles-api) y conceda a la clave solo los permisos necesarios. Cada operación indica el permiso que exige. Una clave nunca tiene más derechos que la persona que la creó.

## Enviar una solicitud

Use la dirección de su propia consola:

```bash
curl -H "Authorization: Bearer $MILVAGO_API_KEY" \
  "https://milvago.example.com/api/devices?status=approved&limit=100"
```

Sustituya `milvago.example.com` por su dirección. Guarde la clave fuera de sus scripts, por ejemplo en una variable de entorno.

## Leer una lista larga

Si la respuesta contiene `next_cursor`, envíe ese valor en `cursor` para leer la página siguiente. Un valor vacío indica la última página. Las listas que aceptan `offset` también indican el `total`.

## Nombres y datos personales

Las respuestas siguen los ajustes de privacidad de su organización. Sin `devices.read`, un dispositivo aparece con un alias. Añada `identity=aliases` para recibir siempre alias de dispositivos.

## Usar la descripción en sus herramientas

Descargue el [archivo OpenAPI](pathname:///openapi.yaml) y ábralo en Postman, Swagger UI o un generador de clientes. Las demás rutas de la consola no figuran en él y pueden cambiar sin previo aviso.
