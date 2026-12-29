---
sidebar_position: 5
title: Discovery
---

# Descoberta web

Abra **Monitoramento > Inventário de IA**. Em **Adicionar filtro > Tipo**, digite `web` ou aplique `type:web` na barra de pesquisa. Observações web exigem `policy.manage`. [Inventário de IA](./ai-applications.md) explica a mesma sintaxe para software e serviços.

A descoberta web mostra plataformas conhecidas acessadas e domínios candidatos além dos fornecedores já cobertos pela edição. Plataformas silenciadas e domínios cobertos continuam excluídos. Uma presença web estabelece que um host foi acessado; não significa que o Milvago coletou seus prompts, respostas ou conversas.

## Pesquisar na lista

Use `service:gemini` para correspondências parciais, `service:gemini|gpt` para alternativas ou `source:presence` / `source:candidate` para escolher a fonte. Com `devices.read`, `device:^LT-COM` pesquisa nomes reais de dispositivos. Sem prefixo, pesquisa em todos os metadados disponíveis do inventário. **Enter** aplica; limpar aplica imediatamente.

O filtro e o total exato são calculados antes da paginação no servidor. **Próximo** mantém a consulta. Esta lista não é mais truncada em 500 domínios ou 256 plataformas. Os limites das janelas de detalhes são independentes.

A coluna **Evidências** distingue presença web e classificação do candidato. Expanda a contagem de observações para consultar detalhes. Plataformas conhecidas mantêm o número de contas do sistema operacional e, na Enterprise, tentativas bloqueadas. São contagens agregadas, não identidades das contas.

## Revisar um candidato

Em uma instância editável, **Marcar o candidato publicado como promovido** só aparece para domínios presentes no catálogo publicado. A publicação continua necessária antes da promoção. **Ignorar** e **Reconsiderar** atualizam a classificação e a lista. `state:ignored` encontra candidatos ignorados. A demo somente leitura não mostra botões de alteração.

A classificação do candidato é uma decisão de revisão. Não ativa coleta de conversas nem regra de bloqueio.

Para coletar futuros candidatos, abra **Administração > Shadow AI > Plataformas de IA**, ative **Descobrir domínios candidatos**, informe um motivo com pelo menos oito caracteres e salve com MFA recente. Também exige `privacy.manage`. Um resultado vazio não comprova que a descoberta esteja desativada: o link exibido no estado vazio informa a configuração salva e abre essa configuração sem alterá-la.

## Dispositivos por trás de um serviço

A lista de dispositivos exige `devices.read` além de `policy.manage`; sem ela, os contadores continuam visíveis e as linhas são apenas texto. Selecione uma plataforma conhecida para abrir seus dispositivos em ambas as edições. Selecione um domínio candidato na Enterprise para abrir seus dispositivos atribuídos. Contadores candidatos da Community não têm atribuição: suas linhas são texto e não correspondem a filtros de nomes de dispositivos.

A janela mostra nomes, contagens e datas, com pesquisa e paginação. Plataformas conhecidas usam a retenção de eventos da organização. A atribuição de candidatos usa relatórios do detector retidos por até 30 dias. Contagens anteriores da Enterprise podem continuar visíveis sem dispositivo atribuído; a pesquisa não atribui um.

Abra um nome para consultar o dispositivo. Uma presença, observação antiga ou atribuição ausente não comprova execução atual, coleta de conversas nem proteção efetiva.
