---
sidebar_position: 3.1
title: Data Loss Prevention
---

# Data Loss Prevention

Abra **Administração → Data Loss Prevention** com `dlp.read`. Preparar alterações exige `dlp.manage`; colocá-las em vigor exige `dlp.publish`. Gerencie a proteção de prompts em **Regras**, **Detectores** reutilizáveis, **Dicionários**, **Laboratório** e **Implantação**. Shadow AI mantém inscrição, coleta, acesso a serviços e descoberta.

Novas organizações começam com a inspeção de dados e o registro de decisões DLP ativados. A edição Enterprise também ativa a inspeção de aplicações nativas por padrão. Nenhuma regra de proteção é ativada automaticamente. As escolhas salvas e as configurações anteriores de inspeção são preservadas na atualização. Essas opções não ativam a retenção de prompts. Em Implantação, a coluna Dispositivo mostra o nome quando as permissões e as configurações de privacidade permitem; as visualizações com aliases e agregadas mantêm suas restrições.

Use **Desativar** na lista de regras para interromper sua avaliação preservando o nome, a condição, o escopo e a consequência. **Ativar** habilita diretamente uma regra desativada na lista. Os dois botões atualizam o rascunho: publique-o para mudar o que os dispositivos aplicam. Abra a regra para ajustá-la ou escolher Simulação antes de testar. Para remover uma regra permanentemente, abra-a e escolha **Excluir regra**. A atribuição histórica permanece disponível após a desativação ou exclusão.

## Criar e aplicar uma regra

A tabela de regras mostra a aplicação, o modo, a consequência e a prioridade de cada regra. Pesquise por nome, modo ou ação. Clique em **Nova regra** ou no nome de uma regra para abrir o editor à direita. Salvar adiciona o objeto ao rascunho da política; fechar um formulário alterado pede confirmação antes de descartar alterações.

1. Dê um nome e comece em **Simulação**.
2. Em **Aplica-se a**, escolha a **Organização** atual, **Grupos de dispositivos** ou **Dispositivos**. Abra a lista suspensa com pesquisa integrada e marque um ou mais destinos. A seleção é mantida ao pesquisar e mudar de página. A regra corresponde a qualquer destino selecionado e executa uma única vez. Uma seleção vazia é inválida. Os nomes respeitam suas permissões. Uma política de grupo/dispositivo já limita sua aplicação.
3. Defina a **Condição**: texto, detector ou upload. Combine com AND, OR, NOT ou XOR. XOR significa exatamente uma condição verdadeira, mesmo com mais de duas alternativas.
4. Defina o **Escopo** pelos usos abaixo.
5. Escolha uma **Consequência** compatível com a condição: registrar a correspondência, alertar e solicitar confirmação, bloquear, ocultar correspondências precisas ou substituir um termo detectado.
6. Selecione **Salvar alterações**. O console mostra "Rascunho salvo. Publique para aplicar."
7. Teste o rascunho salvo no **Laboratório**. Selecione **Publicar rascunho** enquanto a regra ainda está em Simulação e confira **Implantação**.
8. Defina a regra como **Ativo**, salve e publique novamente.

Os grupos e dispositivos selecionados aparecem como tags removíveis abaixo da lista. Remover a última tag deixa uma seleção vazia inválida; nunca seleciona toda a organização.

Os três ícones no alto à direita selecionam a edição visual, em linguagem ou lado a lado. Lado a lado é o padrão. Linguagem inválida continua visível e impede salvar.

## Salvar um rascunho e depois publicá-lo

Salvar nunca muda o que os dispositivos aplicam. A política em vigor permanece igual até que alguém publique o rascunho.

1. Edite regras, detectores, dicionários ou as opções acima da lista e salve com `dlp.manage`. O servidor verifica a política e armazena um rascunho para esta organização, grupo ou dispositivo.
2. Revise o rascunho. Todos com `dlp.read` neste escopo podem vê-lo.
3. Com `dlp.publish`, selecione **Publicar rascunho**. O botão fica indisponível enquanto você tiver edições não salvas. A publicação cria uma nova revisão da política, que os dispositivos recebem na próxima sincronização.

