---
sidebar_position: 7
title: API e MCP da descoberta
---

# API e MCP da descoberta

`GET /api/discovery/inventory`, `GET /api/detection/candidates` e o detalhamento dos dispositivos de uma plataforma conhecida retornam `window_days` para a presença web atual: `min(31, event_retention_days)`. Essa janela limita os contadores atuais independentemente da retenção das observações. Ela não altera o estado do software local nem as decisões de revisão dos candidatos.

Enviar datas de observação ao inventário atual ou aos candidatos retorna HTTP **409** com `error: "async_required"`; as datas nunca são ignoradas silenciosamente. Use `POST /api/history/jobs` com a família inventário e acompanhe a tarefa autenticada e suas páginas. Os recursos históricos e as permissões atuais continuam sendo aplicados. Períodos interativos de eventos, conversas, cartografia e exportações maiores que 31 dias também retornam `async_required`; os detalhes identificados mantêm o acesso durante a retenção configurada.

Esta referência se destina a administradores que automatizam consultas ou conectam um assistente. Conceda à chave API ou conexão MCP apenas as permissões necessárias para a ação pretendida. Consulte [Inventário de IA](../monitoring/ai-applications.md) para interpretar as observações.

## Pesquisa unificada do inventário

As listas de dispositivos por trás de uma plataforma ou de um domínio candidato exigem `policy.manage` e `devices.read`.

Detalhes de ambientes e destinos de fornecedores locais também exigem `devices.read`. Sem essa permissão, a pesquisa global os ignora e o filtro de ambiente fica indisponível; serviços web mantêm a permissão independente `policy.manage`. Com `identity=aliases`, detalhes de ambientes e destinos locais são excluídos da pesquisa para impedir a descoberta indireta do nome real de um dispositivo.

`GET /api/discovery/inventory` retorna `items`, o `total` exato de correspondências e `next_cursor`. Cada fonte mantém sua permissão: `discovery.read` para descoberta local, `policy.manage` para observações web e `events.read` para inventário nativo Enterprise. Exige visibilidade individual. Uma chave sem fontes autorizadas recebe 403.

Use parâmetros `app`, `service`, `device`, `vendor`, `type`, `environment`, `source`, `state` ou `query`. Declare cada campo regex com um parâmetro `regex` repetido. Exemplo: `?service=gemini%7Cgpt&regex=service&device=%5ELT-COM&regex=device&limit=50`. `device` é o nome exibido do dispositivo e exige `devices.read`; sem essa permissão, `query` não examina nomes de dispositivos. `identity=aliases` pesquisa apenas aliases.

Mantenha os filtros com o cursor retornado. Páginas contêm 1–100 linhas. Cada campo permite até 20 valores de 200 bytes UTF-8; `query` permite um de 100 bytes. Aplicam-se validação regex e limite de leitura de cinco segundos. A resolução de nomes falha explicitamente acima de 10000 dispositivos. Limites e tempo esgotado retornam erros, não resultados parciais. Fornecedores ou atribuições ausentes permanecem desconhecidos. Esta leitura HTTP não adiciona ferramentas MCP.

## API e MCP {/* #api-and-mcp */}

As [chaves API](../mon-profil/cles-api.md) mantêm somente a interseção de suas permissões com os direitos atuais do criador. Perfis personalizados e chaves existentes não são ampliados automaticamente.

| Ação | Permissão e endpoint |
| --- | --- |
| Ler aplicações, ambientes, atividade, evidências, visibilidade e coletas | `discovery.read`; `GET /api/discovery/applications`, `GET /api/discovery/environments`, `GET /api/discovery/events`, `GET /api/discovery/evidence/{id}`, `GET /api/discovery/coverage`, `GET /api/discovery/runs`. Detalhes por dispositivo também exigem `devices.read`. |
| Baixar o vínculo do coletor Linux ou Windows | `discovery.manage` e `devices.read`; `GET /api/discovery/devices/{id}/system-binding`. Exige visibilidade individual do dispositivo; contém apenas dados públicos de vínculo. |
| Analisar uma aplicação | `discovery.manage`; `PUT /api/discovery/applications/{id}/review`. |
| Configurar fontes | `discovery.manage`; `GET`/`PUT /api/discovery/settings`. Salvar exige sessão interativa, motivo e MFA recente. |
| Editar, validar, simular e publicar o catálogo | `discovery.catalog.manage`; `GET`/`PUT /api/discovery/catalog/draft`, `POST /api/discovery/catalog/compile`, `POST /api/discovery/catalog/evaluate`, `POST /api/discovery/catalog/publish`. Publicar exige sessão interativa, motivo e MFA recente. |
| Solicitar ou cancelar coleta | `discovery.run`; `POST /api/discovery/runs` ou `POST /api/discovery/runs/{id}/cancel`. As fontes já aprovadas continuam sendo o limite. |
| Resumo agregado | `reports.aggregate`; `GET /api/discovery/summary`, sujeito ao limite efetivo de anonimato. |

