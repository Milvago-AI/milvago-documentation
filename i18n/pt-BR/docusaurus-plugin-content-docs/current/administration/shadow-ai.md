---
sidebar_position: 3
title: Shadow AI
---

# Shadow AI

**Dados e proteção** reúne coleta, inscrição e gestão antes de **Acesso às ferramentas de IA**. Mudar de tópico preserva o rascunho.

## Acessar a tela

Abra **Administração → Shadow AI** com `policy.read`; as alterações exigem `policy.manage`. Escolha uma seção, altere os campos e clique em **Salvar as alterações**. Mudar de seção conserva o rascunho; salvar aplica todas as suas mudanças. A descoberta de plataformas tem sua própria ação de salvamento.

Esta tela administra inscrição, coleta e acesso a serviços de IA. Expressões protegidas, arquivos, mascaramento, substituição são configurados em [Data Loss Prevention](data-loss-prevention.md).

Políticas salvas são assinadas e versionadas. As instalações recebem a nova revisão ao sincronizar; configuração salva e disponibilidade efetiva são estados distintos.

## As seções

| Grupo | Tópico | Finalidade |
| --- | --- | --- |
| **Dados e proteção** | **Inscrição e coleta** | Quais dispositivos podem reportar e o que é coletado |
| | **Sensibilidade dos usos** (Enterprise) | Quais dados detectados marcam um uso como sensível |
| | **Plataformas de IA** | Plataformas nomeadas na Descoberta e, na Enterprise, bloqueio de plataformas |
| | **Governança de IA** | [Autorizações por dispositivo](ai-governance.md); exige `governance.read` |
| **Acesso às ferramentas de IA** | **Sites** | Observar, bloquear ou redirecionar os serviços cobertos |
| | **Aplicativos instalados** (Enterprise) | Observar ou filtrar aplicativos de IA nativos |
| | **Extensões do navegador** (Enterprise) | [Bloquear extensões de IA do navegador](extensions-navigateur.md) |
| | **Controles de modelos** (Enterprise) | Permitir ou negar modelos |

Para escolher entre esses controles, consulte [Controlar o acesso à IA](controle-acces-ia.md).

## Inscrição e coleta

### Aprovação de dispositivos

"Escolha como uma nova instalação recebe permissão para reportar." Três modos:

- **Aprovação manual** — cada dispositivo instalado aparece como pendente e não reporta nada até ser aprovado em Dispositivos.
- **Aprovação automática** — o dispositivo reporta desde a inscrição.
- **Redes e domínios autorizados** — uma lista de regras, até 50 (**Adicionar uma regra** / **Excluir a regra**). Cada regra leva uma **Rede (CIDR)** obrigatória e um **Domínio da máquina (opcional)**. Um dispositivo é aprovado automaticamente quando seu endereço de conexão, como constatado pelo servidor, está na rede de uma regra e, quando a regra indica um domínio, a máquina declarou esse domínio na inscrição.

  Uma solicitação recebida atrás de um proxy reverso, um Ingress ou um Gateway — que carrega um cabeçalho `Forwarded`, `X-Forwarded-For` ou `X-Real-IP` — nunca é aprovada por rede: o dispositivo aguarda a aprovação manual em Dispositivos. Atrás de tal intermediário, use a aprovação manual ou a aprovação automática.

  Domínios declarados: domínio DNS do Active Directory (Windows ingressado em um AD), identificador de tenant do Entra ID (Windows ingressado no Entra) ou realm Kerberos do Linux (`realm join`, `default_realm` de `/etc/krb5.conf`). A comparação é exata e insensível a maiúsculas/minúsculas, sem correspondência parcial nem de sufixo.

  Um domínio nunca aprova sozinho: uma regra sempre exige um CIDR, pois o domínio é declarado pela própria máquina e o servidor não pode verificá-lo — alguém com o instalador da organização em uma máquina fora do parque poderia declarar qualquer domínio. As regras escritas antes desta versão (lista simples de redes) continuam funcionando como regras sem domínio. Agentes anteriores à versão 0.5.45 não declaram nenhum domínio: só as regras sem domínio podem aprová-los.

Esta seção só existe no nível da organização: nem um grupo, nem um dispositivo redefinem a inscrição.

### Coleta no navegador

