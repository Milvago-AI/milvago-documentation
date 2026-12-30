---
sidebar_position: 17
title: Catálogo de reconhecimento
---

# Catálogo de reconhecimento

Use este guia quando faltar um aplicativo no reconhecimento ou quando ele apresentar uma interface pública diferente. Adicione ou edite uma assinatura, confira no simulador e revise a alteração antes de publicar. A publicação afeta as observações futuras.

Para interpretar os resultados, volte a [Inventário de IA](../monitoring/ai-applications.md).

## Ampliar o catálogo de reconhecimento

Com `discovery.catalog.manage`, abra **Catálogo de reconhecimento**. Pesquise ou crie uma assinatura no painel. Use o editor visual, YAML ou ambos; valide e simule antes de salvar. Revise assinaturas, destinos de provedores e portas candidatas adicionados, alterados ou removidos antes de publicar. A publicação exige motivo e MFA recente em sessão interativa.

O exemplo independente abaixo serve para simulação. Adicione uma assinatura ao catálogo existente para preservar suas outras definições. `http_ports` fornece candidatos de VM; no dispositivo, continuam sendo usadas as portas realmente observadas, incluindo portas personalizadas.

```yaml
version: 1
revision: 1
http_ports: [11434, 18789, 8642, 32145]
http_paths: [/, /health, /v1/health]
providers:
  - id: openai
    hosts: [api.openai.com]
signatures:
  - id: example.worker
    application_id: example-worker
    name: Example worker
    revision: 1
    sources: [host_process, guest_process, container_process]
    state: executed
    condition:
      op: eq
      field: executable
      value: example-worker
    provenance: Internal catalogue
```

O campo **Caminhos de sondagem HTTP** aceita um caminho por linha, até 32 caminhos de 256 caracteres. Use rotas públicas de integridade ou identificação. `http_paths` no YAML configura a mesma lista; quando omitido, somente `/` é solicitado. Parâmetros de consulta, fragmentos, caminhos codificados, travessia de diretórios e URLs completas são recusados. As sondagens enviam GET sem credenciais, não seguem redirecionamentos e compartilham um orçamento limitado de solicitações e tempo entre caminhos e portas.

A assinatura integrada da interface Hermes utiliza respostas JSON de integridade em `/health` e `/v1/health`; sua porta candidata é 8642 e as portas personalizadas observadas continuam elegíveis. Uma página de login ou uma resposta protegida permanece sem identificação se outra fonte não fornecer evidências. Uma impressão HTTP estabelece uma interface reconhecida, não uma atestação do software.

O catálogo integrado reconhece OpenClaw, Hermes e Ollama, além de impressões HTTP revisadas para Open WebUI, LibreChat, Langflow, RAGFlow, SillyTavern, LobeHub, Dify, Aphrodite Engine, LM Studio, Onyx e Jan. Essas impressões usam páginas públicas de identificação, saúde, manifesto ou descrição de API. Trata-se de uma seleção adaptada do Julius, não de toda a coleção de sondas. Uma interface protegida, uma apresentação modificada, uma rota indisponível ou uma resposta truncada pode impedir o reconhecimento.

Escolha **Todas as respostas HTTP** no editor visual quando a identificação exigir várias rotas. Em YAML, `all_http_responses` deve ser a condição raiz, com de 2 a 8 grupos de respostas `all`. Cada grupo deve conter exatamente um `eq` direto em `http_path`, com um caminho literal distinto. Adicione todos esses caminhos a `http_paths`. Todos os grupos devem corresponder ao mesmo endpoint em uma coleta, com observações de até 60 segundos; respostas de endpoints diferentes ou coletas anteriores nunca são combinadas. O exemplo abaixo mostra apenas a condição; adicione a fonte HTTP e o estado de interface reconhecida à assinatura.

```yaml
op: all_http_responses
args:
  - op: all
    args:
      - {op: eq, field: http_path, value: /}
      - {op: eq, field: http_status, value: "200"}
      - {op: contains, field: http_body, value: "<title>Example</title>"}
  - op: all
    args:
      - {op: eq, field: http_path, value: /health}
      - {op: eq, field: http_status, value: "200"}
      - {op: contains, field: http_body, value: "example-worker"}
```

O orçamento global das sondas permanece limitado ao adicionar caminhos. Nem todos os endpoints são necessariamente consultados em cada coleta: uma resposta ausente significa evidência insuficiente, não ausência da aplicação. Alterar o catálogo integrado não substitui um catálogo personalizado já publicado: combine e publique explicitamente as assinaturas e os caminhos necessários.

Cada caminho HTTP exato usado por uma assinatura também deve aparecer em `http_paths`. A validação rejeita uma assinatura cuja rota necessária nunca seria consultada. O catálogo predefinido utiliza 16 rotas. O limite de 32 deixa espaço para assinaturas personalizadas. Atualize os agentes antes de aplicar um plano ampliado. Cada coleta continua limitada a 128 solicitações; adicionar rotas pode reduzir o número de endpoints examinados em uma passagem.
