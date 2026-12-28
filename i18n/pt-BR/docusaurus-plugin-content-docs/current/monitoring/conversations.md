---
sidebar_position: 2
title: Conversas
---

# Conversas


No Enterprise, esta tela mostra conversas da web. As interações dos aplicativos nativos ficam em [Codificação agêntica](./agentic-coding.md).

## Acessar esta tela

Na barra lateral, clique em **Monitoramento > Conversas**. Requer `conversations.read` e não está disponível para consulta somente agregada.

1. Use a pesquisa compacta, o período e **Adicionar filtro**, descritos abaixo.
2. Abra uma linha para ler a conversa e carregar mensagens anteriores. Carregue ou salve um escopo em **Visualizações**.
3. Abra **Relatórios e exportações** para exportar metadados ou consultar o relatório de síntese.

O registro das conversas reúne as trocas Shadow AI observadas nos dispositivos da organização: quem falou com qual serviço, a partir de qual dispositivo, com qual resultado (observado, bloqueado, mascarado). Ele responde à pergunta "**quê**" que a visão geral deixa aberta após o "quanto".

A linha de informação sob o título define o grão da leitura: uma conversa agrupa os registros de uma mesma troca em um mesmo dispositivo; um registro sem identificador de conversa permanece isolado.

## A barra de filtros

A barra compacta reúne a pesquisa nos metadados, o período, **Adicionar filtro** e **Visualizações**, acima dos resultados.

- Digite uma pesquisa nos metadados e pressione Enter ou o botão de seta. A pesquisa não procura no texto armazenado de prompts ou respostas.
- Abra **Período** para escolher 24 h, 7 d ou 30 d. **Personalizado** mostra as duas datas e horas; o fim não deve anteceder o início.
- Use **Adicionar filtro**, escolha um critério, digite sua regex e clique em **Aplicar**. **Dispositivo** pesquisa o nome do computador; **Pessoa** usa seu identificador pseudônimo.
- Os critérios ativos aparecem abaixo da barra. Clique em um deles para editar ou no botão de remoção para retirar somente aquele valor. Valores múltiplos vindos da cartografia continuam separados. **Redefinir** limpa os critérios e retorna às últimas 24 horas.
- **DLP e critérios técnicos** contém o identificador da regra DLP, modo, consequência e resultado. A sensibilidade de uso está disponível no Enterprise.
- **Visualizações** carrega os escopos salvos e permite salvar a visualização atual. Uma visualização pode ser compartilhada com a organização; proprietários e administradores podem gerenciar as visualizações compartilhadas.

Mudar o escopo aplicado retorna a tabela à primeira página. Escape fecha um editor sem aplicar o rascunho; mover o foco para fora também o fecha.

Abra **Relatórios e exportações** no cabeçalho para escolher JSON ou CSV, exportar metadados ou abrir o relatório de síntese. Essas ações usam o mesmo escopo aplicado, incluindo os critérios vindos da cartografia. Identidades reveladas continuam exigindo a permissão correspondente.

## Pesquisa estruturada

A pesquisa e os filtros visuais descrevem o mesmo escopo. **Todos os filtros aceitam expressões regulares sem diferenciar maiúsculas**, em qualquer parte do valor. Sem prefixo, a busca cobre todos os metadados consultáveis: serviço, modelo, nome do computador, aplicativo, alias ou identificador de atribuição, ação, tipo, origem, categorias, referências técnicas e decisões DLP retidas. Não pesquisa conteúdo protegido, nomes de anexos nem identidades pessoais ocultas.

```text
LT-COM
device:^LT-COM app:chrome|firefox
action:block|redirect
```

Digite `LT-COM` para buscar em tudo, ou `device:^LT-COM` para pesquisar apenas nomes de computadores. A busca livre permanece sem prefixo ao adicionar filtros. Use aspas para valores com espaços. Campos diferentes usam E; valores repetidos usam OU. Use `=valor` após um operador para um valor literal. Links e visualizações existentes mantêm o escopo exato. Selecione o período separadamente. Um rascunho inválido não altera os resultados.

Pressione Enter ou a seta para aplicar um rascunho não vazio. O botão de limpar aplica imediatamente, preservando o período e o ambiente. Adicionar, editar ou remover um filtro visual atualiza a mesma consulta. Valores sugeridos podem ser substituídos por uma regex.

| Operador | Regex |
| --- | --- |
| `service:` | Serviço |
| `model:` | Model |
| `device:` | Regex do nome do computador; nenhum UUID necessário |
| `device_id:` | Regex do identificador técnico, para links existentes e uso avançado |
| `person:` | Regex do identificador pseudônimo de pessoa ou atribuição do sistema |
| `action:` | Regex de ação, por exemplo `block\|redirect` |
| `kind:` | Regex do tipo, por exemplo `prompt\|response` |
| `attachment:` | Regex sobre `yes` ou `no` |

