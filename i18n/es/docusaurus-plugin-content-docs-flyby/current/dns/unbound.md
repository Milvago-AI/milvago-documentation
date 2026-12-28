---
sidebar_position: 4
title: Unbound
description: Reenviar los dominios de IA a la sonda con Unbound
---

# Unbound

## Instalar

1. Descargue `flyby-unbound.conf` desde la página **Configuración DNS** y cópielo en el servidor, por ejemplo en `/etc/unbound/`.
2. Inclúyalo al final de `unbound.conf`:

   ```
   include: "/etc/unbound/flyby-unbound.conf"
   ```

3. Compruebe la configuración y reinicie el servicio:

   ```bash
   sudo unbound-checkconf
   sudo systemctl restart unbound
   ```

El archivo contiene una zona de reenvío por cada dominio de IA:

```
forward-zone:
	name: "claude.ai"
	forward-addr: 192.0.2.10
	forward-addr: 192.0.2.53
```

## Comprobar

```bash
dig @localhost flyby-test.milvago.ai
```

Unbound elige entre las dos direcciones según el tiempo de respuesta. Si la vista general no muestra la prueba, espere a que la respuesta salga de la caché y vuelva a intentarlo.

## Retirar {/* #remove */}

Elimine la línea `include`, ejecute `unbound-checkconf` y reinicie el servicio. Luego puede eliminar el archivo.
