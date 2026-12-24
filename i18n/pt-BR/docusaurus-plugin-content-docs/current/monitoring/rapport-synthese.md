---
sidebar_position: 7
title: Relatório de síntese
description: Imprima ou salve um relatório do uso de IA para o período e os filtros que você escolher.
---

# Relatório de síntese

O relatório de síntese resume o uso de IA no período e nos filtros exibidos na tela. Ele serve para uma revisão de segurança ou uma reunião de gestão. Contém apenas metadados: nenhuma solicitação, nenhuma resposta e nenhum nome de arquivo.

Ele difere dos [Relatórios](reports.md), que publicam números semanais fixos sem indivíduos. O relatório de síntese pode listar pessoas, com o mesmo nome ou alias do mapa.

## Criar o relatório

1. Abra a [Cartografia](cartographie.md) ou as [Conversas](conversations.md) e escolha o período e os filtros.
2. Abra **Relatórios e exportações** e selecione **Relatório de síntese**. Ele abre em uma nova guia.
3. Confira o período e os **Filtros aplicados** na capa.
4. Selecione **Imprimir ou salvar como PDF** e escolha uma impressora ou PDF na janela de impressão do navegador.

Você precisa de `events.read` e `exports.create` para abrir o menu e de `cartography.read` para ler o relatório. Ele não está disponível quando a organização permite somente relatórios agregados.

![Milvago - Capa do relatório de síntese](/img/docs/pt-BR/monitoring-rapport-synthese-01.png)

## Ler o relatório

- **Capa**: organização, período, filtros, data e autor.
- **Síntese**: solicitações, respostas, solicitações bloqueadas, conversas identificadas, pessoas, serviços, navegadores ou aplicativos, modelos e, na Enterprise, eventos sensíveis. **Não atribuído** conta o que não pôde ser vinculado a uma pessoa. Um gráfico mostra as solicitações por hora.
- **Classificações**: serviços, navegadores e aplicativos, modelos e pessoas. Cada tabela mostra dez linhas e agrupa o restante em uma linha.

![Milvago - Página de síntese](/img/docs/pt-BR/monitoring-rapport-synthese-02.png)

Os números são calculados quando a página é aberta. Abrir o relatório novamente mais tarde pode apresentar números diferentes; salve o PDF para guardar uma versão. Antes de compartilhá-lo, confira se ele nomeia pessoas.

Se o resultado for grande demais, reduza o período ou adicione um filtro e abra o relatório novamente.