Use `^` e `$` para ancorar, `|` para alternativas e `[.]` para um ponto literal. Grupos, classes e repetições como `{2,3}` são aceitos. Asserções, referências anteriores e opções integradas não são aceitas. Padrões longos ou complexos demais são recusados. Leituras regex têm orçamento de cinco segundos. A resolução de nomes é limitada a 10 000 computadores por organização; exceder o limite retorna erro em vez de resultados incompletos.

Os critérios `rule:`, `mode:`, `consequence:` e `outcome:` também aceitam regex. Enterprise oferece `sensitivity:` e a mesma barra em [Codificação agêntica](./agentic-coding.md).

## A tabela

Cada linha é uma conversa, e a linha inteira a abre — com um verdadeiro botão na primeira célula para a navegação por teclado. Colunas:

| Coluna | Conteúdo |
| --- | --- |
| **Ferramenta / serviço** | o provedor (botão de abertura) e a ferramenta precisa (navegador ou aplicação local) |
| **Modelo** | o modelo utilizado, e seu esforço de raciocínio, se houver; "Desconhecido" quando nada pôde ser observado. **GRÁTIS** marca uma sessão desconectada do serviço de IA: "Sessão desconectada: o serviço usa sua versão gratuita e não informa o modelo." |
| **Dispositivo** | nome da máquina, ou "Nome da máquina indisponível"; um identificador de dispositivo truncado em 8 caracteres é sempre exibido, passar o mouse revela o identificador completo |
| **Pessoa** | veja a regra de atribuição abaixo |
| **Última atividade** | com a hora de início da troca |
| **Mensagens** | prompts + respostas trocadas |
| **Anexos** | badge âmbar "Com arquivo" — um documento partiu com a conversa |
| **Ação** | badge vermelho "N bloqueados", badge âmbar "N redirecionados", senão status observado |
| **Sensibilidade** | apenas Enterprise (veja mais abaixo) |

Em uma conversa pelo navegador, o modelo e o esforço de raciocínio podem aparecer depois da primeira mensagem. Se o dispositivo estava offline, atualize a lista quando ele se reconectar. Se algum dado ainda estiver ausente, talvez o navegador não o tenha fornecido. Confira a conversa antes de exportá-la.

![Milvago - A tabela](/img/docs/en/monitoring-conversations-03.png)

### A regra de atribuição das pessoas

A coluna Pessoa aplica a mesma regra na lista, no filtro e no detalhe, e a fórmula é honesta sobre o que sabe:

1. Uma **associação OIDC verificada** nomeia a pessoa, com a menção "Pessoa verificada".
2. À falta disso, a **conta do SO** por trás do navegador ou da ferramenta é exibida *a título informativo* — e dita como tal. Para uma ferramenta nativa, é o perfil coletado pela aplicação.
3. À falta disso, se o servidor sabe que uma pessoa existe sem dizer quem (pseudonimato), a célula lê "Pseudonimizado"; sem nenhuma pista, "Não atribuído". A expressão "Não atribuído" não designa uma conta mascarada: ela designa a ausência total de pista.

Uma ferramenta presente em um dispositivo jamais permite inferir seu usuário.

## O fio de uma conversa

Abrir uma conversa desdobra um diálogo em tela cheia: resumo da troca (pessoa, ferramenta, modelo, início, última atividade, número de mensagens) na cabeça, e depois as mensagens renderizadas da mais antiga à mais recente, como a troca ocorreu.

![Milvago - O fio de uma conversa](/img/docs/en/monitoring-conversations-04.png)

- O fio se **carrega por páginas**: "Carregar as mensagens anteriores" sobe no tempo. Cada página é uma requisição independente — se um direito de revelação de identidade expira, as páginas seguintes não portam mais o dado revelado, em vez de um tampão que o manteria além de seu vencimento.
- O texto das mensagens é um texto **bruto**, selecionável e copiável, jamais reescrito nem interpretado. Um clique na bolha abre seu detalhe, salvo se um texto está em curso de seleção (senão, destacar para reler abriria um diálogo ao soltar); a bolha também abre com Enter ou Espaço quando está em foco, e seu pequeno ícone de detalhe continua acessível pelo teclado.

### O que uma bolha mostra

- **PROMPT OCULTO / RESPOSTA OCULTA**, com a causa nomeada: "leitura não autorizada" (direito faltante), "texto não conservado" (a coleta do texto está desativada ou o conteúdo purgado), "identidade não revelada".
- Os **arquivos anexos** são listados com um ícone por tipo — lido na extensão do nome, a única informação disponível: nenhum byte de arquivo é jamais lido.
- Um envio **acompanhado de um arquivo** produz dois registros (o arquivo parte para o provedor desde o anexo); na exibição, o anexo junta-se à bolha de sua mensagem — um recolhimento de exibição apenas; cada registro guarda seu horário e seu detalhe.
- Uma bolha **bloqueada** porta o motivo da recusa, nomeado e não bruto:
  - "Palavra protegida detectada" — o texto continha uma frase protegida configurada como Bloquear;
  - "Arquivo recusado pela política" — **Bloquear o envio de arquivos** deteve um arquivo; seu nome só aparece se os nomes de arquivo forem retidos;
  - "Controle local indisponível" — a extensão não conseguiu verificar o envio (agente local inacessível, texto diferente do verificado, política ainda não recebida): ela recusa em vez de deixar sair um texto não verificado;
  - "Modelo negado pela política" e "Não foi possível identificar o modelo" — controle por modelo, um recurso Enterprise.

  Um envio recusado produz um único registro bloqueado: a extensão completa o registro do envio que deteve em vez de adicionar um segundo.
