---
sidebar_position: 6
title: Perguntas frequentes
description: Respostas curtas para administradores e parceiros
---

# Perguntas frequentes

## O Flyby bloqueia serviços de IA?

Não. Ele apenas observa. Para aplicar regras de uso, use o [Milvago AI](/docs/).

## Ele consegue ver o que os empregados digitam?

Não. Ele nunca vê o conteúdo de uma conexão. Ele conta consultas, conexões e volume.

## Ele consegue identificar as pessoas ou máquinas envolvidas?

Não. Ele conta as máquinas com impressões digitais com chave e nunca mostra um endereço interno. Ele não conhece nomes de usuário.

## Ele envia dados para a Milvago?

Não. Suas únicas conexões de saída vão para os resolvedores DNS que você declara. Não há telemetria.

## Ele precisa de exportação de fluxos?

Não. O DNS sozinho mostra quais serviços são consultados. Os fluxos acrescentam o volume, as conexões e um número de máquinas.

## Por que o ChatGPT não tem volume quando o Claude tem?

Alguns serviços usam endereços reservados para eles: o tráfego deles pode ser medido. Outros compartilham endereços com muitos sites. O volume deles só aparece se o seu firewall [informar o nome da aplicação ou do host](flow-export/index.md#application-and-host-names).

## Por quanto tempo ele deve funcionar?

Tempo suficiente para cobrir a atividade normal, por exemplo algumas semanas completas de trabalho. A sonda mantém no máximo 30 dias.

## Uma sonda pode cobrir vários sites?

Sim, se os servidores DNS e os exportadores deles conseguirem alcançá-la. O relatório não separa os sites. Use uma sonda por site para compará-los.

## Uma sonda pode ser usada para vários clientes?

Não. Uma sonda contém um único diagnóstico. Use um contêiner novo e um volume novo para cada organização.

## O que acontece se a sonda parar?

A resolução de nomes continua pelo seu resolvedor habitual. O diagnóstico fica com uma lacuna nesse período. Consulte [Se a sonda parar](dns.md#if-the-probe-stops).

## Posso adicionar um serviço de IA ao catálogo?

Não. O catálogo faz parte da imagem e é assinado. Você pode [compartilhar endereços desconhecidos](administration.md#help-improve-the-catalog) com a Milvago.

## Ele vê os empregados que trabalham de casa?

Somente se o DNS ou o tráfego deles passar pela sua rede, por exemplo por uma VPN que usa seus servidores DNS.
