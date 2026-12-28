---
sidebar_position: 3
title: BIND
description: Reenviar los dominios de IA a la sonda con BIND
---

# BIND

## Instalar

1. Descargue `flyby-bind.conf` desde la página **Configuración DNS** y cópielo en el servidor, por ejemplo en `/etc/bind/`.
2. Inclúyalo al final de `named.conf`, o del archivo de configuración local de su distribución:

   ```
   include "/etc/bind/flyby-bind.conf";
   ```

   Si usa vistas, inclúyalo en la vista que atiende a los puestos de trabajo.

3. Compruebe la configuración y recárguela:

   ```bash
   sudo named-checkconf
   sudo rndc reconfig
   ```

El archivo contiene una zona de reenvío por cada dominio de IA:

```
zone "claude.ai" {
	type forward;
	forward only;
	forwarders { 192.0.2.10; 192.0.2.53; };
};
```

## Comprobar

```bash
dig @localhost flyby-test.milvago.ai
```

BIND elige entre las dos direcciones según el tiempo de respuesta. Si la vista general no muestra la prueba, espere a que la respuesta salga de la caché y vuelva a intentarlo.

## Retirar {/* #remove */}

Elimine la línea `include`, ejecute `named-checkconf` y después `rndc reconfig`. Luego puede eliminar el archivo.
