---
sidebar_position: 6
title: Relatórios
description: Ler, imprimir e exportar o relatório semanal do uso de IA.
---

# Relatórios

O relatório resume o uso de IA semana a semana: o que mudou, o que merece atenção e os números correspondentes. Ele serve para uma análise de segurança ou uma reunião de diretoria. Não cita o nome de ninguém e não contém solicitações nem respostas.

## Abrir o relatório

Na barra lateral, clique em **Monitoramento** e depois em **Relatórios**. É necessária a permissão `reports.aggregate`. A tela existe nas duas edições e substitui a visão geral quando a organização permite apenas relatórios agregados.

1. Escolha **1 semana** ou **4 semanas**. O relatório abrange as últimas semanas publicadas e as compara com a mesma duração imediatamente anterior.
2. Leia **O essencial** e depois **A analisar**.
3. Em **Serviços**, clique em um serviço para ver suas equipes ou grupos.

![Milvago - Relatório semanal](/img/docs/pt-BR/monitoring-reports-01.png)

## Ler o relatório

- **O essencial**: número de solicitações, evolução, primeiro serviço, parcela de solicitações bloqueadas e, no Enterprise, de solicitações sensíveis.
- **A analisar**: no máximo cinco itens. Um item aparece quando um serviço é novo, quando suas solicitações aumentam pelo menos 20% e 100 solicitações, quando suas solicitações bloqueadas aumentam pelo menos 20% e 20 solicitações ou, no Enterprise, quando pelo menos um quarto de suas solicitações são sensíveis. **Ver na Cartografia** abre o serviço no mesmo período, se você tiver acesso à Cartografia.
- **Solicitações por semana**: as últimas 12 semanas.
- **Serviços** e **Equipes** ou **Grupos**: totais e evolução. As equipes vêm do atributo OIDC configurado em [Privacidade](../administration/confidentialite.md). Sem ele, o relatório usa os grupos de dispositivos do parque.

Se faltar um relatório em um dos dois períodos, a página não mostra nenhuma comparação.

## Por que faltam alguns números

Um número só é publicado quando abrange pelo menos *k* pessoas distintas. Esse limite é definido em [Privacidade](../administration/confidentialite.md). Um número também é retido quando permitiria descobrir, por subtração, o uso de um grupo menor. Por isso, o total das equipes pode ser inferior ao do serviço. **Menos de 5 pessoas** não é zero.

As solicitações que não estão vinculadas a nenhuma pessoa não são contadas.

## Quando uma semana é publicada

Uma semana vai de segunda-feira a domingo, em UTC. Ela aparece cerca de um dia após o fim e nunca é recalculada.

As semanas hachuradas foram publicadas antes dos totais por serviço. Elas mantêm o formato anterior, não são comparáveis e continuam disponíveis em CSV. Após uma atualização, a página aguarda a primeira semana detalhada.

## Imprimir ou exportar

- **Imprimir ou salvar como PDF** imprime o período exibido.
- **Exportar CSV** exige `reports.export` e baixa todas as semanas publicadas. Escolha antes o conteúdo: totais por serviço, totais por serviço e equipe ou grupo, ou detalhe por ferramenta e modelo.

Para uma análise por pessoa, use a [Cartografia](cartographie.md).
