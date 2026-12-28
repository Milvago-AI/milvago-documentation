---
sidebar_position: 6
title: Coleta e dados
description: Estado da coleta, relatórios mantidos e purga
---

# Coleta e dados

A página **Ciclo de vida** mostra o estado da coleta, mantém relatórios na sonda e expurga os dados.

![Página Coleta e dados, com dois relatórios mantidos](/img/flyby/pt-BR/lifecycle.png)

## Estado da coleta

| Estado | Significado |
| --- | --- |
| **Coleta em andamento** | A sonda registra. A página mostra a data de início e a data mais antiga mantida. |
| **Dados coletados expurgados** | A sonda retransmite o DNS, mas não registra mais nada. |

Não há botão de parada nem data de término. A sonda mantém os últimos 30 dias e apaga os dados mais antigos com o tempo.

## Manter um relatório {/* #keep-a-report */}

1. Em **Manter um relatório**, escolha o idioma e o formato.
2. Selecione **Manter o relatório**.

O relatório aparece em **Relatórios mantidos**. Selecione o nome dele para abri-lo, ou **Excluir** para removê-lo. A sonda mantém no máximo 50 arquivos ou 64 MiB. Quando o espaço estiver cheio, exclua relatórios antes de manter outro.

Os relatórios mantidos permanecem após uma purga.

## Purga {/* #purge */}

:::danger

Uma purga não pode ser desfeita. Antes, baixe ou mantenha os relatórios de que precisa.

:::

1. Em **Purga**, marque a caixa de confirmação.
2. Informe a senha de administrador.
3. Selecione **Expurgar os dados coletados**.

![Página após uma purga: a coleta terminou e restam apenas os relatórios mantidos](/img/flyby/pt-BR/lifecycle-purged.png)

| Apagado | Mantido |
| --- | --- |
| Atividade, contadores, endereços e impressões digitais | Relatórios mantidos |
| Nome da organização e dados do parceiro | Conta de administrador e certificado |
| Ferramentas autorizadas e o histórico delas | Servidores DNS, resolvedores upstream e redes autorizadas |
| Exportadores declarados e registro de acessos | Catálogo |

Depois de uma purga, a sonda não registra mais nada. Ela continua retransmitindo DNS até você [remover a configuração DNS](dns.md#remove-the-configuration). Para executar um novo diagnóstico, comece com um novo volume de dados.