- As **navegações** aparecem como linhas de referência no fio, clicáveis para seu detalhe. A visita a um serviço bloqueado ou redirecionado é registrada como uma navegação bloqueada ou redirecionada, com o motivo "Serviço bloqueado pela política" ou "Serviço redirecionado pela política". Veja [No navegador](../administration/controle-navigateur.md) para o que a pessoa vê.

![Milvago - O que uma bolha mostra](/img/docs/en/monitoring-conversations-05.png)

### O detalhe de um registro

O detalhe concerne apenas um sentido — um envio **ou** uma resposta — e seu título o nomeia. Ele reúne: horário, pessoa, dispositivo, origem (navegador ou aplicação local), serviço e modelo, ação, motivo de recusa, se houver, plataforma, número de caracteres, categorias detectadas, arquivos anexos, revisão de política aplicada, URL, identificadores de conversa e de correlação.

A prevenção de perda de dados (DLP) atua nas mensagens enviadas ao serviço de IA. A retenção das respostas do assistente é configurada separadamente. Configurações de privacidade de políticas anteriores podem mascarar o texto da cópia armazenada.

O texto conservado, se existe, exibe-se com o aviso **"Esta leitura de conteúdo foi auditada."**: toda consulta de um texto armazenado é rastreada. Sem direito de leitura explícito, a tela mostra um quadro que o diz em vez de um quadro vazio.

<img className="mv-doc-image--compact" src="/img/docs/en/monitoring-conversations-06.png" alt="Milvago - O detalhe de um registro" />

### Revelar uma identidade {/* #reveal-an-identity */}

Quando uma pessoa aparece sob um alias, um leitor autorizado pode mostrar a identidade dela por tempo limitado.

1. Abra o detalhe de um evento que tenha o alias. Você precisa de `identity.reveal`, uma permissão concedida por padrão somente aos proprietários.
2. Em **Motivo desta alteração**, explique por que precisa da identidade, com pelo menos 8 caracteres.
3. Selecione **Revelar a identidade por 15 minutos** e verifique seu segundo fator se for solicitado.
4. Confira **Identidade visível até**. Depois desse horário, o alias volta.

O motivo e o acesso são registrados no log de auditoria. A rotação dos aliases encerra todas as revelações ativas. Nada pode ser revelado quando o vínculo de identidade expirou ou quando a organização usa somente relatórios agregados: veja [Privacidade](../administration/confidentialite.md).

## Exports e paginação

- As **exportações** contêm os metadados que correspondem exatamente aos filtros atuais; eventuais textos exigem um direito de leitura explícito, e cada consulta é auditada. Exportar exige `events.read` e `exports.create`. Com `identity.reveal`, **Identidade na exportação** oferece **Aliases pseudonimizados**, o padrão, ou **Incluir as identidades reveladas ativas**, que acrescenta somente as identidades reveladas no momento. Essa informação aparece logo abaixo da tabela, não escondida em um aviso legal.
- A **paginação** é numerada (primeira e última páginas sempre alcançáveis, reticências nos saltos) com um seletor de tamanho de página no alto à direita e a contagem total dos resultados. A zero resultado, a tela propõe alargar o período ou retirar um filtro.

![Milvago - Exports e paginação](/img/docs/en/monitoring-conversations-07.png)

:::enterprise

O filtro e a coluna de **sensibilidade dos usos** são reservados à Enterprise: a Community nunca os exibe, nem no registro nem no mapa. Na Enterprise, um evento sensível recebe um badge âmbar, e os conteúdos mascarados trazem os rótulos das regras de mascaramento que os detectaram. Escolha as categorias em [Shadow AI](../administration/shadow-ai.md#usage-sensitivity).

:::

## Decisões DLP

Um selo DLP conta eventos com evidência de regras. O detalhe mostra nome, identificador e revisão históricos, modo, consequência e resultado. Preparação, transmissão observada, cancelamento, bloqueio e detecção após envio são distintos. Uma tentativa bloqueada pode ficar isolada. Filtros também valem para visualizações e exportações. Eventos antigos sem evidência continuam sem atribuição; metadados não concedem leitura do texto. Consulte [Data Loss Prevention](../administration/data-loss-prevention.md).

Quando as consultas históricas estão ativadas, o espaço abaixo desta visualização prepara metadados de eventos Shadow AI de períodos maiores. Ele usa datas UTC e busca literal próprias; não reutiliza os filtros das conversas. Consulte [Consultas históricas](../administration/audit.md) para conhecer limites, expiração e permissões.
