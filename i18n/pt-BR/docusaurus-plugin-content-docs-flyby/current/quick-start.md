---
sidebar_position: 2
title: Início rápido
description: De um host vazio ao primeiro serviço detectado
---

# Início rápido

Esta página leva você de um host Linux vazio ao primeiro serviço de IA detectado. Ela usa somente o DNS. Você pode adicionar os fluxos de rede depois.

Você precisa de um host Linux com Docker, da referência da imagem fornecida pela Milvago e de acesso de administrador a um servidor DNS.

Nos exemplos, a sonda é `192.0.2.10`, seu servidor DNS é `192.0.2.21` e seu resolvedor habitual é `192.0.2.53`.

## 1. Inicie a sonda

[Verifique a imagem](installation.md#verify-the-image) e inicie-a:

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

A sonda fica pronta em alguns segundos. O log mostra então a impressão digital do certificado e o token de instalação.

## 2. Conclua o assistente

Abra `https://192.0.2.10:8443`, verifique a impressão digital do certificado e siga as [seis etapas](first-start.md).

![Primeira etapa do assistente, com o token de instalação e a conta de administrador](/img/flyby/pt-BR/setup-administrator.png)

Na etapa **Rede**, informe `192.0.2.21` como servidor DNS e `192.0.2.53` como resolvedor upstream.

## 3. Configure seu servidor DNS

Abra **Configuração DNS**, informe o endereço da sonda e seu resolvedor habitual e baixe o arquivo do seu servidor. Aplique-o com o guia de [Windows Server](dns/windows-server.md), [BIND](dns/bind.md), [Unbound](dns/unbound.md) ou [dnsmasq](dns/dnsmasq.md).

![Página Configuração DNS, com o endereço da sonda, o resolvedor habitual e o arquivo a baixar](/img/flyby/pt-BR/dns.png)

## 4. Verifique o caminho

Em uma estação de trabalho que usa esse servidor DNS:

```bash
nslookup flyby-test.milvago.ai
```

Na visão geral, **Verificação da configuração** mostra o horário do teste.

## 5. Veja os primeiros serviços

Abra um serviço de IA na mesma estação de trabalho e recarregue a visão geral. O serviço aparece como **Indício isolado** e depois como **Confirmado por resolução DNS**, quando tiver sido consultado vezes suficientes.

![Visão geral de uma sonda recém-iniciada, com os serviços detectados](/img/flyby/pt-BR/overview.png)

## Próximos passos

- [Exporte os fluxos de rede](flow-export/index.md) para medir o volume e contar as máquinas.
- [Leia a visão geral](overview.md) para interpretar os números.
- [Gere o relatório](report.md).
