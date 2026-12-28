---
sidebar_position: 3
title: Instale a sonda
description: Requisitos, verificação da imagem e início do contêiner
---

# Instale a sonda

## Requisitos

- Um host Linux, amd64 ou arm64, com Docker ou um mecanismo compatível.
- 2 vCPU, 4 GB de RAM e 20 GB de disco.
- Um disco local para o volume de dados. Não use NFS, SMB nem outro sistema de arquivos de rede.
- A referência da imagem, o digest dela e a chave pública de assinatura, fornecidos pela Milvago.

### Portas

| Porta | Protocolo | Uso | Permitir a partir de |
| --- | --- | --- | --- |
| 53 | UDP e TCP | Retransmissor DNS | Seus servidores DNS declarados |
| 2055 | UDP | NetFlow v9 | Seus exportadores declarados |
| 4739 | UDP | IPFIX | Seus exportadores declarados |
| 8443 | TCP | Interface web (HTTPS) | Somente redes de administração |

A sonda precisa alcançar os resolvedores DNS que você declara. Ela não precisa de outro acesso de saída.

Coloque a sonda em um segmento de administração. As consultas DNS e as exportações de fluxo por UDP não são autenticadas: filtre endereços de origem falsificados entre as estações, os exportadores e a sonda. Nunca exponha a interface à Internet.

## Prepare o host {/* #prepare-the-host */}

Se você pretende exportar fluxos, permita um buffer de recepção UDP maior. O padrão do Linux pode perder dados em taxas altas.

```bash
echo 'net.core.rmem_max=33554432' | sudo tee /etc/sysctl.d/90-flyby.conf
sudo sysctl --system
```

Configure a rotação de logs e um limite de tamanho de log no seu mecanismo de contêineres.

## Verifique a imagem {/* #verify-the-image */}

Obtenha da Milvago a chave pública e a impressão digital dela por um canal diferente do registro de imagens. Compare a impressão digital e depois execute:

```bash
cosign verify --key flyby-cosign.pub --private-infrastructure <image>@sha256:<digest>
```

`--private-infrastructure` é necessário porque a assinatura não é registrada no log público do Sigstore. Não inicie a imagem se a verificação falhar.

## Inicie o contêiner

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

Mantenha essas opções: a [referência](reference.md#container-options) explica cada uma. A sonda se recusa a executar como root e não consegue iniciar sem `NET_BIND_SERVICE`. Use uma sonda por volume de dados.

A sonda fica pronta em alguns segundos. O log mostra então dois valores de que você precisa em seguida:

```json
{"level":"INFO","msg":"interface certificate","sha256":"<fingerprint>"}
{"level":"INFO","msg":"setup token for the first-start assistant","token":"<token>"}
```

O token funciona uma única vez. Enquanto não usá-lo, limite quem pode ler o log do contêiner.

## Abra a interface

1. Abra `https://<probe-address>:8443` a partir de uma rede de administração.
2. O navegador avisa sobre o certificado autoassinado. Compare a impressão digital SHA-256 dele com a do log antes de aceitá-lo.
3. Continue com o [assistente de primeiro uso](first-start.md).

Se o contêiner não iniciar, consulte [Solução de problemas](troubleshooting.md#the-container-does-not-start).
