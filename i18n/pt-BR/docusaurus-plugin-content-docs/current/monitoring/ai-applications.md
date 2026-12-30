---
sidebar_position: 4
title: Inventário de IA
---

# Inventário de IA

Os contadores de presença web e seu detalhamento por dispositivo abrangem os últimos **31 dias no máximo**, ou a retenção de eventos da organização quando menor. A tela distingue essa janela da retenção de armazenamento. O software local descreve o estado atual. Isso não reduz a retenção nem exclui observações anteriores.

Para selecionar um período de observação ou consultar dados anteriores retidos, escolha **Nova solicitação histórica**. O formulário abre sem enviar uma tarefa; selecione o período e prepare os resultados explicitamente. A disponibilidade depende das suas permissões e da configuração de solicitações históricas da instância. As listas interativas de eventos e conversas aceitam períodos de até 31 dias; períodos maiores retornam `async_required`. Os detalhes identificados continuam acessíveis conforme sua retenção e suas permissões.

Esta tela mostra os softwares e serviços de IA dos seus dispositivos: ferramentas de orquestração de agentes, aplicativos e motores de inferência. Consulte as evidências e suas datas e decida se o software ou serviço é autorizado na sua organização.

Abra **Monitoramento > Inventário de IA**. A descoberta local está disponível na Community e Enterprise com `discovery.read`. Dispositivos, ambientes e evidências individuais também exigem `devices.read` e uma política de privacidade que permita consulta individual.

## Pesquisa e filtros

Detalhes de ambientes e destinos de fornecedores locais também exigem `devices.read`. Sem essa permissão, a pesquisa global os ignora e o filtro de ambiente fica indisponível; serviços web mantêm a permissão independente `policy.manage`. Com `identity=aliases`, detalhes de ambientes e destinos locais são excluídos da pesquisa para impedir a descoberta indireta do nome real de um dispositivo.

Software e serviços web compartilham uma lista e a mesma barra de pesquisa de Conversas e Codificação agêntica. **Enter** aplica a consulta. **Adicionar filtro**, à direita, também atualiza a consulta. Limpar a pesquisa aplica imediatamente.

Sem prefixo, o Milvago pesquisa em todos os metadados disponíveis do inventário: nomes e identificadores de aplicações, domínios, fornecedor, tipo, ambiente, fonte, estado da observação e revisão técnica. Inclui nomes de dispositivos com `devices.read`. Não pesquisa conteúdo de conversas nem evidências brutas.

| Prefixo | Pesquisa |
| --- | --- |
| `app:` | Nome ou identificador da aplicação; nome ou domínio do serviço web. |
| `service:` | Domínio observado ou destino de fornecedor atribuível. |
| `device:` | Nome real do dispositivo, com `devices.read`. |
| `vendor:` | Fornecedor registrado nos metadados disponíveis do catálogo. |
| `type:` | `software` ou `web`. |
| `environment:` | Escopo, nome, tipo ou imagem disponível do ambiente; `browser` para a web. |
| `source:` | Fonte de reconhecimento, identificador de assinatura ou método de inventário nativo; `presence` ou `candidate` para a web. |
| `state:` | Estado da observação, classificação do candidato ou revisão técnica da aplicação local. |

Todos os campos aceitam expressões regulares sem distinguir maiúsculas. Um valor parcial basta: `service:gemini` encontra domínios que contêm “gemini”. Use `service:gemini|gpt` para alternativas, `device:^LT-COM` para um prefixo de nome ou `app:(claude|cursor) environment:host|wsl` para combinar campos. Valores repetidos de um campo são alternativas; campos diferentes devem corresponder à mesma observação.

O filtro e o total são calculados antes da paginação no servidor, em todas as fontes autorizadas. **Próximo** mantém a consulta; alterá-la retorna à primeira página. O inventário não tem uma restrição automática de 24 horas.

Metadados ausentes permanecem desconhecidos: `vendor:` não encontra um fornecedor não registrado. Na Community, contadores de domínios candidatos não têm atribuição a dispositivos e não correspondem a `device:`. A Enterprise pode pesquisar nos relatórios candidatos retidos por 30 dias; contagens anteriores permanecem sem atribuição. Ambas as edições atribuem plataformas conhecidas a dispositivos. Domínios silenciados e serviços já cobertos pela edição continuam excluídos da descoberta web.

As expressões têm limites. Antecipações, referências anteriores, caracteres de controle e repetições excessivas são rejeitados. Uma consulta que exceda o tempo permitido retorna um erro em vez de resultados parciais. Restrinja a pesquisa e tente novamente.

## Interpretar as observações

