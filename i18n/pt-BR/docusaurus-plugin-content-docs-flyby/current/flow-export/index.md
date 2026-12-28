---
sidebar_position: 1
title: Exporte os fluxos de rede
description: Envie registros NetFlow v9 ou IPFIX para a sonda
---

# Exporte os fluxos de rede

A exportação de fluxos permite que a sonda meça o tráfego para serviços de IA. Ela é opcional: sem ela, o diagnóstico se baseia somente no DNS.

## Guias

| Plataforma | Nomes de aplicação ou de host |
| --- | --- |
| [FortiGate (FortiOS)](fortigate.md) | Sim, com o application control |
| [Cisco IOS XE](cisco-ios-xe.md) | Sim, por IPFIX |
| [Palo Alto Networks (PAN-OS)](palo-alto.md) | Sim, com o App-ID |
| [MikroTik (RouterOS)](mikrotik.md) | Não |
| [pfSense](pfsense.md) | Não |
| [OPNsense](opnsense.md) | Não |
| [Outro equipamento](other.md) | Conforme o equipamento |

:::caution

Estes guias seguem a documentação de cada fabricante e ainda não foram validados em equipamentos físicos. Menus e comandos podem variar conforme a versão. Teste primeiro em um equipamento piloto.

:::

Nos exemplos, a sonda é `192.0.2.10` e o exportador é `192.0.2.1`. Substitua-os pelos seus endereços.

## Requisitos {/* #requirements */}

- **Formato:** NetFlow v9 em UDP 2055, ou IPFIX em UDP 4739. NetFlow v5 e sFlow não são compatíveis.
- **Local:** exporte no lado da LAN, antes da tradução de endereços (NAT). Depois do NAT, a sonda não consegue contar as máquinas.
- **Endereço de origem:** deve corresponder a um exportador declarado no assistente ou na página **Rede**.
- **Temporizadores:** 60 segundos para fluxos ativos e 15 segundos para fluxos inativos. Envie os modelos pelo menos a cada 10 minutos.
- **Amostragem:** nenhuma (1:1). Com amostragem, os volumes são extrapolados e conexões curtas podem ser perdidas. O relatório informa isso.
- **Campos:** endereços e portas de origem e de destino, protocolo, bytes, pacotes, horários de início e de fim, e flags TCP, se disponíveis.

A sonda guarda somente os totais dos fluxos para serviços de IA. Ela descarta todo o resto na memória.

## Nomes de aplicação e de host {/* #application-and-host-names */}

A maioria dos serviços de IA roda em infraestrutura compartilhada, então um endereço sozinho não os identifica. Se seu firewall adicionar o nome da aplicação ou do host à exportação, a sonda pode atribuir volume, conexões e máquinas ao serviço.

A sonda compara cada nome com o catálogo dela na memória. Ela descarta todo nome que não corresponde a nenhum serviço.

## Verifique se funciona {/* #check-that-it-works */}

Na visão geral, observe **Entradas das últimas 24 horas**. Pacotes, fluxos e modelos devem aparecer para cada exportador em poucos minutos.

| O que você vê | O que verificar |
| --- | --- |
| Nada | O endereço declarado do exportador, o endereço da sonda, a porta UDP e qualquer firewall no caminho |
| Pacotes, mas nenhum modelo | O intervalo dos modelos; espere um intervalo completo |
| Um alerta sobre exportação após a tradução de endereços | Mova a exportação para a interface LAN, antes do NAT |
| Menos máquinas do que o esperado | Amostragem, ou uma interface que não é exportada |
