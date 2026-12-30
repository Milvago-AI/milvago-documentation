---
sidebar_position: 1
slug: /
title: Milvago Flyby
description: Diagnóstico de rede do Shadow AI, sem agente
---

# Milvago Flyby

O Milvago Flyby é uma sonda de rede gratuita que mostra quais serviços de IA são usados em uma rede sem a aprovação da organização. Ele não precisa de agente nas estações de trabalho. Um parceiro de TI pode implantá-lo para um cliente, ou a própria organização pode executá-lo.

A sonda coleta enquanto você a deixar em execução e mantém os últimos 30 dias de histórico. Você pode gerar um relatório a qualquer momento, em HTML ou PDF, em inglês, francês, espanhol ou português do Brasil.

![Visão geral do Milvago Flyby](/img/flyby/pt-BR/overview.png)

## Como funciona

A sonda lê duas fontes:

| Fonte | O que você configura | O que ela mostra |
| --- | --- | --- |
| **DNS** | Seus servidores DNS encaminham à sonda somente os domínios de serviços de IA conhecidos | Quais serviços são consultados |
| **Fluxos de rede** | Seus firewalls ou roteadores exportam NetFlow v9 ou IPFIX para a sonda | Volume medido, conexões e máquinas, quando podem ser atribuídos a um serviço |

A sonda devolve as respostas DNS sem alteração. Ela não bloqueia nada e não redireciona nada. Suas únicas conexões de saída vão para os resolvedores DNS que você declara.

Você pode começar só com o DNS. Adicione a exportação de fluxos para medir o tráfego.

## O que ele não mostra {/* #what-it-does-not-show */}

- quem usou um serviço, nem o que foi enviado;
- se uma conta é corporativa ou pessoal;
- pessoas fora da rede, ou cujo DNS não passa pelos seus servidores;
- serviços que não estão no [catálogo](catalog.md);
- o volume enviado a serviços em infraestrutura compartilhada, a menos que seu firewall informe a aplicação ou o host.

Um serviço detectado não é prova de uso. Um serviço que não foi detectado pode estar em uso mesmo assim.

## Flyby ou Milvago AI

| | Milvago Flyby | Milvago AI |
| --- | --- | --- |
| Finalidade | Diagnosticar o uso de IA a partir da rede | Monitorar e governar o uso de IA |
| Instalação | Um contêiner e uma configuração de rede | Um servidor, com um agente e uma extensão de navegador nos dispositivos |
| Nível de detalhe | Serviços, evidência, volume e um número mínimo de máquinas | Dispositivos, usuários, aplicações e conversas, conforme suas configurações de privacidade e sua edição |
| Controle | Nenhum | Regras de uso assinadas, aplicadas nos dispositivos |

Depois de um diagnóstico, use o [Milvago AI](/docs/) para agir sobre o que você encontrou.

## Etapas

Para um primeiro teste, siga o [Início rápido](quick-start.md). Para uma implantação completa:

1. [Instale a sonda](installation.md).
2. [Conclua o assistente de primeiro uso](first-start.md).
3. [Encaminhe os domínios de IA a partir dos seus servidores DNS](dns.md).
4. [Exporte os fluxos de rede](flow-export/index.md), se quiser o tráfego medido.
5. [Leia a visão geral](overview.md) e depois [gere o relatório](report.md).
6. [Desinstale](uninstall.md) quando o diagnóstico terminar.

Antes de começar, leia a [página de privacidade](privacy.md) e informe as pessoas da organização conforme a legislação local exigir.