Um relatório pode abranger apenas parte do inventário. Quando o servidor aceita um relatório, ele retira do inventário desse dispositivo as observações com mais de 48 horas. Um aplicativo recém-desinstalado pode continuar visível. Se o dispositivo estiver offline, verifique a data do último relatório antes de interpretar a lista.

Em uma instância grande, a lista pode exibir inicialmente **Preparando o inventário**. Deixe a tela aberta: os resultados aparecem automaticamente ao concluir a preparação. Esse estado não significa ausência de observações nem descoberta desativada.

Pesquise uma aplicação e abra seu painel lateral. A evidência e o estado de análise respondem a perguntas diferentes:

| Observação | O que estabelece |
| --- | --- |
| Indício de presença | Um nome, imagem ou outro metadado corresponde a uma assinatura. |
| Instalado | Um registro de instalação corresponde ao catálogo. |
| Execução observada | Um processo correspondente a uma assinatura foi observado na data indicada. |
| Interface reconhecida | Uma interface HTTP acessível corresponde a uma assinatura. |
| Conexão com um provedor observada | Metadados de rede indicam um destino de provedor conhecido, dentro do escopo exibido. |
| Domínio do provedor consultado | O dispositivo solicitou um domínio de provedor do catálogo. Isso não comprova uma resposta DNS bem-sucedida, uma conexão nem uma aplicação convidada. |

O nome de uma imagem não comprova execução. Uma conexão com OpenAI não identifica OpenClaw nem Hermes. Assinaturas podem ser imitadas ou gerar falsos positivos: examine a fonte e a data. **A analisar**, **Autorizado**, **Não autorizado** e **Falso positivo** são decisões de análise, não regras de bloqueio automático.

**Ambientes** reúne dispositivos, VMs, distribuições WSL, mecanismos de contêineres, contêineres e endpoints. Mostra nomes e endereços quando disponíveis. Abra um ambiente para consultar suas relações; use **Próximo** para continuar. **Atividade** apresenta mudanças e observações de provedores. **Visibilidade** indica fontes disponíveis e falhas de acesso. Observações ausentes, parciais ou antigas nunca comprovam ausência.

Em **Atividade**, selecione um evento para abrir seus detalhes no painel à direita mantendo a lista visível. O painel mostra o dispositivo, o escopo da observação e a data do evento acima das evidências disponíveis.

Aplique `type:web` na mesma lista para consultar a [descoberta web](./discovery.md), com `policy.manage`. Conversas detalhadas mantêm suas próprias telas.

Na Enterprise, os registros do inventário existente alimentam esta mesma lista se você também tiver `events.read`. Um software em um dispositivo é contado uma única vez, mesmo quando várias fontes o observam. Os métodos de reconhecimento, a primeira observação, o fornecedor e a classificação de risco do catálogo continuam disponíveis no painel lateral. Esses indícios de presença complementam as evidências mais precisas sem substituí-las. O monitoramento das ferramentas nativas e suas conversas são mantidos.

No painel de um ambiente, **Solicitar uma coleta** solicita uma coleta limitada às fontes já aprovadas. O dispositivo precisa buscar sua política antes de começar. Acompanhe a solicitação em **Visibilidade > Solicitações de coleta**; com `discovery.run`, use **Cancelar coleta** enquanto estiver aguardando ou em andamento. O cancelamento não remove as evidências já recebidas. Uma solicitação expirada significa que o dispositivo não terminou no prazo, não que não exista IA.

Se uma fonte ficar indisponível, observações anteriores podem continuar visíveis. Verifique a data e o estado da fonte antes de considerá-las atividade atual.

Abra uma VM, uma distribuição WSL, um mecanismo de contêineres ou um contêiner em **Ambientes** e escolha **Verificar a visibilidade do dispositivo** ou a aba **Visibilidade do dispositivo**. Os estados das fontes são carregados apenas para esse dispositivo; **Próximo** mostra mais fontes. Esses estados descrevem o dispositivo e não certificam visibilidade completa dentro de cada convidado. Um canal de convidado indisponível pode deixar o software desconhecido mesmo quando a VM está listada.

## Exemplos de resultados

| Situação | Como interpretar o resultado |
| --- | --- |
| O Ollama usa outra porta em um dispositivo | O Milvago pode usar os processos e as portas realmente em escuta. A porta padrão não é seu único meio de reconhecer o serviço. |
| Um contêiner parado usa uma imagem OpenClaw | A imagem pode fornecer um indício de presença. Não comprova que o OpenClaw foi executado. |
| Uma VM expõe uma interface reconhecível | Uma interface acessível pode ser reconhecida quando a identificação HTTP está ativa. Atribuí-la a uma VM específica exige uma confirmação separada. |
| Uma VM não expõe interfaces e contata a OpenAI | Uma fonte de rede disponível pode revelar o destino do provedor. Essa observação sozinha não identifica OpenClaw, Hermes ou outro aplicativo dentro da VM. |

