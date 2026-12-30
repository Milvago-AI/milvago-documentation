---
sidebar_position: 4
title: Instância de demonstração
---

# Instância de demonstração

A demonstração Enterprise permite explorar atividades fictícias e experimentar configurações sem salvá-las. Sua frota sintética é atualizada a cada cinco minutos.

![Milvago - Instância de demonstração](/img/docs/en/avance-demo-instance-01.png)

## Experimentar a configuração

Altere opções, edite campos e explore os painéis de configuração. As alterações ficam no rascunho atual: **Salvar** e **Publicar** estão desativados. As validações e simulações não salvam nada. Descarte o rascunho ou recarregue a página para recuperar as configurações salvas.


## Colocar a demonstração em serviço

1. No host de operações Docker, prepare as duas variáveis de demonstração nos segredos da implantação.
2. Inicie a pilha dedicada `compose.demo.yaml` sem expor nenhum serviço além do proxy.
3. Abra a URL pública e entre com a conta de demonstração.
4. Verifique que uma ação de modificação é recusada e que os dados sintéticos estão visíveis antes de compartilhar a URL.

## As duas variáveis

| Variável | Efeito |
| --- | --- |
| `MILVAGO_DEMO_READONLY` | impede salvar configurações e outras alterações persistentes do console, independentemente do papel. Validações e simulações compatíveis continuam disponíveis sem salvar rascunhos. |
| `MILVAGO_DEMO_MCP_KEY` | chave MCP de demonstração exibida na página de perfil — **e em nenhum outro lugar**, e apenas se a instância está em somente leitura: uma instância que aceita escritas pode fabricar suas próprias chaves, e uma instância cliente nunca deve exibir uma credencial que ela não criou |

A **ingestão dos dispositivos** (`/v1`, `/v2`, `/v3`) permanece voluntariamente fora do escopo do sinalizador: é por aí que os dados chegam, e ela exige uma credencial de aparelho que nenhum visitante detém.

## A pilha

`compose.demo.yaml` é uma pilha autônoma, distinta do compose principal: nenhuma porta publicada exceto as do **proxy**, sem instância Community, e tudo o que não é o proxy está cortado da Internet. Quatro camadas fazem respeitar o somente leitura:

1. **O proxy**: permite navegar, sair, trocar de organização e as validações ou simulações de rascunhos explicitamente compatíveis. Salvar configurações continua bloqueado. Ingestão de dispositivos, métricas, extensões e instaladores não são expostos publicamente. O acesso MCP de leitura mantém suas próprias proteções.
2. **O servidor**: `MILVAGO_DEMO_READONLY`.
3. **O papel**: a conta de demonstração pode consultar atividade, conteúdo fictício retido, inventário, cobertura e governança. Também possui as permissões necessárias para abrir configurações e catálogos. Essas permissões não contornam a recusa do servidor de demonstração em salvar alterações.
4. **A identidade**: mudança de senha e inscrição desativadas — senão um visitante muda a senha compartilhada e tranca os seguintes.

![Milvago - A pilha](/img/docs/en/avance-demo-instance-02.png)

## Nenhum agente baixável

A demonstração não distribui agentes nem credenciais de implantação. As páginas de configuração permitem experimentar rascunhos sem salvar no escopo autorizado; a configuração compartilhada nunca é alterada. As páginas de administração fora das permissões do papel de demonstração permanecem ocultas.

## Os dados de demonstração

O gerador provisiona o que uma credencial de aparelho não pode alcançar, e depois fala o **protocolo agente real**: nada é escrito nas tabelas de eventos às costas do servidor — lacramento, classificação, atribuição e retenção passam pelo código que a frota de um cliente exercita.

- Histórico de 30 dias postado uma vez, e depois uma **onda a cada cinco minutos**: a retenção delimita o banco, nada é apagado em bloco.
- Conteúdo inteiramente inventado (faixas de documentação, domínios de exemplo), portanto apresentado em claro: o visitante vê a extensão do que o produto pode reter.
- Uma frota sintética por padrão de 25 dispositivos, um quarto nativos (os dois canais de coleta lado a lado), sem nenhum nome de pessoa.
- Doze temas giram em uma hora — pico de uploads bloqueados, segredos detectados, plataforma não coberta, modelo recusado… — portanto um visitante que permanece vê a **forma** mudar, e não apenas os contadores subir.

![Milvago - Os dados de demonstração](/img/docs/en/avance-demo-instance-03.png)

## Exemplos de codificação agêntica

No Enterprise, abra **Monitoramento → Codificação agêntica** para explorar sessões fictícias do Codex, Claude Code, Claude Desktop (incluindo Agent) e Antigravity App, CLI e IDE. A demo inclui várias interações por sessão, blocos de código, contadores de tokens, anexos, solicitações recusadas, exemplos sem conteúdo retido e uma sessão longa para consultar mensagens anteriores. Os conteúdos seguem o idioma do dispositivo: inglês, francês, espanhol ou português brasileiro.

Após atualizar a demo, reconstrua e reinicie seu serviço **seeder**. Ele adiciona os primeiros exemplos nativos às frotas de demonstração existentes sem redefinir o estado salvo nem repetir o histórico da web. As ondas habituais de cinco minutos continuam adicionando sessões variadas.

Esses exemplos ilustram o explorador, não um rastreamento completo de execução nem uma prova de compatibilidade com um cliente nativo. Os exemplos do Codex OTLP têm solicitações e contadores, sem texto de respostas. Os do Antigravity permanecem fictícios e não qualificam sua coleta nem proteção. Os registros não executam comandos nem modificam arquivos de código.

## Exemplos de inventário e governança

Abra **Monitoramento → Inventário de IA** para explorar observações fictícias de OpenClaw e Hermes, Ollama em uma porta personalizada, contêineres Docker Desktop e ambientes WSL. O nome de uma imagem permanece um indício; um processo observado representa execução. Um convidado sem visibilidade suficiente continua indisponível, e uma consulta DNS do computador nunca representa uma conexão desse convidado. Clique em um evento para abrir seus detalhes no painel lateral.

A demonstração inclui usos de IA declarados, datas de revisão, riscos e regras que permitem uma ferramenta na organização e a proíbem em um dispositivo. Declarações e autorizações permanecem separadas das observações técnicas.

Os exemplos WSL Enterprise contêm solicitações e respostas fictícias de Claude Code e Codex, o indicador WSL e a cobertura por cliente. Eles ilustram o leitor separado de arquivos WSL. Os exemplos Codex de OTLP em outras partes continuam com solicitações e contadores sem texto de resposta. Todos os diálogos são fictícios e não comprovam execução de código nem cobertura completa dos clientes.
