---
sidebar_position: 5
title: MikroTik (RouterOS)
description: Exporte fluxos de rede do MikroTik (RouterOS) para o Milvago Flyby
---

# MikroTik (RouterOS)

:::caution

Este guia segue a [documentação do fabricante](https://help.mikrotik.com) e ainda não foi validado em um equipamento físico. Comandos e menus podem variar conforme a versão.

:::

## Pré-requisitos

- Acesso de administrador ao roteador (WinBox, WebFig ou CLI).
- O Traffic Flow é compatível com NetFlow v9 e IPFIX (RouterOS v7); não use a versão 5 (não compatível com a sonda).
- A sonda (`192.0.2.10`) é alcançável a partir do roteador.
- O endereço de origem do exportador `192.0.2.1` está atribuído ao roteador e declarado na sonda, no assistente ou na página **Rede**.
- A LAN é uma interface bridge, aqui `bridge-lan`.

## Configuração

### 1. Ative o Traffic Flow somente na interface LAN

```
/ip traffic-flow
set enabled=yes interfaces=bridge-lan \
    active-flow-timeout=1m inactive-flow-timeout=15s \
    cache-entries=128k
```

Não deixe `interfaces=all` (veja abaixo). Não ative `packet-sampling`.

WinBox: IP > Traffic Flow > Settings.

### 2. Target (a sonda)

NetFlow v9, UDP 2055:

```
/ip traffic-flow target
add dst-address=192.0.2.10 port=2055 version=9 \
    src-address=192.0.2.1 \
    v9-template-refresh=20 v9-template-timeout=10m
```

Ou IPFIX, UDP 4739:

```
/ip traffic-flow target
add dst-address=192.0.2.10 port=4739 version=ipfix \
    src-address=192.0.2.1
```

- `v9-template-timeout=10m` (600 s) atende ao requisito de reenvio dos modelos. O target IPFIX tem uma opção de modelo equivalente em algumas versões; verifique com `?` na sua.
- `src-address` deve corresponder ao exportador declarado.
- Use um `cache-entries` grande o suficiente para o seu número de conexões; se o cache encher, fluxos são perdidos.

## Como garantir que a exportação é pré-NAT

- O Traffic Flow informa o tráfego das interfaces que você lista. Com `interfaces=bridge-lan`, os pacotes são observados no lado da LAN, onde o endereço da estação ainda está presente.
- **Não** use `interfaces=all` nem inclua a interface WAN: os fluxos vistos na interface WAN trazem o endereço traduzido (masquerade) e também duplicariam o tráfego.
- Se as portas da LAN forem portas de uma bridge, informe a própria bridge (`bridge-lan`), não as portas individuais.
- Ressalva conhecida: as conexões tratadas pelo FastTrack não são vistas pelo Traffic Flow depois dos primeiros pacotes, então os volumes podem ficar subestimados. Desative a regra de FastTrack (`/ip firewall filter`) enquanto a sonda coleta, se o roteador suportar a carga. O hardware offload da bridge também pode esconder tráfego do Traffic Flow; verifique no seu modelo.

## Nomes de aplicação e de host

Este exportador não tem campo de aplicação nem de host: o volume é atribuído somente a endereços exclusivos de um serviço, e a evidência por DNS cobre o restante.

## Verificação

```
/ip traffic-flow print
/ip traffic-flow target print
/tool sniffer quick ip-address=192.0.2.10 port=2055
```

- O sniffer deve mostrar pacotes UDP de `192.0.2.1` para `192.0.2.10:2055` (ou 4739).
- Examine alguns payloads capturados, ou `/ip firewall connection print`, para confirmar que os endereços das estações são os da LAN.

Na sonda: **Entradas das últimas 24 horas**, na visão geral, mostra pacotes, fluxos e modelos de `192.0.2.1` em poucos minutos.
