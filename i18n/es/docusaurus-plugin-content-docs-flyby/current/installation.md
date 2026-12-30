---
sidebar_position: 3
title: Instalar la sonda
description: Requisitos, descarga y verificación de la imagen, arranque del contenedor
---

# Instalar la sonda

## Requisitos

- Un host Linux, amd64 o arm64, con Docker o un motor compatible.
- 2 vCPU, 4 GB de RAM y 20 GB de disco.
- Un disco local para el volumen de datos. No use NFS, SMB ni otro sistema de archivos en red.
- Una cuenta de GitHub a la que Milvago haya dado acceso a la imagen, y un [token de acceso personal clásico](https://docs.github.com/es/packages/working-with-a-github-packages-registry/working-with-the-container-registry#authenticating-with-a-personal-access-token-classic) limitado a `read:packages`.
- Acceso HTTPS desde el host a `ghcr.io` y `pkg-containers.githubusercontent.com`, para descargar la imagen.
- [cosign](https://docs.sigstore.dev/cosign/system_config/installation/), para verificar la imagen.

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

## Descargar la imagen {/* #download-the-image */}

La imagen es privada. Solicite el acceso a Milvago: se concede a una cuenta de GitHub. La versión actual es `1.0.0`, para amd64 y arm64.

Al descargar la imagen, usted acepta la [licencia](license.md). Permite el uso gratuito en su organización y para sus clientes.

Inicie sesión en el registro. Introduzca el token cuando Docker pida la contraseña:

```bash
docker login ghcr.io -u <usuario-github>
```

Después, descargue la imagen:

```bash
docker pull ghcr.io/milvago-ai/milvago-flyby:1.0.0
```

Mantenga el número de versión en todos los comandos. No existe la etiqueta `latest`: usted elige cuándo cambiar de versión.

## Verificar la imagen {/* #verify-the-image */}

Descargue de este sitio la clave pública de firma de Milvago y después compruebe la firma:

```bash
curl -fsSLO https://docs.milvago.ai/flyby-cosign.pub
cosign verify --key flyby-cosign.pub --private-infrastructure \
  ghcr.io/milvago-ai/milvago-flyby:1.0.0
```

El resultado debe mostrar este digest, que identifica la versión `1.0.0`:

```text
sha256:8894ac82d4168394b81c86d38f15d69eb6c3cf20aefd46e374de98fdb93787ab
```

El SHA-256 del archivo de la clave es `9f8d3b934e9362320c8a5bdfd13037927352fd16ced43fc6abe00057da923894`.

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
  ghcr.io/milvago-ai/milvago-flyby:1.0.0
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
