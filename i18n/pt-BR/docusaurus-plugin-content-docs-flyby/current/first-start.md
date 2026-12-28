---
sidebar_position: 4
title: Assistente de primeiro uso
description: As seis etapas que configuram uma sonda nova
---

# Assistente de primeiro uso

O assistente tem seis etapas. Nada é coletado até que você conclua a última. Você pode sair e voltar: as etapas concluídas são mantidas.

O Flyby não precisa de chave de ativação nem de conta online.

## 1. Administrador

![Etapa Administrador](/img/flyby/pt-BR/setup-administrator.png)

| Campo | O que informar |
| --- | --- |
| **Token de instalação** | O valor mostrado no log do contêiner. Ele funciona uma única vez. |
| **Nome de usuário** | 1 a 64 caracteres visíveis |
| **Senha** | 12 a 128 caracteres. Senhas comuns e o nome de usuário são recusados. |
| **Confirme a senha** | A mesma senha |

Esta é a única conta da sonda. Não existe senha padrão.

Se o token for recusado, copie-o novamente de `docker logs flyby`, sem as aspas:

![Mensagem mostrada quando o token de instalação está incorreto](/img/flyby/pt-BR/setup-administrator-error.png)

## 2. Organização

![Etapa Organização](/img/flyby/pt-BR/setup-organization.png)

Informe o nome da organização que está sendo diagnosticada, com até 200 caracteres. Ele aparece na visão geral e na capa do relatório. Ele permanece na sonda.

## 3. Ferramentas autorizadas

![Etapa Ferramentas autorizadas, com dois serviços selecionados](/img/flyby/pt-BR/setup-tools.png)

Selecione os serviços de IA que a organização autoriza. Nenhum vem selecionado por padrão. Você pode [mudar a lista](tools.md) a qualquer momento.

## 4. Rede {/* #4-network */}

![Etapa Rede, com servidores DNS, resolvedor upstream, exportadores e rede de administração](/img/flyby/pt-BR/setup-network.png)

Informe um endereço por linha, em IPv4 ou IPv6.

| Campo | O que informar | Obrigatório |
| --- | --- | --- |
| **Servidores DNS do cliente autorizados a consultar a sonda** | Os servidores que vão encaminhar os domínios de IA, não as estações de trabalho. Qualquer outra origem recebe `REFUSED`. | Sim |
| **Resolvedores upstream** | Os resolvedores que seus servidores DNS usam normalmente | Sim |
| **Exportadores de fluxo autorizados** | O endereço de origem de cada firewall ou roteador que exporta fluxos. Sem nenhum, os serviços são detectados somente pelo DNS. | Não |
| **Redes autorizadas a acessar esta interface** | Suas redes de administração, em notação CIDR, por exemplo `192.0.2.0/24`. Um campo vazio permite todas as redes. | Não |

A sonda recusa uma configuração que não funcionaria:

| Mensagem | Correção |
| --- | --- |
| Uma das linhas não é um endereço IP ou uma rede válida. | Remova nomes, portas e endereços locais como `127.0.0.1`. |
| Um resolvedor upstream não pode ser também um servidor DNS declarado | Informe outro resolvedor. As consultas entrariam em loop. |
| Seu próprio endereço não está nas redes autorizadas | Adicione a rede a partir da qual você está se conectando. |

![Mensagem mostrada quando um resolvedor é também um servidor DNS declarado](/img/flyby/pt-BR/setup-network-error.png)

## 5. Realizado por

Escolha quem realiza o diagnóstico. A escolha muda o relatório.

**Um parceiro, para seu cliente.** Informe o nome, os dados de contato e o logotipo do parceiro. Eles aparecem no relatório. O logotipo é obrigatório: PNG ou JPEG, no máximo 512 KB e 2000 × 2000 pixels.

![Etapa Realizado por, com o nome, os dados de contato e o logotipo do parceiro](/img/flyby/pt-BR/setup-run-by.png)

**O próprio cliente.** Nenhuma outra informação é necessária. O relatório encaminha os próximos passos para a Milvago.

![Etapa Realizado por, para uma organização que realiza o próprio diagnóstico](/img/flyby/pt-BR/setup-run-by-customer.png)

## 6. Resumo

![Etapa Resumo, com todas as configurações e links para editá-las](/img/flyby/pt-BR/setup-summary.png)

Confira as configurações. Use os links **Editar** para corrigir uma etapa e selecione **Concluir**. A coleta começa e a visão geral abre, ainda vazia:

![Visão geral de uma sonda nova, antes de qualquer dado](/img/flyby/pt-BR/overview-empty.png)

O nome da organização e os dados do parceiro não podem mais ser alterados depois desta etapa. As [ferramentas autorizadas](tools.md) e as [configurações de rede](network.md) podem.

Em seguida, [configure seus servidores DNS](dns.md).