Assim, uma pessoa pode preparar as regras e outra colocá-las em vigor. O log de auditoria registra cada etapa como `dlp.draft` e `dlp.publish`.

Se alguém publicar outra versão enquanto seu rascunho aguarda, **Revisar alterações com a política ativa** aparece. Abra, compare a política ativa com o rascunho e selecione **Salvar** para basear o rascunho na revisão atual antes de publicar. Publicar o resultado substitui a política ativa pelo seu rascunho: copie para ele toda alteração que quiser manter. Se o servidor responder "Uma versão mais recente foi salva. Atualize a página e refaça sua alteração.", outra pessoa salvou primeiro: recarregue a página.

![Milvago - Um rascunho DLP salvo aguardando publicação](/img/docs/pt-BR/administration-data-loss-prevention-01.png)

## Escolher onde a IA é usada

**Aplica-se a** indica quem recebe a regra. **Escopo** indica onde essa pessoa usa IA:

- **Na Web**: selecione sites de IA e navegadores. ChatGPT e Chrome significa ChatGPT no Chrome. Vários serviços e navegadores cobrem todas as combinações selecionadas.
- **Em um aplicativo local** (Enterprise): selecione aplicativos instalados, como Claude Desktop, Claude Code ou Codex. Navegadores são selecionados separadamente.

Para [Antigravity no Windows](antigravity.md), **Antigravity App**, **Antigravity CLI** e **Antigravity IDE** são opções separadas. Selecione cada cliente ao qual a regra deve se aplicar. Verifique o estado de inspeção e controle de transmissão em **Implantação** antes de confiar na proteção; sua presença no inventário não basta.

Escolha todos os itens compatíveis ou itens específicos. Uma seleção vazia é inválida, nunca significa todos. As opções dependem da edição. Escopos avançados existentes são preservados: edite em linguagem ou substitua explicitamente por um escopo simples. Contexto necessário ausente permanece desconhecido.

Exemplo: substituir Tomate por Carotte no ChatGPT dentro do Chrome:

```text
WHEN prompt CONTAINS "Tomate" IGNORECASE
SCOPE channel = "browser" AND provider = "chatgpt" AND tool = "chrome"
THEN REPLACE "Tomate" WITH "Carotte" IGNORECASE
```

A linguagem usa identificadores como `chatgpt`, e não domínios dos sites. O visual fornece esses identificadores pelas opções nomeadas.

A herança comum organização → grupo → dispositivo adota uma política completa. Uma política local substitui essa herança opcional. As contribuições obrigatórias Enterprise abaixo continuam vigentes.

## Detectores e dicionários

Detectores usam a mesma lista com pesquisa e formulário lateral. Community começa **sem detectores predefinidos**: crie detectores de texto literal, expressão regular ou baseados em dicionário. Expressões e dicionários possuem limites de tamanho.

Enterprise inclui e-mail, telefone, IBAN, cartão de pagamento, seguridade social francesa (NIR), Social Security Number dos Estados Unidos (SSN), Social Insurance Number do Canadá (SIN/NAS), seguro social suíço (AHV/AVS), IPv4, código-fonte e terminologia médica. A presença desses detectores não ativa regras nem inspeção. Os nomes distinguem os países. SIN e AHV/AVS verificam dígitos de controle; uma correspondência não prova que o número foi emitido. Outros padrões e heurísticas de código/terminologia médica podem omitir conteúdo ou gerar falsos positivos: teste seus exemplos.

A edição Enterprise cria um modelo desativado para cada categoria de detector predefinido. Detectores precisos usam mascaramento, incluindo IBAN e identificadores sociais de cada país; heurísticas de código-fonte e termos médicos usam bloqueio porque não permitem ocultar correspondências com precisão. Os modelos abrangem inicialmente os navegadores web compatíveis no escopo da política e não são propagados para organizações filhas. Revise o escopo e selecione **Ativar**. Detectores personalizados não criam regras automaticamente. Políticas existentes recebem os modelos uma única vez, dentro dos limites do mecanismo e do espaço reservado às contribuições obrigatórias. Alterações salvas persistem após reiniciar; opções que desativam inspeção ou retenção são preservadas. Regras padrão não podem ser excluídas: edite ou desative essas regras.