- **Ativar a coleta** — os usos no navegador. Os dispositivos param de coletar dados quando recebem a política atualizada.
- **Reter o texto das solicitações e das respostas** — "Desativado por padrão. Ativar exige um segundo fator verificado há instantes, nunca uma chave de API. Ler exige uma permissão separada." O console então redireciona para a verificação do segundo fator e reaplica a alteração ao retornar. A retenção dos textos é limitada por "Retenção do texto (dias)", de 1 a 1095. Desativar o conteúdo interrompe as novas coletas e remove o texto em fila na próxima atualização da política; ele não apaga os metadados já recebidos.
- **Reter os nomes dos arquivos enviados** — "Apenas nomes, nunca conteúdos." Eles são coletados onde um arquivo realmente entra no compositor — seleção, arraste, colagem; um arquivo adicionado por um caminho que a página não expõe permanece invisível.
- **Valores reexibidos nas respostas da IA (horas)** — quando uma regra mascara um valor antes do envio, a IA recebe um rótulo como `[IBAN]`. Quando a resposta termina, a pessoa volta a ver o próprio valor, destacado, no lugar do rótulo. Ao passar o cursor, uma mensagem explica que a Milvago protegeu a informação e oferece **Copiar o valor**. O valor fica na memória do navegador, por 24 horas no máximo, e é apagado quando ele é fechado; nunca é enviado à IA nem à Milvago. Defina uma duração menor, ou 0 para desativar esse recurso. Essa configuração segue a herança habitual: organização, grupo e dispositivo. O botão de cópia do site continua copiando o rótulo.

A retenção de textos é calculada a partir da data do evento. Um evento recebido com atraso pode ser aceito como metadados mesmo que seu texto já tenha expirado.

Se você desativar a coleta do navegador enquanto um dispositivo estiver offline, o primeiro envio após a reconexão ainda poderá conter texto ou nomes de arquivos permitidos pela política anterior. Se a coleta ainda estiver suspensa, o servidor rejeita esse lote. O agente então remove o texto e os nomes dos arquivos da fila. Quando você reativa a coleta, o agente pode enviar os metadados pendentes sem precisar de um novo registro do dispositivo. Retomar a coleta não restaura o texto nem os nomes removidos.

Para suspender também o envio de eventos de DLP, abra **Data Loss Prevention**, desmarque **Registrar decisões DLP** e selecione **Salvar política**. Consulte os limites da fila em [Configuração do agente](../avance/agent-configuration.md).

A descrição da seção carrega o limite da edição: "O Community conecta a extensão à ponte Rust aberta. As conversas de aplicações locais continuam sendo um recurso Enterprise."

O botão **Purgar**, ao lado de **Reter o texto das solicitações e das respostas**, abre uma janela para escolher uma data limite e confirmar a exclusão permanente dos textos retidos anteriores a essa data. Está disponível com o direito de purgar conteúdos (`content.purge`, proprietário por padrão) e exige um segundo fator verificado recentemente. Os metadados dos eventos são mantidos.

## Sites

"O catálogo e os domínios autorizados vêm do servidor. Um serviço ativado não implica cobertura exaustiva da interface." Cada serviço coberto porta:

- uma chave de ativação;
- seus domínios, exibidos tal como o catálogo os declara;
- um **comportamento**: Observar, Bloquear, Redirecionar;
- em redirecionamento, um **destino do redirecionamento** obrigatório.

:::enterprise

O pacote Community constrói apenas os adaptadores ChatGPT e Claude: o catálogo de fábrica e a execução dele nunca nomeiam os outros serviços. A Enterprise cobre nove provedores — ChatGPT, Claude, Mistral Vibe, Copilot, Gemini, NotebookLM, DeepSeek, Perplexity, Grok.

### Controles de modelos

No Enterprise, abra a seção independente **Controles de modelos**, em **Acesso às ferramentas de IA**. "As restrições de serviço têm prioridade. Estas regras refinam os modelos permitidos ou negados em cada plataforma." Cada plataforma, por canal (Navegador ou Aplicação local), porta uma regra — "Nenhuma restrição", "Permitir todos, exceto os listados", "Negar todos, exceto os listados" — e, quando for o caso, uma lista de até 100 identificadores de modelos, um por linha. "Os modelos Unknown ou Auto não verificáveis são bloqueados enquanto houver uma restrição ativa."

Com a extensão Enterprise atualizada para Chrome e Firefox gerenciados, bloquear `example-pro` também bloqueia `EXAMPLE-PRO`, `example-pro-latest`, `example-pro-0613` e `example-pro-2026-12-21`. Um sufixo formado por dígitos e hífens deve conter pelo menos um dígito. Para bloquear `example-pro-mini`, adicione-o separadamente. A lista de modelos permitidos exige uma correspondência exata, inclusive quanto a maiúsculas e minúsculas.

Para o Gemini em um navegador Chromium ou Firefox gerenciado, digite exatamente `gemini-auto` na lista de modelos permitidos para autorizar a seleção automática ou na lista de modelos bloqueados para impedi-la. Com esse identificador, o Gemini escolhe o modelo que responde. Para exigir um modelo específico, inclua apenas os identificadores aprovados na lista de modelos permitidos. Se a seleção automática não estiver na lista, ela será bloqueada enquanto a restrição estiver ativa.

Uma tabela "Status aplicado nos dispositivos" recenseia, por dispositivo e plataforma, o estado (Requer atualização, Pendente, Aplicada, Indisponível), a revisão esperada e o motivo eventual: "As regras salvas continuam distintas das revisões efetivamente aplicadas." O dispositivo aparece ali com o nome real para quem possui `devices.read` fora da consulta somente agregada; os demais leitores veem o alias do dispositivo. Em consulta somente agregada, a tabela conta apenas os dispositivos por plataforma, canal e estado, sem designar um dispositivo. A observação do nome do modelo que respondeu permanece aberta às duas edições; a decisão de autorizar ou negar um modelo é Enterprise.

