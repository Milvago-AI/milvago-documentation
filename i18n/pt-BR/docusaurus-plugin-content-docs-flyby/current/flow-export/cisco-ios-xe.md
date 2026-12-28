---
sidebar_position: 3
title: Cisco IOS XE
description: Exporte fluxos de rede do Cisco IOS XE para o Milvago Flyby
---

# Cisco IOS XE

:::caution

Este guia segue a [documentação do fabricante](https://www.cisco.com/c/en/us/support/index.html) e ainda não foi validado em um equipamento físico. Comandos e menus podem variar conforme a versão.

:::

## Pré-requisitos

- Acesso EXEC privilegiado; uma plataforma e uma licença compatíveis com Flexible NetFlow.
- A interface de origem do exportador tem o endereço `192.0.2.1`, e esse endereço está declarado na sonda, no assistente ou na página **Rede**.
- A sonda (`192.0.2.10`) é alcançável a partir do roteador (VRF, se aplicável).
- Use `netflow-v9` em UDP 2055, ou `ipfix` em UDP 4739.

## Configuração

### 1. Flow record

```
flow record FLY-RECORD-V4
 match ipv4 source address
 match ipv4 destination address
 match ipv4 protocol
 match transport source-port
 match transport destination-port
 collect transport tcp flags
 collect counter bytes long
 collect counter packets long
 collect timestamp absolute first
 collect timestamp absolute last
```

- Em versões mais antigas, as linhas de horário são `collect timestamp sys-uptime first` / `last`.
- Para IPv6, crie um segundo record com `match ipv6 source address`, `match ipv6 destination address`, `match ipv6 protocol` e as mesmas linhas de transport/collect.

### 2. Flow exporter

```
flow exporter FLY-EXPORTER
 destination 192.0.2.10
 source GigabitEthernet0/2
 transport udp 2055
 export-protocol netflow-v9
 template data timeout 600
```

- `source` deve ser a interface cujo endereço é `192.0.2.1` (um loopback serve).
- Para IPFIX: `transport udp 4739` e `export-protocol ipfix`.
- Com um VRF, adicione `vrf <name>` no exporter se a sonda estiver nesse VRF.

### 3. Flow monitor

```
flow monitor FLY-MONITOR-V4
 record FLY-RECORD-V4
 exporter FLY-EXPORTER
 cache timeout active 60
 cache timeout inactive 15
```

Repita para IPv6 com `FLY-RECORD-V6`, se necessário.

### 4. Aplique na interface LAN

```
interface GigabitEthernet0/1
 ip flow monitor FLY-MONITOR-V4 input
```

Se você criou o monitor IPv6, adicione também `ipv6 flow monitor FLY-MONITOR-V6 input` à interface.

O Flexible NetFlow não usa amostragem a menos que você configure um sampler; não adicione um.

## Como garantir que a exportação é pré-NAT

- Aplique o monitor em `input` na interface **inside** (LAN). Os recursos de entrada são executados antes da tradução NAT outside, então o endereço da própria estação é registrado.
- **Não** o aplique em `output` na interface outside, nem em `input` na interface outside para o lado da Internet: esses registros trazem endereços traduzidos.
- Ressalva conhecida: a ordem entre NetFlow e NAT no processamento pode variar em algumas plataformas e versões (por exemplo, no tráfego de inside para outside em certos modelos ASR/ISR). Se a sonda gerar o alerta de exportação após a tradução de endereços, compare os endereços de origem exportados com uma captura e mova o monitor.

## Nomes de aplicação e de host

Use Flexible NetFlow sobre IPFIX. No flow record, adicione `collect application name` e, opcionalmente, `collect application http host`. No exporter, adicione `option application-table` para que a sonda converta os IDs de aplicação em nomes.

## Verificação

```
show flow monitor FLY-MONITOR-V4 cache
show flow exporter FLY-EXPORTER statistics
show flow interface GigabitEthernet0/1
```

- O cache mostra endereços de origem que são endereços de estações (privados), e não o endereço do pool NAT.
- As estatísticas do exporter mostram os pacotes enviados aumentando e nenhuma falha de envio.

Na sonda: **Entradas das últimas 24 horas**, na visão geral, mostra pacotes, fluxos e modelos de `192.0.2.1` em poucos minutos.