Marque as regras personalizadas, selecione **Excluir seleção** e confirme os nomes exibidos. A caixa do cabeçalho seleciona as regras personalizadas da página filtrada atual; a seleção permanece ao pesquisar ou mudar de página. Limpe a seleção para começar novamente. Um cadeado identifica regras padrão, que não podem ser selecionadas para exclusão. Toda a seleção é excluída em um único salvamento; se ele falhar, nenhuma regra será excluída. As decisões DLP históricas são preservadas.

Crie um **Dicionário**, um termo ou expressão por linha. Apenas os termos listados são detectados; não há mais campo Exceções. Termos anteriormente excluídos continuam fora da lista ativa. Depois crie um detector, escolha **Correspondência de dicionário**, selecione o dicionário e texto exato, variantes Unicode ou aproximação. Vários detectores podem reutilizar um dicionário. Exato e Unicode permitem mascarar; aproximação detecta sem mascaramento preciso. Atualize referências antes de excluir objetos usados. Detectores e dicionários só atuam quando uma regra os utiliza.

### Exigir várias expressões diferentes

No detector, escolha **Contexto do dicionário**, selecione o dicionário e ajuste **Mínimo de expressões diferentes** (de 1 a 200). Conta expressões da lista presentes literalmente no mesmo texto, sem distinguir maiúsculas. Repetições e textos separados não se somam. Com `alpha` e `beta` e mínimo de 2, `alpha alpha` não corresponde; `ALPHA beta` corresponde. É um sinal de vocabulário, não um diagnóstico nem análise semântica.

Na Enterprise, **Terminologia médica** é um dicionário editável em **Dicionários**. O detector **Contexto do vocabulário médico** o utiliza com mínimo inicial de 2 expressões diferentes. Edite os termos no dicionário e o limite no detector; teste a regra no Laboratório. O contexto permite registrar, avisar ou bloquear, mas não mascarar com precisão. A Community permite criar esse detector com dicionários próprios, sem lista médica predefinida.

Regras médicas existentes conservam identidade, modo e escopo. Regras antigas de mascaramento conservam seu detector, **Terminologia médica (detector anterior)**. Editar o novo dicionário não altera essas regras nem decisões passadas. Revise essas regras separadamente para utilizar o dicionário editável.

Antes de ativar um contexto personalizado, atualize os agentes de destino e confira Implantação. O vocabulário médico original e seu limite continuam compatíveis com agentes anteriores. Se um agente perder o suporte a um contexto personalizado, a proteção ativa afetada bloqueia no escopo existente e solicita atualização; simulação ou observação sem suporte não inventa correspondências.

## Escolher uma consequência

- **Registrar a correspondência** permite o envio e registra a regra se o registro DLP estiver ativado. Não exibe mensagens nem pede confirmação. Use para acompanhar uma condição específica sem tratar cada envio permitido como alerta.
- **Alertar e solicitar confirmação** exibe sua mensagem e aguarda confirmação explícita antes do envio. Cancelar não autoriza a transmissão. Outro texto ou política exige nova verificação. Requer escopo limitado a navegadores web compatíveis e agente e extensão atualizados.
- **Bloquear** impede o envio; a mensagem pode explicar o motivo.
- **Mascarar** substitui correspondências precisas de um detector exigido pela condição pelo rótulo escolhido. Não oculta janelas nem modifica arquivos. A aproximação de dicionários e heurísticas amplas de código fonte ou terminologia médica não permitem ocultação precisa.
- **Substituir** oferece termos literais exigidos pela condição, com as mesmas opções de maiúsculas e palavra inteira. Digite a substituição. Uma condição apenas sobre anexo não identifica texto para substituir.

Com AND, uma correspondência positiva obrigatória pode fornecer um alvo de transformação. OR e XOR oferecem apenas alvos exigidos em todas as alternativas; NOT não identifica texto para transformar. O editor de linguagem aplica as mesmas verificações. Regras avançadas existentes continuam visíveis para revisão.

