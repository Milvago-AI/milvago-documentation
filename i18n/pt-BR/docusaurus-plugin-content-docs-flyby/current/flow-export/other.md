---
sidebar_position: 8
title: Outro equipamento
description: Exportar os fluxos de rede de um equipamento sem guia próprio
---

# Outro equipamento

Seu firewall, roteador ou switch não tem guia aqui? Ele pode funcionar com o Flyby se exportar **NetFlow v9** ou **IPFIX**. Procure "NetFlow", "IPFIX" ou "flow export" na documentação do fabricante.

:::caution

A Milvago não validou estas configurações em todos os equipamentos. Teste primeiro em um equipamento piloto.

:::

## Configurações a aplicar

| Configuração | Valor |
| --- | --- |
| Endereço do coletor | O endereço da sonda, por exemplo `192.0.2.10` |
| Formato e porta | NetFlow v9 na UDP `2055`, ou IPFIX na UDP `4739` |
| Endereço de origem | O endereço declarado na página **Rede**, por exemplo `192.0.2.1` |
| Interface | O lado LAN, antes do NAT |
| Temporizador de fluxos ativos | 60 segundos |
| Temporizador de fluxos inativos | 15 segundos |
| Intervalo de envio dos modelos | 10 minutos no máximo |
| Amostragem | Nenhuma (1:1) |

Exporte os dois sentidos do tráfego, e o IPv6 se a sua rede o utiliza. Se o equipamento permitir escolher os campos, inclua os listados nos [requisitos](index.md#requirements).

## Nomes de aplicação e de host

Se o seu equipamento puder adicioná-los à exportação, ative um destes campos:

| Campo | Número |
| --- | --- |
| Nome da aplicação (`applicationName`) | 96 |
| Identificador da aplicação (`applicationId`), com a tabela que fornece os nomes | 95 |
| Host HTTP (`httpRequestHost`) | 460 |

Sem eles, o volume é atribuído somente aos endereços usados por um único serviço. O DNS cobre o restante.

## Se o equipamento não puder exportar

- **Somente NetFlow v5 ou sFlow:** a sonda não lê esses formatos. Verifique se uma atualização adiciona NetFlow v9 ou IPFIX.
- **Outro equipamento no caminho:** exporte a partir de um roteador ou switch interno que veja o tráfego antes do NAT.
- **Nenhuma exportação possível:** use [somente o DNS](../dns.md). O diagnóstico lista os serviços resolvidos, sem volume nem número de máquinas.

## Verificar o funcionamento

1. Declare o exportador na página **Rede** ou no assistente.
2. Ative a exportação e abra alguns sites a partir de uma estação de trabalho.
3. Na visão geral, consulte as **Entradas das últimas 24 horas**. Pacotes, fluxos e modelos devem aparecer em poucos minutos.

Se nada aparecer, consulte a [tabela de verificações](index.md#check-that-it-works).
