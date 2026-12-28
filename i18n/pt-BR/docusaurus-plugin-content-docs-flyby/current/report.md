---
sidebar_position: 4
title: Relatório
description: Pré-visualize, baixe, mantenha e apresente o relatório de diagnóstico
---

# Relatório

O relatório cobre o histórico mantido, no máximo 30 dias, até o momento em que você o gera. A sonda o cria localmente, sem conexão com a Internet.

![Página Relatório, com o idioma e o formato](/img/flyby/pt-BR/report.png)

## Gere o relatório

1. Abra **Relatório**.
2. Escolha o idioma e o formato, HTML ou PDF.
3. Selecione **Pré-visualizar** para abri-lo no navegador, ou **Baixar**.

A versão HTML é um único arquivo que você pode abrir sem conexão. Para guardar uma cópia na sonda, use [Manter um relatório](lifecycle.md#keep-a-report).

## O que ele contém

![Primeira página de um relatório realizado por um parceiro](/img/flyby/pt-BR/report-cover.png)

| Seção | Conteúdo |
| --- | --- |
| Capa | Organização, quem realizou o diagnóstico, período e identificador. O logotipo de um parceiro aparece no topo. |
| 1. Resumo | Número de serviços por nível de evidência, volume, máquinas e contorno |
| 2. Serviços não autorizados | Evidência, dias, resoluções, volume e máquinas de cada serviço |
| 3. Serviços autorizados | As mesmas informações para os serviços permitidos |
| 4. Serviços novos | Serviços vistos pela primeira vez após o primeiro dia do período |
| 5. Contorno do DNS corporativo | Resolvedores DNS criptografados contatados |
| 6. Metodologia | Como os níveis de evidência são decididos |
| 7. O que o diagnóstico não enxerga | Limites a informar quando você apresentar os resultados |
| 8. Próximos passos | O contato para conversar sobre os resultados |
| 9. Anexo técnico | Limiares, revisão do catálogo, exportadores, alertas e impressão digital |

O relatório não contém nenhum endereço interno: os exportadores aparecem como "Exportador 1", "Exportador 2".

A impressão digital é um valor SHA-256 do conteúdo. As versões HTML e PDF dos mesmos dados, no mesmo idioma, têm a mesma.

## Apresente os resultados

- Diga quais serviços foram **confirmados pelo tráfego** e quais somente pelo **DNS**.
- Informe as contagens de máquinas e as resoluções como mínimos.
- Relate todo alerta que tenha afetado as medições.
- Explique o que o [diagnóstico não mostra](index.md#what-it-does-not-show). A rede não consegue distinguir uma conta corporativa de uma pessoal.
- Não apresente a ausência de um serviço como prova de que ele não é usado.
