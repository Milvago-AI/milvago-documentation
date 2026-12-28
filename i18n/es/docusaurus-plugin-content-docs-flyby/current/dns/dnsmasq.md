---
sidebar_position: 5
title: dnsmasq
description: Reenviar los dominios de IA a la sonda con dnsmasq
---

# dnsmasq

## Instalar

1. Descargue `flyby-dnsmasq.conf` desde la página **Configuración DNS** y cópielo en `/etc/dnsmasq.d/`.
2. Compruebe que `dnsmasq.conf` lee esta carpeta, con una línea `conf-dir`.
3. Compruebe la configuración y reinicie el servicio. No basta con recargarlo.

   ```bash
   sudo dnsmasq --test
   sudo systemctl restart dnsmasq
   ```

El archivo contiene dos líneas por cada dominio de IA:

```
server=/claude.ai/192.0.2.10
server=/claude.ai/192.0.2.53
```

## Comprobar

```bash
dig @localhost flyby-test.milvago.ai
```

dnsmasq elige entre las dos direcciones según el tiempo de respuesta. Si la vista general no muestra la prueba, espere a que la respuesta salga de la caché y vuelva a intentarlo.

## Si la sonda se detiene {/* #if-the-probe-stops */}

dnsmasq puede seguir enviando los dominios de IA a la sonda durante unos 20 segundos antes de usar el resolvedor habitual. Durante ese tiempo, puede que los servicios de IA no se abran.

La opción `all-servers` lo evita consultando a todos los servidores a la vez. Se aplica a todos los dominios de este servidor, por lo que el archivo no la establece.

## Retirar {/* #remove */}

Elimine el archivo de `/etc/dnsmasq.d/` y reinicie el servicio.