Use **Próximo** e **Anterior** para consultar outros dispositivos. Uma página sem restrições de modelo descreve apenas os dispositivos dessa página. Na consulta somente agregada, as contagens abrangem toda a frota antes da aplicação do limite de privacidade.

O confinamento em nível de sistema (WFP no Windows, SELinux no Linux) cobre apenas os executáveis registrados em seu caminho de instalação. Uma cópia do executável colocada em outro local não é confinada.

:::


## Sensibilidade dos usos {/* #usage-sensitivity */}

:::enterprise

Escolha as categorias detectadas que marcam um evento como sensível em Conversas, na Cartografia e nas exportações.

1. Em **Sensibilidade dos usos no navegador**, marque as categorias para os sites de IA.
2. Em **Sensibilidade das aplicações locais**, marque as dos aplicativos instalados.
3. Para usar **Dados médicos**, informe suas palavras em **Termos médicos**: um termo por linha, no máximo 100, com 60 caracteres cada. Uma lista vazia não detecta nada.
4. Selecione **Salvar as alterações**.

![Milvago - Sensibilidade dos usos](/img/docs/pt-BR/administration-shadow-ai-07.png)

Esta configuração apenas classifica: não bloqueia nem mascara nada. Para proteger os dados, use [Data Loss Prevention](data-loss-prevention.md). A alteração vale para os eventos recebidos depois; os anteriores mantêm a classificação. Um grupo ou um dispositivo pode ter sua própria escolha.

:::

## Plataformas de IA

No Community, uma breve mensagem abaixo da explicação da detecção de presença informa: “Com o Milvago Enterprise, você pode bloquear o acesso às URLs dessas plataformas de IA.”

Esta seção se configura **no nível da organização**: é nele que a Descoberta é consultada e que se escolhem as plataformas que ela pode nomear. Ela reúne estes ajustes distintos:

- **Descobrir domínios candidatos** — "Quando ativada, a descoberta inspeciona localmente a estrutura das solicitações em memória, sem armazená-las." O interruptor grava nas configurações de privacidade: ele exige `privacy.manage`, um MFA recente e um motivo escrito de no mínimo 8 caracteres, conservado no registro de auditoria. Por padrão, fica desativado e a tela Descoberta permanece vazia com o aviso que remete para cá.
- **A lista de plataformas conhecidas** — agrupadas por categoria (Assistentes gerais, Assistentes de programação, Agregadores de múltiplos modelos…), com busca e a contagem "Plataformas: N · ocultas da Descoberta: N". Desmarcar uma plataforma a **oculta da Descoberta**: "Apenas presença: estas plataformas são reportadas como acessadas, e nada é lido de suas páginas. Ocultar uma mantém o registro das visitas e a remove de Descoberta; exibi-la novamente traz o histórico de volta." O ocultamento não atravessa o catálogo assinado: é uma escolha de leitura, não uma mudança de detecção, e ele não produz nenhuma nova revisão de política.
- **Bloquear** (Enterprise) — impede que uma plataforma listada abra nos navegadores dos dispositivos da organização. Vale sem **Salvar as alterações**. Veja [Bloquear uma plataforma de IA](controle-acces-ia.md#block-an-ai-platform).

Uma plataforma que a edição já captura jamais aparece na lista: o servidor envia apenas o que esta edição não captura por inteiro, e uma plataforma capturada não pode alcançar a Descoberta.


## Operações

Sob a bandeira de diagnóstico da instância, a seção "Atualizações e dispositivos piloto" configura as **atualizações assinadas**: ativação, percentual do parque piloto, identificadores dos dispositivos piloto, versões pausadas. Sem uma cadeia de entrega assinada anunciada, a chave fica inerte com o aviso "Nenhuma cadeia de entrega de atualizações assinadas é reportada como operacional." A desativação porta o próprio aviso dela: "Os agentes permanecem na versão instalada, inclusive quando uma correção de segurança é publicada."

Um bloco "Status informado pelo servidor" mostra o estado anunciado e as versões assinadas disponíveis.

## Herança e exceções

A política se lê em cascata: **organização → grupo de dispositivos → dispositivo**. No nível da organização, cada seção pode ser **imposta** aos descendentes que herdam; um grupo ou um dispositivo pode se excetuar seção por seção, a exceção mais próxima do dispositivo prevalece. Veja [Herança da configuração](../introduction/heritage-configuration.md), [Grupos de dispositivos](../fleet/groupes.md) e [Dispositivos](../fleet/postes.md).

:::enterprise

[Bloqueio de extensões do navegador (Enterprise)](extensions-navigateur.md).

:::

Para autorizações por dispositivo, revisões e exceções, consulte [Autorizações de IA e NIST](../administration/ai-governance.md). **Localizações** agrupa observações por dispositivo; **Evidências** explica o reconhecimento e permite filtrar pela localização.
