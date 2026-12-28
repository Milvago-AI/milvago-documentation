---
sidebar_position: 7
title: OPNsense
description: Exporte fluxos de rede do OPNsense para o Milvago Flyby
---

# OPNsense

:::caution

Este guia segue a [documentação do fabricante](https://docs.opnsense.org) e ainda não foi validado em um equipamento físico. Comandos e menus podem variar conforme a versão.

:::

## Pré-requisitos

- Acesso de administrador à interface web do OPNsense.
- A sonda (`192.0.2.10`) é alcançável a partir do OPNsense.
- O endereço de origem do exportador `192.0.2.1` (o endereço do OPNsense de onde a exportação sai) está declarado na sonda, no assistente ou na página **Rede**.
- Use NetFlow v9 (UDP 2055) ou IPFIX (UDP 4739), se sua versão oferecer; a v5 não é compatível com a sonda.

## Configuração

Reporting > NetFlow > aba Capture:

| Configuração | Valor |
|---|---|
| Listening interfaces | **LAN** (somente a interface interna) |
| WAN interfaces | a interface voltada para a Internet (usada pela captura para determinar a direção) |
| Version | `9` (ou IPFIX, se listado) |
| Destination | `192.0.2.10:2055` (ou `192.0.2.10:4739` para IPFIX) |
| Egress only | desmarcado |
| Capture local | desmarcado, a menos que você precise do tráfego do próprio firewall |

Observações:

- Adicione o destino como `address:port`. Vários destinos podem ser listados, separados por vírgulas; não mantenha um coletor sem uso.
- Clique em Apply e verifique se o serviço de captura está em execução.
- Os tempos de fluxo ativo/inativo e o intervalo dos modelos podem não ser configuráveis na interface web. Se não forem, aceite os padrões e depois verifique na sonda se os modelos chegam regularmente (**Entradas das últimas 24 horas**, na visão geral); se o intervalo passar de 10 minutos ou os fluxos forem informados com atraso, consulte a documentação do fabricante para a sua versão.
- A interface não oferece amostragem; deixe assim.
- A aba Reporting > NetFlow > Cache (agregação local de dados) não é necessária para a sonda; ela pode ficar desativada.

## Como garantir que a exportação é pré-NAT

- A captura segue as interfaces em "Listening interfaces". Selecione somente **LAN**. Os pacotes observados na LAN ainda trazem o endereço da estação, pois o NAT de origem é aplicado na interface voltada para a Internet.
- **Não** selecione a interface WAN como interface de escuta: os fluxos nela mostram o endereço traduzido, e a sonda geraria o alerta de exportação após a tradução de endereços.
- Ressalva conhecida: se houver várias interfaces ou VLANs do lado da LAN, selecione cada uma delas (não a porta pai).

## Nomes de aplicação e de host

Este exportador não tem campo de aplicação nem de host: o volume é atribuído somente a endereços exclusivos de um serviço, e a evidência por DNS cobre o restante.

## Verificação

- Reporting > NetFlow > Capture: o serviço aparece em execução.
- Interfaces > Diagnostics > Packet Capture: interface em direção à sonda, host `192.0.2.10`, porta 2055 (ou 4739); devem aparecer pacotes de `192.0.2.1`.
- **Entradas das últimas 24 horas**, na visão geral da sonda: pacotes, fluxos e modelos de `192.0.2.1` em poucos minutos; nenhum alerta de exportação após a tradução de endereços.