Todas as regras correspondentes são executadas. Confirmar nunca contorna um bloqueio. Uma regra de registro com contexto desconhecido não bloqueia; uma proteção ativa sem contexto obrigatório bloqueia.

## Regras parentais obrigatórias · Enterprise

Para uma regra de toda a organização, marque **Aplicar às organizações filhas** na organização de origem. Vale para toda a descendência atual e futura, mesmo com políticas locais de organização, grupo ou dispositivo. Apenas a origem pode modificar, desativar ou excluir essa contribuição. Regras destinadas a grupos ou dispositivos não admitem essa propagação.

Regras obrigatórias herdadas aparecem separadas com sua organização de origem e abrem em modo somente leitura. A regra comum permanece editável na origem. Um bloqueio parental prevalece sobre confirmações e transformações. A ocultação mantém prioridade sobre substituições sobrepostas; as demais substituições seguem primeiro a autoridade ancestral, depois a prioridade dentro de uma organização. A prioridade local não pode reverter a transformação parental.

Publicar verifica políticas combinadas, capacidades e consentimento de inspeção nativa. Ultrapassar limites do motor recusa toda a alteração. A validação permite até 1.024 organizações e 4.096 escopos por mudança; ultrapassar esse limite não gera aplicação parcial. A inspeção nativa nunca é ativada silenciosamente em um escopo que a recusou: ative-a explicitamente ou limite a regra aos navegadores. Mover um dispositivo não remove a contribuição. Controles incompatíveis permanecem fechados e se distinguem de proteção aplicada.

O laboratório Enterprise avalia seu rascunho salvo junto com as regras obrigatórias, ou a política em vigor quando não há rascunho. Salve as alterações antes de testar. Um rascunho que passa este escopo para herança, ou que ultrapassa 128 regras ao ser combinado com as obrigatórias, não pode ser testado antes da publicação.

## Regras simultâneas

Todas as regras habilitadas avaliam o texto original. Uma correspondência não interrompe as demais. Simulação registra sem alterar o texto. Bloqueio prevalece; mascaramento prevalece sobre substituições sobrepostas. O menor número de prioridade vence as demais transformações sobrepostas; o identificador estável desempata. Transformações independentes podem coexistir. Há uma única passagem seguida de verificação final, sem substituições em cascata. Uma proteção ativa relevante sem contexto necessário bloqueia por precaução.

## Testar e implantar

O laboratório executa no navegador sem enviar o exemplo ao Milvago. Informe serviço e navegador ou aplicativo local, além dos identificadores de destino ao testar regras de grupo/dispositivo. Compare a decisão real com a prévia das regras simuladas como ativas. Alterar texto ou contexto limpa o resultado anterior.

Inspeção, registro de decisões e retenção de texto são independentes. **Inspecionar conteúdo dos aplicativos nativos** exige ativação explícita Enterprise. Migrar não solicita texto nativo anteriormente proibido. Coleta e permissões de leitura continuam regulando prompts retidos.

A implantação separa disponibilidade do motor e controle de transmissão. Salvo, pendente, aplicado, atualização necessária e indisponível são estados distintos. Motor aplicado não comprova que um envio pode ser impedido. Regras ativas para componentes nativos incompatíveis ou não qualificados são recusadas; mantenha simulação até haver suporte. Agentes antigos preservam proteções migradas compatíveis ou fecham o serviço afetado se não puderem aplicar uma política ativa alterada.

Observações de transcrições/telemetria após o envio mostram **Detectado após a transmissão** e não impedem o envio inicial. A proteção do Antigravity exige uma [implantação Windows App ou CLI compatível](antigravity.md), com controle de transmissão atualizado. Descobrir uma instalação não comprova captura nem proteção. A inspeção cobre superfícies de texto compatíveis; bytes de arquivos, imagens, OCR e extração documental ficam fora dela.

