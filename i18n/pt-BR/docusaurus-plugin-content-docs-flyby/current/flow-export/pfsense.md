---
sidebar_position: 6
title: pfSense
description: Exporte fluxos de rede do pfSense para o Milvago Flyby
---

# pfSense

:::caution

Este guia segue a [documentação do fabricante](https://docs.netgate.com/pfsense) e ainda não foi validado em um equipamento físico. Comandos e menus podem variar conforme a versão.

:::

## Pré-requisitos

- Acesso de administrador à interface web do pfSense.
- Acesso à Internet no firewall para instalar o pacote (ou uma fonte de pacotes offline).
- A sonda (`192.0.2.10`) é alcançável a partir do pfSense.
- O endereço de origem do exportador `192.0.2.1` (o endereço do pfSense de onde a exportação sai) está declarado na sonda, no assistente ou na página **Rede**. A origem segue a tabela de roteamento; use a interface que tem esse endereço, ou uma rota floating/outbound, se necessário.
- O pfSense não tem um exportador NetFlow nativo; usa-se o pacote `softflowd`.

## Configuração

### 1. Instale

System > Package Manager > Available Packages > procure `softflowd` > Install.

### 2. Configure

Services > softflowd:

| Configuração | Valor |
|---|---|
| Enable | marcado |
| Interface(s) | **LAN** (somente a interface interna) |
| Host | `192.0.2.10` |
| Port | `2055` (NetFlow v9) ou `4739` (IPFIX) |
| Netflow version | `9` (ou `10` para IPFIX, se oferecido) |
| Sampling | nenhuma / 1:1 (deixe vazio) |
| Flow tracking level | full (precisa de IP, portas e protocolo de origem/destino) |
| Max flows | grande o suficiente para o número de conexões (por exemplo, 8192 ou mais) |

Salve e depois aplique. Tempos limite:

- Se o formulário mostrar as configurações de expiração, defina o tempo de vida máximo do fluxo (fluxo ativo) como 60 s e a expiração por inatividade como 15 s.
- Se não mostrar, adicione as opções equivalentes do softflowd no campo de opções extras do pacote, se houver (`-t maxlife=60 -t general=15 -t tcp=15`), ou aceite os padrões do pacote e saiba que fluxos longos serão informados com atraso. Os padrões do pacote podem exceder os temporizadores recomendados.
- O softflowd reenvia os modelos v9/IPFIX com frequência (a cada poucos pacotes), então a regra de 10 minutos para os modelos é atendida.

### 3. Regra de firewall

Se a sonda estiver atrás de outra interface, verifique se o UDP de saída do pfSense para `192.0.2.10` na porta escolhida é permitido (por padrão, não são necessárias regras para o tráfego originado no próprio firewall).

## Como garantir que a exportação é pré-NAT

- O softflowd captura pacotes na interface à qual está vinculado. Vincule-o à **LAN**: os pacotes nela trazem o endereço da própria estação, porque o NAT de saída acontece na interface WAN.
- **Não** o vincule à WAN, nem às duas: os fluxos da WAN mostram o endereço traduzido, e a sonda geraria o alerta de exportação após a tradução de endereços.
- Ressalva conhecida: se a LAN for uma bridge ou a interface pai de VLANs, selecione a interface que realmente tem os endereços IP das estações (a bridge ou a interface VLAN), não as portas membros.

## Nomes de aplicação e de host

Este exportador não tem campo de aplicação nem de host: o volume é atribuído somente a endereços exclusivos de um serviço, e a evidência por DNS cobre o restante.

## Verificação

- Status > Services: o `softflowd` está em execução.
- Diagnostics > Packet Capture: interface LAN (ou a interface de saída em direção à sonda), protocolo UDP, porta 2055 (ou 4739); confirme pacotes de `192.0.2.1` para `192.0.2.10`.
- Shell (opcional): `softflowctl dump-flows` (se houver) lista os fluxos ativos com endereços de origem privados.

Na sonda: **Entradas das últimas 24 horas**, na visão geral, mostra pacotes, fluxos e modelos de `192.0.2.1` em poucos minutos.
