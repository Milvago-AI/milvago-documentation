---
sidebar_position: 2.5
title: Codificação agêntica
tags: [Enterprise]
---

# Codificação agêntica

## Acessar esta tela

No Milvago Enterprise, abra **Monitoramento → Codificação agêntica**. É necessário `events.read`; leitores de dados somente agregados não acessam sessões individuais. **Conversas** mostra as interações da web. Esta página reúne sessões do Codex, Claude Code, Claude Desktop (incluindo Agent) e Antigravity App, CLI e IDE. O Claude Desktop também pode ser usado para tarefas gerais.

## Encontrar e ler uma sessão

1. Use os mesmos controles de pesquisa, **Período**, **Adicionar filtro** e **Visualizações** de [Conversas](./conversations.md#pesquisa-estruturada). Por exemplo, `app:codex|claude-code device:^LT-COM` filtra sessões nativas por aplicativo e nome do computador. Sem prefixo, pesquisa todos os metadados consultáveis. Limpar os critérios preserva o escopo nativo e de ambiente.
2. Selecione uma sessão na lista à esquerda. O registro mostra as últimas interações retidas em ordem cronológica. Carregue mensagens anteriores para retroceder; **Ver interações mais recentes** retorna em direção às últimas. Ao abrir uma sessão, você acessa seu histórico retido, incluindo interações fora do período escolhido.
3. Expanda conteúdos longos. Os blocos de código preservam a indentação e mostram linhas numeradas verticalmente. Blocos longos oferecem uma prévia compacta; **Ver todo o código** expande o bloco e **Recolher o código** retorna à prévia. O texto não comprova que um comando foi executado nem que uma alteração foi aplicada.
4. Abra **Informações da sessão** para consultar pessoa ou pseudônimo, dispositivo, modelo, datas e contadores de tokens disponíveis. O botão de informação de cada entrada abre seu detalhe. A revelação de identidade e a leitura de conteúdos mantêm suas permissões e auditoria.

O endereço identifica a sessão e seus filtros. Em telas estreitas, **Sessões** retorna à lista. Atualizar mantém a sessão selecionada. Visualizações salvas e exportações JSON/CSV respeitam o escopo nativo atual.

## Interpretar os limites

Uma instalação não comprova coleta nem proteção. Elas dependem da política efetiva e do cliente compatível. Texto não retido, leitura não autorizada e identidade não revelada são estados distintos. Contadores ausentes são desconhecidos, não zero.

A coleta OpenTelemetry do Codex informa solicitações e contadores disponíveis, sem texto de respostas. Seu leitor independente de conversas WSL pode reter solicitações e respostas após ativação explícita. A disponibilidade do Antigravity depende da variante, versão e sistema; sua detecção não comprova coleta nem proteção. Esta tela não disponibiliza uma integração não qualificada.

O registro apresenta solicitações e respostas retidas, não um rastreamento completo de execução. Não reconstrói chamadas de ferramentas, comandos, arquivos modificados, sucesso de tarefas nem raciocínio privado. Nomes de anexos não são uma lista de arquivos modificados. Abrir esta página não ativa coleta adicional.

## Conversas no WSL

Esta opção Enterprise acompanha novas interações do Claude Code e Codex no WSL 2 usando o agente Milvago do dispositivo Windows. A descoberta de software e a coleta de conversas exigem permissões independentes.

Use um agente Windows compatível, WSL 2.6.3 e Python 3.9 ou posterior na distribuição. O usuário precisa ter uma sessão Windows aberta e a distribuição já deve estar em execução. O leitor usa a conta Linux padrão e os arquivos de conversa dessa conta no sistema de arquivos Linux ext4. O administrador pode conferir esses requisitos sem instalar o Milvago dentro da distribuição. Uma versão mais recente do WSL exige suporte explícito do Milvago; não faça downgrade do WSL para eliminar um aviso do coletor.

Em **Administração → Shadow AI**, ative a coleta e o armazenamento do texto e abra **Aplicativos instalados**. Configure o cliente para observação, ative **Coletar novas conversas no WSL**, selecione Claude Code e/ou Codex e salve. Para um grupo ou dispositivo, verifique se a seção é herdada antes de criar uma substituição. Uma opção indisponível exige servidor e agente compatíveis. Limite a seleção aos clientes e dispositivos abrangidos pela política de coleta da sua organização.

A coleta começa no final dos arquivos já existentes. O histórico anterior é excluído, inclusive após reativação ou interrupção que exija um novo ponto de partida. Mensagens próximas da ativação ou de interrupções podem ser omitidas. Quando o estado se estabilizar, envie uma nova solicitação para verificar a coleta. O leitor retém o texto visível das solicitações e respostas; blocos de imagem, resultados de ferramentas e raciocínio privado são omitidos.

Os detalhes do dispositivo mostram um estado WSL por cliente e a data da última verificação. **Verificado** significa que a última verificação foi concluída; **Início a partir de agora** estabelece o ponto de partida. **Cobertura parcial** ou **Limite de coleta atingido** indica que o registro pode estar incompleto. **Nenhum arquivo de conversa compatível** exige verificar a conta Linux e o armazenamento local do cliente selecionado. **Indisponível** ou **Sem verificação recente** exige verificar agente, sessão Windows, distribuição em execução, Python e versão WSL compatível. Um coletor indisponível não comprova ausência de software de IA.

Use **Ver estes eventos** para abrir o escopo do dispositivo, cliente e origem WSL. O selo WSL e os detalhes do evento identificam essa origem em **Codificação agêntica**. Seu filtro ativo permanece visível e pode ser removido sem perder os demais filtros. As permissões habituais para ler conteúdo e identidade continuam válidas.

Desative a opção WSL, desmarque um cliente ou revogue o armazenamento de texto para interromper sua coleta. O agente elimina mensagens WSL pendentes ao receber a alteração; conteúdos já entregues seguem as regras de retenção e exclusão da plataforma. Esses eventos vêm de registros locais de conversa. O usuário pode modificar esses arquivos: uma solicitação registrada não comprova de forma independente sua entrega ao provedor. A DLP examina posteriormente a atividade registrada e este leitor não pode impedir sua transmissão.

A primeira linha concluída após um novo ponto de partida pode ser omitida para evitar reconstruir uma mensagem iniciada antes. Para verificar a coleta, crie uma conversa nova depois da ativação.

## Se faltarem interações do Claude Desktop

Abra os detalhes do dispositivo e verifique o estado do coletor Claude Desktop. Uma versão não qualificada exige um catálogo de detecção atualizado que aceite explicitamente a versão instalada. Um armazenamento indisponível exige verificar a instalação Windows compatível e seu perfil de usuário; um erro de formato exige atualizar o Milvago ou relatar o problema de compatibilidade. Não ative a retenção de texto para apagar um erro: reter solicitações e respostas exige uma permissão própria na política.

Após ativar ou restabelecer a coleta, crie uma conversa nova para verificar uma solicitação e sua resposta. Conversas anteriores e períodos de interrupção não são importados. A aba Code usa outro caminho de telemetria e a política Claude Desktop (Code); um coletor de conversas funcional não comprova cobertura da aba Code nem das sessões Cowork separadas. Para sessões Code locais, a Anthropic documenta as [configurações OpenTelemetry gerenciadas](https://code.claude.com/docs/en/monitoring-usage#administrator-configuration). A configuração Cowork no console Anthropic se aplica somente ao Cowork.

Para o significado de cada estado de coletor, consulte [Dispositivos](../fleet/postes.md#native-collectors).

## Decisões DLP

Um selo DLP conta eventos com evidência de regras. O detalhe mostra nome, identificador e revisão históricos, modo, consequência e resultado. Preparação, transmissão observada, cancelamento, bloqueio e detecção após envio são distintos. Uma tentativa bloqueada pode ficar isolada. Filtros também valem para visualizações e exportações. Eventos antigos sem evidência continuam sem atribuição; metadados não concedem leitura do texto. Consulte [Data Loss Prevention](../administration/data-loss-prevention.md).
