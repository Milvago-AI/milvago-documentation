---
sidebar_position: 1
title: Configure o DNS
description: Encaminhe os domínios dos serviços de IA para a sonda
---

# Configure o DNS

Seus servidores DNS encaminham à sonda somente os domínios de serviços de IA conhecidos. A sonda fica em primeiro lugar na lista e seu resolvedor habitual em segundo. Todos os outros nomes mantêm o caminho atual.

## Baixe a configuração

1. No Flyby, abra **Configuração DNS**.
2. Informe o endereço da sonda, como seus servidores DNS o alcançam, e o endereço do seu resolvedor habitual. Os dois precisam ser diferentes.
3. Escolha o arquivo do seu servidor DNS e selecione **Baixar**.

![Página Configuração DNS](/img/flyby/pt-BR/dns.png)

O que você digita nesta página não é armazenado.

## Aplique-a

| Servidor DNS | Arquivos | Guia |
| --- | --- | --- |
| Windows Server | `flyby-dns-install.ps1`, `flyby-dns-uninstall.ps1` | [Windows Server](dns/windows-server.md) |
| BIND | `flyby-bind.conf` | [BIND](dns/bind.md) |
| Unbound | `flyby-unbound.conf` | [Unbound](dns/unbound.md) |
| dnsmasq | `flyby-dnsmasq.conf` | [dnsmasq](dns/dnsmasq.md) |

Teste a configuração em um servidor DNS antes de aplicá-la aos demais. Cada servidor precisa estar declarado na página **Rede**.

## Como os servidores escolhem entre a sonda e o seu resolvedor

O Windows Server consulta a sonda primeiro. BIND, Unbound e dnsmasq escolhem pelo tempo de resposta: se o seu resolvedor habitual responder mais rápido, a maioria das consultas pode contornar a sonda. Os serviços ainda são detectados ao longo do tempo, mas o número de resoluções é menor que o real.

## Verifique se funciona {/* #check-that-it-works */}

Em uma estação de trabalho, execute:

```bash
nslookup flyby-test.milvago.ai
```

A visão geral mostra então quando o domínio de teste foi resolvido, em **Verificação da configuração**. O teste nunca conta como uso de IA.

Com BIND, Unbound ou dnsmasq, um único teste pode ir para o resolvedor habitual. Espere a resposta sair do cache e repita o teste.

## Depois de uma atualização do catálogo {/* #after-a-catalog-update */}

Uma nova imagem da sonda pode adicionar domínios. Quando a visão geral mostrar um alerta sobre domínios adicionados, baixe o arquivo novamente e aplique-o em cada servidor DNS.

## Se a sonda parar {/* #if-the-probe-stops */}

Seu resolvedor habitual responde em segundo lugar, então a resolução de nomes continua. O diagnóstico não vê as consultas respondidas nesse período.

Com o dnsmasq, os domínios de IA podem falhar por cerca de 20 segundos antes de ele usar o resolvedor habitual. Consulte [dnsmasq](dns/dnsmasq.md#if-the-probe-stops).

## Remova a configuração {/* #remove-the-configuration */}

Remova-a de cada servidor DNS **antes** de parar a sonda definitivamente. Cada guia informa os passos. Para remover tudo, siga [Desinstale](uninstall.md).