Os métodos de descoberta compatíveis não exigem instalar um agente Milvago dentro da VM. Ainda precisam de uma interface utilizável, acesso autorizado às ferramentas convidadas ou observações de rede atribuíveis. Se nenhum estiver disponível, o aplicativo dentro da VM permanece desconhecido.

## Ativar as fontes

Com `discovery.manage`, abra **Fontes de descoberta**. As fontes começam desativadas. Escolha fontes e intervalo, informe um motivo e salve com MFA recente. A política efetiva de coleta ainda pode impedir a coleta. A ativação afeta observações futuras.

| Fonte | O que você pode esperar |
| --- | --- |
| Dispositivo | Registros de instalação acessíveis, processos e serviços em escuta. Aplicativos portáteis podem não aparecer no inventário de instalações. |
| Contêineres | Nomes, imagens e serviços publicados; aplicativos em execução quando seus processos podem ser verificados. Inclui Docker Desktop e mecanismos compatíveis quando a API local está acessível. |
| VM / WSL | Ambientes visíveis para o software de virtualização instalado. Listar um ambiente não revela seus aplicativos. A leitura WSL depende de um coletor Windows compatível, uma distribuição já ativa, seu proprietário conectado e acessos convidados autorizados; consulte o guia de configuração local. |
| Ferramentas convidadas | Observações adicionais por ferramentas já disponíveis nas VMs compatíveis, com acesso autorizado configurado separadamente. |
| Identificação HTTP | Reconhecimento da interface pública de um aplicativo acessível. Uma interface protegida ou modificada pode continuar não identificada. |
| Destinos de rede | Observações de provedores quando a fonte está disponível. No Windows, o Milvago pode observar a busca pelo domínio de um provedor conhecido. Isso não comprova uma conexão nem identifica um aplicativo dentro de uma VM. Nenhum driver adicional é instalado. No Windows, essa observação de domínio se refere ao dispositivo; não permite atribuí-la a uma VM específica. |

A visão DNS do dispositivo não cobre toda a atividade DNS dos contêineres do Docker Desktop. Verifique separadamente a disponibilidade da fonte de contêineres; uma visão DNS do dispositivo vazia não comprova que os contêineres estejam inativos.

## Configurar ou ampliar a descoberta

Para os requisitos dos dispositivos, acesso aos contêineres e ferramentas convidadas, consulte [Configurar a descoberta local](../administration/discovery-setup.md). O acesso depende da conta usada pelo serviço Milvago: uma VM ou um contêiner no mesmo dispositivo não fica acessível automaticamente.

Use **Catálogo de reconhecimento** para adaptar o reconhecimento, validar uma assinatura e simular seu resultado antes de publicar. Consulte [Catálogo de reconhecimento](../administration/discovery-signatures.md) para o editor visual e os exemplos YAML.

Para automatizar consultas, consulte [API e MCP da descoberta](../avance/discovery-api.md). O MCP Enterprise permite leitura e simulação; não ativa fontes nem altera decisões de revisão.

## O que a descoberta transmite

Os relatórios contêm o aplicativo, ambiente, data da observação e evidências associadas. Não incluem prompts ou respostas de conversas, linhas de comando completas nem conteúdo das páginas HTTP reconhecidas. A coleta de conversas e o bloqueio têm configurações próprias; marcar um aplicativo como não autorizado aqui não os ativa.

Quando uma coleta ou avaliação atinge seu limite, os resultados são parciais. O Milvago mantém as observações positivas que consegue transmitir e não interpreta a parte não examinada como ausência. Em dispositivos com muitos pacotes Debian, coletas sucessivas examinam partes diferentes da lista dentro de um limite fixo. Consulte **Visibilidade** e as datas antes de decidir.

## Se nada aparecer

Verifique ativação, versão e acessos do agente, depois **Visibilidade** e a data da observação. Confira APIs de contêineres e canais do hipervisor. Um convidado sem ferramentas acessíveis, interface exposta ou observação de rede atribuível permanece desconhecido. Os relatórios levam metadados e referências de evidências, sem corpos HTTP, argumentos de negócio nem conversas. O reconhecimento por si só não oferece captura de conversas ou bloqueio.

Para autorizações por dispositivo, revisões e exceções, consulte [Autorizações de IA e NIST](../administration/ai-governance.md). **Localizações** agrupa observações por dispositivo; **Evidências** explica o reconhecimento e permite filtrar pela localização.