Quando se aplica uma política DLP dedicada, uma colagem deve caber em uma inspeção local completa de 32 KiB em UTF-8. Colagens maiores são recusadas para não perder condições distribuídas entre fragmentos. Uma rota de upload opaca sem autorização verificável específica do transporte é bloqueada; confirmar a seleção de um arquivo não valida todos os transportes posteriores.

Com DLP contextual, a solicitação final deve expor um grupo de texto completo exatamente igual ao envio autorizado. Alterações de espaços, fragmentos, blocos colados autorizados separadamente, prompts comprimidos ou ilegíveis e colagens convertidas em anexos sem conteúdo e contexto de envio verificados são recusados. Um serviço compatível não significa que todos os formatos de transferência estejam qualificados. Nas visualizações agregadas de Implantação, uma contagem de status só aparece quando abrange o mínimo configurado de dispositivos distintos.

## Identificar a regra responsável

[Conversas](../monitoring/conversations.md) e [Codificação agêntica](../monitoring/agentic-coding.md) mostram nome, identificador e revisão registrados, modo, consequência e resultado. Preparado, observado, cancelado, bloqueado e detectado após transmissão continuam distintos. Uma tentativa bloqueada pode não ter conversa. Renomear/excluir regras não altera a atribuição histórica; eventos antigos sem evidências permanecem sem atribuição.

Filtros por regra, modo, consequência e resultado seguem nas visualizações salvas e exportações JSON/CSV. Metadados seguem exclusões de eventos/identidade e retenção: até 30 dias para eventos de dispositivos, ou o prazo organizacional menor. Não concedem leitura dos prompts.

## Integração REST e MCP

Chaves API usam as mesmas permissões do console:

| Operação | REST |
| --- | --- |
| Ler a política da organização em vigor | `GET /api/dlp/settings` |
| Ler a política em vigor de um grupo ou dispositivo | `GET /api/groups/{id}/dlp` ou `GET /api/devices/{id}/dlp` |
| Ler/salvar um rascunho | `GET` / `PUT /api/dlp/draft`, `/api/groups/{id}/dlp/draft` ou `/api/devices/{id}/dlp/draft` |
| Publicar um rascunho | `POST` no mesmo endereço do rascunho seguido de `/publish`, com sua `version` |
| Salvar e publicar em uma chamada | `PUT` no endereço da política |
| Compilar/avaliar | `POST /api/dlp/compile`, `POST /api/dlp/evaluate` |
| Implantação/decisões | `GET /api/dlp/status`, `GET /api/dlp/decisions` |

A leitura exige `dlp.read`. Salvar um rascunho, compilar e avaliar exigem `dlp.manage`. Publicar, inclusive um `PUT` direto no endereço da política, exige `dlp.publish`. Os rascunhos têm uma `version` e a política, uma `revision`: um valor desatualizado retorna HTTP 409. Decisões exigem `dlp.decisions.read` e visibilidade individual. O domínio de política é `endpoint`.

Enterprise oferece `dlp_settings`, `dlp_group_policy`, `dlp_device_policy`, `dlp_status`, `dlp_decisions`, `dlp_compile` e `dlp_evaluate` por MCP. Leem ou calculam sem salvar nem ativar políticas. A avaliação API/MCP envia o exemplo ao servidor Milvago. A integração administra proteção dos dispositivos; não filtra respostas REST Milvago nem outros resultados MCP. Isolamento organizacional e permissões de conteúdo/identidade continuam válidos. Consulte [Chaves API e MCP](../mon-profil/cles-api.md).

O arquivo imutável admite 10.000 versões por organização. Quando cheio, recusa novas revisões e mantém a política atual utilizável. A retenção remove versões expiradas sem referências.

Para uma regra obrigatória, Monitoring mostra também a organização de origem, o identificador original e a revisão congelada. Alterações parentais posteriores não mudam essa origem.

No Enterprise, salvar a organização aceita `descendant_rules`, uma lista de identificadores de regras locais de toda a organização. Uma lista vazia remove a propagação. A leitura distingue `policy` editável de `effective_policy` somente leitura e contribuições `mandatory`. Não envie contribuições herdadas como regras locais.
