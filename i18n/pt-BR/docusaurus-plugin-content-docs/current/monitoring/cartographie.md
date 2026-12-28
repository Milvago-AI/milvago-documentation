---
sidebar_position: 3
title: Cartografia
---

# Cartografia das solicitações

A cartografia ajuda a entender quais pessoas e aplicativos usam cada serviço de IA e quais modelos são observados. Abra **Monitoramento > Cartografia** com a permissão `cartography.read`. Leitores limitados a agregados utilizam Relatórios.

## Explorar um serviço

1. Escolha o período e abra os filtros se precisar de outros critérios.
2. Em **Visão guiada**, escolha um serviço. O cartão mostra solicitações, pessoas, aplicativos, modelos identificados e bloqueios.
3. O serviço abre em quatro colunas: **Pessoas → Navegadores / aplicativos → Serviço → Modelos**.
4. Selecione uma pessoa, aplicativo ou modelo para restringir a visão. Selecione o mesmo valor novamente para removê-lo. É possível buscar uma pessoa ou mostrar mais entradas.
5. Abra **Caminhos observados** para consultar as combinações exatas e suas contagens. As colunas são resumos; não significam que cada pessoa usou todos os aplicativos ou modelos.
6. O link das solicitações ou o botão de registro de um caminho abre Conversas com o período e a seleção. **Todos os serviços** volta ao resumo.

A visão guiada inclui todos os fluxos retornados para o período, sem uma janela limitada a dez pessoas. Um modelo desconhecido permanece não atribuído; nunca é deduzido.

Se o carregamento exceder o prazo ou o resultado for muito grande, reduza o período ou ajuste os filtros e tente novamente. Um mapa com mais de 10.000 caminhos distintos é recusado explicitamente; o Milvago não apresenta um mapa truncado como um resultado completo.

## Opções e diagrama completo

**Opções avançadas** reúne o seletor de pessoas, a opção para ocultá-las e as visões salvas. Ocultar pessoas agrupa o uso por aplicativos, serviços e modelos; os links deixam de identificar uma pessoa.

**Diagrama completo** mantém as fitas e filtros laterais para análise cruzada. A largura representa as solicitações. Mostra até dez pessoas por vez; as contagens e o seletor indicam essa janela. Mudar de visão limpa a seleção e mantém as exclusões, que continuam indicadas e podem ser redefinidas.

Uma conta do sistema operacional é informativa, não uma pessoa verificada. A explicação de atribuição e as navegações contadas separadamente estão em Opções avançadas. Navegações e inventários nunca se tornam solicitações.

## Relatórios e exportações

Abra **Relatórios e exportações** para o [relatório de síntese](rapport-synthese.md) e a exportação JSON/CSV. Este menu exige `events.read` e `exports.create`. Eles usam o período, a seleção e as exclusões atuais. Revelar identidades exige as permissões e a verificação correspondentes.

Se nenhuma solicitação corresponder, a página mostra um estado vazio explícito. Enterprise também mostra a sensibilidade detectada; Community não mostra esse indicador.
