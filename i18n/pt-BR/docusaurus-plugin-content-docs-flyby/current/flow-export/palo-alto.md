---
sidebar_position: 4
title: Palo Alto Networks (PAN-OS)
description: Exporte fluxos de rede do Palo Alto Networks (PAN-OS) para o Milvago Flyby
---

# Palo Alto Networks (PAN-OS)

:::caution

Este guia segue a [documentação do fabricante](https://docs.paloaltonetworks.com) e ainda não foi validado em um equipamento físico. Comandos e menus podem variar conforme a versão.

:::

## Pré-requisitos

- Acesso de administrador ao firewall (interface web ou CLI) e uma forma de fazer commit.
- O PAN-OS exporta **somente NetFlow v9**; use UDP 2055. IPFIX não está disponível nesta plataforma.
- A sonda (`192.0.2.10`) é alcançável a partir do firewall.
- O endereço de onde o firewall exporta (aqui `192.0.2.1`) está declarado na sonda, no assistente ou na página **Rede**.
- Sem amostragem: exporte todos os fluxos (1:1). Se alguma amostragem for aplicada, os volumes são extrapolados e conexões curtas podem ser perdidas; o relatório informa isso.
- A interface LAN é uma interface de camada 3 (por exemplo, `ethernet1/2`). O NetFlow não está disponível em todos os tipos de interface (por exemplo, interfaces de camada 2 ou de túnel); consulte a documentação da sua versão.

## Configuração (interface web)

### 1. Perfil de servidor NetFlow

Device > Server Profiles > NetFlow > Add:

- Name: `FLY-NETFLOW`
- Template Refresh Rate: 10 minutos (e o contador de pacotes, se oferecido, no valor padrão)
- Active Timeout: 1 minuto (= 60 s)
- Export Enterprise Fields: deixe desativado, a menos que queira o App-ID (veja abaixo a seção sobre nomes de aplicação e de host)
- Servers > Add: name `probe`, NetFlow Server `192.0.2.10`, Port `2055`

O PAN-OS não tem uma configuração separada de tempo limite de inatividade; os fluxos também são exportados quando uma sessão termina.

### 2. Atribua o perfil à interface LAN

Network > Interfaces > Ethernet > `ethernet1/2` > Config (ou Advanced) > **NetFlow Profile** = `FLY-NETFLOW` > OK.

### 3. Endereço de origem do exportador

Por padrão, a exportação sai da interface selecionada pela rota até a sonda. Para forçar `192.0.2.1`, defina uma service route: Device > Setup > Services > Service Route Configuration > Customize > NetFlow > escolha a interface/endereço de origem. Depois faça o commit.

## Configuração (esboço CLI)

```
set shared server-profile netflow FLY-NETFLOW export-enterprise-fields no
set shared server-profile netflow FLY-NETFLOW template-refresh-rate minutes 10
set shared server-profile netflow FLY-NETFLOW active-timeout 1
set shared server-profile netflow FLY-NETFLOW server probe host 192.0.2.10 port 2055
set network interface ethernet ethernet1/2 layer3 netflow-profile FLY-NETFLOW
commit
```

A sintaxe varia conforme a versão; use o preenchimento com `?` para confirmar.

## Como garantir que a exportação é pré-NAT

- Atribua o perfil NetFlow somente à interface **interna (LAN)**, para que os fluxos sejam observados no lado da LAN, onde o endereço da estação ainda está presente.
- **Não** o atribua à interface voltada para a Internet (untrust): os registros nela trazem endereços traduzidos.
- Ressalva conhecida: os registros contêm os endereços originais, como vistos na interface de entrada; confirme na sua versão que o campo de endereço de origem é o de antes do NAT (veja Verificação). Se os campos de NAT forem exportados como elementos extras, a sonda usa somente os campos padrão de endereço de origem/destino listados em [Exporte os fluxos de rede](index.md#requirements).

## Nomes de aplicação e de host

Em Device > Server Profiles > NetFlow, marque **PAN-OS Field Types**. O perfil passa a exportar o App-ID (campo 56701). O esboço CLI acima deixa os campos enterprise desativados: ative-os para exportar o App-ID (confira o nome exato da opção no equipamento).

## Verificação

- No firewall, confirme que o perfil aparece na interface (Network > Interfaces) e que o commit foi concluído com sucesso.
- Capture no lado da sonda o tráfego `udp port 2055` vindo de `192.0.2.1`. Os endereços de origem contidos nos registros de fluxo devem ser os das estações de trabalho.
- Na sonda, **Entradas das últimas 24 horas** mostra pacotes, fluxos e modelos de `192.0.2.1` em poucos minutos. Nenhum alerta de exportação após a tradução de endereços deve aparecer.
