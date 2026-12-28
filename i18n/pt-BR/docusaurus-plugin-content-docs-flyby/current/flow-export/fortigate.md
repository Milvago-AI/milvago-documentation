---
sidebar_position: 2
title: FortiGate (FortiOS)
description: Exporte fluxos de rede do FortiGate (FortiOS) para o Milvago Flyby
---

# FortiGate (FortiOS)

:::caution

Este guia segue a [documentação do fabricante](https://docs.fortinet.com) e ainda não foi validado em um equipamento físico. Comandos e menus podem variar conforme a versão.

:::

## Pré-requisitos

- Acesso de administrador ao FortiGate (CLI ou interface web).
- O endereço da sonda (`192.0.2.10`) é alcançável a partir do FortiGate. Uma política ou rota pode ser necessária se ela estiver atrás de outra interface.
- O endereço de origem do exportador (`192.0.2.1`) está declarado na sonda, no assistente ou na página **Rede**.
- O FortiOS exporta NetFlow v9 em UDP 2055. Use isso, não IPFIX.

## Configuração

### 1. Configurações globais de NetFlow

```
config system netflow
    set collector-ip 192.0.2.10
    set collector-port 2055
    set source-ip 192.0.2.1
    set active-flow-timeout 1
    set inactive-flow-timeout 15
    set template-tx-timeout 10
end
```

- `active-flow-timeout` é em minutos (1 minuto = 60 s).
- `inactive-flow-timeout` é em segundos.
- `template-tx-timeout` é em minutos (10 = 600 s). O `template-tx-counter`, baseado em pacotes, também pode ser definido; o limite atingido primeiro dispara um reenvio.
- Conforme a versão, o coletor pode ser configurado em `config collectors` em vez de `collector-ip`/`collector-port`; a opção `source-ip` pode se chamar `interface-select-method` / `interface`. Verifique com `set ?` na sua versão.
- Em uma unidade multi-VDOM, essas configurações pertencem ao VDOM de gerenciamento/root; consulte a documentação da sua versão.

### 2. Ative o sampler na interface LAN

```
config system interface
    edit "port1"
        set netflow-sampler rx
    next
end
```

`port1` é a interface do lado da LAN. Valores: `disable`, `tx`, `rx`, `both`.

Interface web: Network > Interfaces > edite a interface; a opção NetFlow não aparece em todas as versões, então use a CLI em caso de dúvida.

Não ative uma taxa de amostragem diferente de 1:1. Não ative o sampler na interface WAN.

## Como garantir que a exportação é pré-NAT

- Use `set netflow-sampler rx` na interface LAN. `rx` registra o tráfego quando ele entra no FortiGate, antes do NAT de origem aplicado pela política de firewall, então os endereços das estações são preservados.
- Evite `tx` ou `both` na interface WAN: esses fluxos trazem o endereço traduzido.
- Com `both` na interface LAN, o tráfego de retorno também é exportado (ainda com endereços internos); isso é aceito, mas dobra o volume. `rx` sozinho basta em um primeiro momento.
- Ressalva conhecida: confirme na sua versão que as sessões tratadas por hardware offload (aceleração NP/SoC) continuam sendo exportadas na interface. Se os volumes parecerem baixos, teste com o offload desativado na política correspondente.

## Nomes de aplicação e de host

O NetFlow v9 já leva o ID da aplicação (IE 95) e envia a tabela de aplicações como options, então não há nada a adicionar nas configurações do coletor. A política de firewall precisa ter um perfil de Application Control para que as aplicações sejam identificadas.

## Verificação

No FortiGate:

```
diagnose test application sflowd 3
```

O comando pode variar conforme a versão. Verifique se os contadores do coletor aumentam.

Opcionalmente, capture para confirmar o tráfego:

```
diagnose sniffer packet any "host 192.0.2.10 and udp port 2055" 4 10
```

Na sonda: **Entradas das últimas 24 horas**, na visão geral, mostra pacotes, fluxos e modelos de `192.0.2.1` em poucos minutos. Nenhum alerta de exportação após a tradução de endereços deve aparecer.
