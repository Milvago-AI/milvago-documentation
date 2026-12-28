---
sidebar_position: 3
title: Instalar la sonda
description: Requisitos, verificación de la imagen y arranque del contenedor
---

# Instalar la sonda

## Requisitos

- Un host Linux, amd64 o arm64, con Docker o un motor compatible.
- 2 vCPU, 4 GB de RAM y 20 GB de disco.
- Un disco local para el volumen de datos. No use NFS, SMB ni otro sistema de archivos en red.
- La referencia de la imagen, su digest y la clave pública de firma, que proporciona Milvago.

### Puertos

| Puerto | Protocolo | Uso | Permitir desde |
| --- | --- | --- | --- |
| 53 | UDP y TCP | Reenviador DNS | Sus servidores DNS declarados |
| 2055 | UDP | NetFlow v9 | Sus exportadores declarados |
| 4739 | UDP | IPFIX | Sus exportadores declarados |
| 8443 | TCP | Interfaz web (HTTPS) | Solo las redes de administración |

La sonda debe alcanzar los resolvedores DNS que usted declare. No necesita ningún otro acceso saliente.

Coloque la sonda en un segmento de administración. Las exportaciones de DNS y de flujos por UDP no se autentican: filtre las direcciones de origen falsificadas entre los puestos de trabajo, los exportadores y la sonda. No exponga nunca la interfaz a Internet.

## Preparar el host {/* #prepare-the-host */}

Si tiene previsto exportar flujos, permita un búfer de recepción UDP más grande. El valor predeterminado de Linux puede perder datos con tasas altas.

```bash
echo 'net.core.rmem_max=33554432' | sudo tee /etc/sysctl.d/90-flyby.conf
sudo sysctl --system
```

Configure la rotación de registros y un límite de tamaño de los registros en su motor de contenedores.

## Verificar la imagen {/* #verify-the-image */}

Obtenga de Milvago la clave pública y su huella por un canal distinto del registro de imágenes. Compare la huella y después ejecute:

```bash
cosign verify --key flyby-cosign.pub --private-infrastructure <image>@sha256:<digest>
```

`--private-infrastructure` es necesario porque la firma no se registra en el log público de Sigstore. No arranque la imagen si la verificación falla.

## Arrancar el contenedor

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

Mantenga estas opciones: la [referencia](reference.md#container-options) explica cada una. La sonda se niega a ejecutarse como root y no puede arrancar sin `NET_BIND_SERVICE`. Use una sonda por volumen de datos.

La sonda está lista en unos segundos. El registro muestra entonces dos valores que necesitará a continuación:

```json
{"level":"INFO","msg":"interface certificate","sha256":"<fingerprint>"}
{"level":"INFO","msg":"setup token for the first-start assistant","token":"<token>"}
```

El token funciona una sola vez. Hasta que lo use, limite quién puede leer el registro del contenedor.

## Abrir la interfaz

1. Abra `https://<probe-address>:8443` desde una red de administración.
2. El navegador advierte sobre el certificado autofirmado. Compare su huella SHA-256 con la del registro antes de aceptarlo.
3. Continúe con el [asistente de primer arranque](first-start.md).

Si el contenedor no arranca, consulte [Solución de problemas](troubleshooting.md#the-container-does-not-start).