Listas aceitam `limit` até 100 e retornam cursores. Os detalhes de um ambiente exigem `device_id`; informe `scope` para selecionar o ambiente exato. As relações retornam `relations_next_cursor` para o parâmetro `cursor` da próxima solicitação.

O MCP Enterprise expõe leituras limitadas com prefixo `discovery_`, além de `discovery_compile` e `discovery_evaluate` para validar e simular sem alterar dados. Não pode ativar fontes, iniciar coletas, publicar catálogos nem alterar análises. Mantém os controles de dispositivos e privacidade da API. A ferramenta MCP `discovery_system_binding` exporta o mesmo vínculo público do Linux ou Windows com `discovery.manage`, `devices.read` e visibilidade individual do dispositivo.

`GET /api/discovery/coverage?device_id=…` filtra as fontes de visibilidade de um dispositivo antes da paginação, incluindo relatórios ausentes. O MCP Enterprise aceita o mesmo argumento opcional `device_id` em `discovery_coverage`. Mantenha o filtro do dispositivo ao usar o cursor retornado. Essas leituras continuam exigindo `discovery.read`, `devices.read` e visibilidade individual.

## Autorização por dispositivo e NIST

`GET /api/discovery/applications/{id}/locations` agrupa localizações completas por dispositivo com `discovery.read`, `devices.read` e visibilidade individual. `GET /api/discovery/applications/{id}/instances?device_id=…` filtra evidências. Cada localização distingue presença e execução atuais.

| Ação | Permissão e endpoint |
| --- | --- |
| Ler cobertura NIST | `discovery.read`; `GET /api/ai-governance/framework`. |
| Ler autorização efetiva | `discovery.read`, `devices.read` e visibilidade individual; `GET /api/ai-governance/effective?device_id=…&application_id=…`. |
| Ler política e histórico | `governance.read` e visibilidade individual; `GET /api/ai-governance/policy`, `GET /api/ai-governance/history`. |
| Validar rascunho YAML/JSON | `governance.manage`; `POST /api/ai-governance/validate` com `source`, sem salvar nem publicar. |
| Publicar política | `governance.manage`; `PUT /api/ai-governance/policy` com `revision`, `document` e `reason`; sessão interativa, visibilidade individual e MFA recente. |
| Ler exceções | `governance.read` ou `ai.governance.approve`, `devices.read` e visibilidade individual; `GET /api/ai-governance/exceptions?device_id=…`. |
| Aprovar ou revogar exceção | `ai.governance.approve`, `devices.read` e visibilidade individual; `POST /api/ai-governance/exceptions` ou `POST /api/ai-governance/exceptions/{id}/revoke`; sessão interativa, motivo e MFA recente. Aprovar exige `device_id`, `rule_id`, `revision` atual e `expires_at`. |

O MCP Enterprise acrescenta `discovery_locations`, o filtro `device_id` de `discovery_instances` e as leituras `ai_governance_framework`, `ai_governance_policy`, `ai_governance_effective` e `ai_governance_history`. Não publica regras nem aprova exceções. Consulte [Autorizações de IA e NIST](../administration/ai-governance.md).

Um aprovador delegado não precisa de `governance.manage`. Com `ai.governance.approve`, `devices.read` e visibilidade individual, `GET /api/ai-governance/approval-options?device_id=…&application_id=…` retorna apenas opções aplicáveis e sua revisão. A leitura de exceções aceita `governance.read` ou `ai.governance.approve`, com `devices.read` e visibilidade individual. Aprovar não concede permissão de publicação.

## Registro de sistemas de IA declarados

A leitura de `GET /api/ai-governance/systems` exige `governance.read` e visibilidade individual. O resultado contém `revision` e `document`, cuja versão 1 inclui uma lista `systems`. Salve o documento completo com `governance.manage` por `PUT` no mesmo endpoint, com sua `revision` atual e um `reason`: são exigidos sessão interativa e MFA recente. Chaves de API não podem editar o registro.

`POST /api/ai-governance/systems/validate` aceita uma string YAML ou JSON em `source`, com `governance.manage`. Valida o formato sem salvar. O registro aceita 128 declarações, 16 valores por lista e um documento total de 256 KiB. Grupos e dispositivos são verificados dentro da organização ao salvar.

O MCP Enterprise oferece a ferramenta de leitura `ai_governance_systems`, com `governance.read` e os mesmos controles de visibilidade. Nenhuma operação MCP altera o registro. Alterações no registro não modificam as revisões das políticas de autorização nem as exceções dos dispositivos.
