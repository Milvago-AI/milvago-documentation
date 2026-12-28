---
sidebar_position: 2
title: Inicio rápido
description: De un host vacío al primer servicio detectado
---

# Inicio rápido

Esta página le lleva de un host Linux vacío al primer servicio de IA detectado. Usa solo DNS. Puede añadir los flujos de red más adelante.

Necesita un host Linux con Docker, la referencia de la imagen que proporciona Milvago y acceso de administrador a un servidor DNS.

En los ejemplos, la sonda es `192.0.2.10`, su servidor DNS es `192.0.2.21` y su resolvedor habitual es `192.0.2.53`.

## 1. Arrancar la sonda

[Verifique la imagen](installation.md#verify-the-image) y después arránquela:

```bash
docker volume create flyby-data
docker run -d --name flyby --restart unless-stopped \
  --read-only --cap-drop ALL --cap-add NET_BIND_SERVICE \
  --security-opt no-new-privileges --memory 4g \
  -v flyby-data:/data \
  -p 53:53/udp -p 53:53/tcp \
  -p 2055:2055/udp -p 4739:4739/udp -p 8443:8443/tcp \
  <image>@sha256:<digest>
docker logs flyby
```

La sonda está lista en unos segundos. El registro muestra entonces la huella del certificado y el token de instalación.

## 2. Completar el asistente

Abra `https://192.0.2.10:8443`, compruebe la huella del certificado y siga los [seis pasos](first-start.md).

![Primer paso del asistente, con el token de instalación y la cuenta de administrador](/img/flyby/es/setup-administrator.png)

En el paso **Red**, introduzca `192.0.2.21` como servidor DNS y `192.0.2.53` como resolvedor ascendente.

## 3. Configurar su servidor DNS

Abra **Configuración DNS**, introduzca la dirección de la sonda y su resolvedor habitual, y descargue el archivo para su servidor. Aplíquelo con la guía de [Windows Server](dns/windows-server.md), [BIND](dns/bind.md), [Unbound](dns/unbound.md) o [dnsmasq](dns/dnsmasq.md).

![Página Configuración DNS, con la dirección de la sonda, el resolvedor habitual y el archivo que se va a descargar](/img/flyby/es/dns.png)

## 4. Comprobar la ruta

Desde un puesto de trabajo que use este servidor DNS:

```bash
nslookup flyby-test.milvago.ai
```

En la vista general, **Comprobación de la configuración** muestra la hora de la prueba.

## 5. Ver los primeros servicios

Abra un servicio de IA desde el mismo puesto de trabajo y recargue la vista general. El servicio aparece como **Indicio aislado** y después como **Confirmado por resolución DNS** cuando se ha consultado las veces suficientes.

![Vista general de una sonda recién arrancada, con los servicios detectados](/img/flyby/es/overview.png)

## Siguientes pasos

- [Exporte los flujos de red](flow-export/index.md) para medir el volumen y contar los equipos.
- [Lea la vista general](overview.md) para interpretar las cifras.
- [Genere el informe](report.md).
