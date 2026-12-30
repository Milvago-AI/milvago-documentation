---
sidebar_position: 6
title: Registro de auditoria
---

# Registro de auditoria

## Acessar a tela

Na barra lateral, clique em **Administração** > **Registro de auditoria**. Você precisa de `audit.read`.

1. Clique em **Atualizar**.
2. Verifique se a tabela recarrega ou informa que não há entradas visíveis.

O registro de auditoria responde à pergunta "**quem fez o quê**" na plataforma. Ele rastreia as ações de administração: mudança de função, remoção de acesso, modificação de política, exclusão de um dispositivo, rotação de uma chave, modificação da privacidade — esta última com o motivo escrito que a autorizou, mostrado na coluna **Motivo**.

O acesso exige a permissão `audit.read` — entre as funções integradas, apenas o Proprietário a possui; sem ela, a tela mostra "É necessário acesso de proprietário".

## A tabela

Selecione a organização afetada e atualize o registro. Ele exibe até 200 ações, da mais recente para a mais antiga. Compare **Data**, **Autor**, **Ação** e **Alvo**. A coluna **Motivo** mostra a justificativa por escrito quando houver, por exemplo, ao substituir um certificado. Uma ação mais antiga pode sair da lista e continuar armazenada.

| Ação | O que confirma |
| --- | --- |
| `deployment_key.rotate` | Criação ou substituição da chave de implantação |
| `deployment_key.revoke` | Revogação da chave de implantação |
| `device.revoked` | Revogação do dispositivo |
| `device.certificate.stage` | Certificado preparado para registro ou renovação. Verifique a ativação no mesmo dispositivo. |
| `device.certificate.recover` | Certificado de substituição emitido. Verifique se o dispositivo volta a se conectar. |
| `device.certificate.activate` | Certificado do dispositivo ativado no servidor. Verifique a próxima sincronização da política. |
| `privacy.content_key.rotated` | Ativação da nova chave de criptografia do conteúdo |
| `vault.discovery.rewrapped` | Migração de um lote de dados privados de descoberta |
| `vault.migration.complete` | Migração do cofre concluída para a versão da chave indicada em **Alvo** |

![Milvago - A tabela](/img/docs/en/administration-audit-01.png)

## Retenção do registro

As entradas de auditoria não podem ser editadas. O PostgreSQL também impede sua exclusão antes do prazo configurado, mesmo quando o solicitante fornece uma data de limpeza falsa. Excluir uma organização remove suas entradas de auditoria junto com seus outros dados.

A **retenção** é configurada em **Administração > Configurações > Organização**, de 730 a 1095 dias. O padrão continua sendo 730 dias. Qualquer redução exige um segundo fator recente e é registrada; o banco sempre impõe o mínimo de 730 dias. Aumentar o prazo não recupera entradas já excluídas. Consulte `audit_retention_days` na resposta de `GET /api/settings`.

## Consultas históricas

Quando o administrador ativa as consultas históricas, **Consultas históricas** aparece acima da tabela de auditoria e abaixo de Conversas. Os dados disponíveis dependem das permissões atuais: `audit.read` para registros de auditoria, ou `events.read` com acesso individual para metadados de eventos Shadow AI.

Se o histórico de saúde do detector também estiver ativado, **Consultas históricas** aparece abaixo de **Inventário de IA** para perfis com `policy.manage` e acesso individual. A seção mostra relatórios retidos e contadores dos provedores selecionados. O conteúdo das mensagens, as identidades pessoais e os domínios candidatos ficam fora desses resultados.

Se o histórico DLP estiver ativado, escolha **Decisões DLP** em **Consultas históricas**, abaixo de **Conversas**. São necessários `events.read` e acesso individual. Filtre por dispositivo, evento, canal, ação, transmissão, regra, modo, consequência ou resultado. Os filtros de regra devem corresponder à mesma decisão. Expanda o contador de decisões para ver a revisão registrada da regra e o resultado. O texto inspecionado e as identidades pessoais ficam fora dos resultados. Se uma página for grande demais, use filtros mais específicos.

Com o histórico DLP ativado, o registro interativo (`GET /api/dlp/decisions`) abrange até os últimos 31 dias dentro da retenção. Use uma consulta histórica para decisões anteriores. Se uma resposta da API incluir `next_cursor`, continue com `before` mesmo que a página não contenha resultados.

Se o histórico de descoberta estiver ativado, escolha **Eventos de descoberta** em **Consultas históricas**, abaixo de **Inventário de IA**. São necessários `discovery.read` e `devices.read`, além de acesso individual. Você pode filtrar por aplicativo, escopo, entidade, dispositivo ou tipo de evento. A página exibe metadados e identificadores retidos. Evidências brutas e nomes de dispositivos descriptografados ficam de fora.

Se o histórico de inventário estiver ativado, escolha **Inventário de IA** no mesmo painel. São necessários `policy.manage`, `discovery.read` e `devices.read`, além de acesso individual. Escolha um intervalo em UTC que comece na data de disponibilidade exibida ou depois. Os resultados distinguem serviços Web de aplicativos nativos e mostram dispositivos distintos, instâncias nativas, estados observados e primeiras e últimas observações. Um filtro por provedor seleciona apenas serviços Web. No Enterprise, observações adicionais de ferramentas exigem `events.read`. O histórico não pode reconstruir observações que nunca foram coletadas ou que foram apagadas.

Se o histórico de conversas estiver ativado, escolha **Conversas** abaixo da visualização de conversas. São necessários `events.read` e acesso individual. Filtre por identificador do provedor, UUID do dispositivo, nome ou alias do dispositivo, tipo de mensagem, ferramenta, modelo, ação ou presença de anexos. O Enterprise também permite filtrar a sensibilidade de uso. Insira um valor por linha: os valores de um campo são alternativas e campos diferentes são combinados. Marque **Expressão regular** ao lado de um campo para usar expressões estendidas sem distinguir maiúsculas, com até 20 padrões de 200 bytes por campo. Use `unknown` para modelos sem nome. As expressões de dispositivo correspondem aos UUIDs. O filtro de anexos se aplica a cada registro, sem manter todas as mensagens de uma conversa. Os filtros por UUID de pessoa continuam disponíveis com acesso a identidades. A pesquisa literal de metadados inclui provedor, ferramenta, modelo, nomes de dispositivo acessíveis e aliases públicos. Para pesquisar todos os metadados acessíveis, marque **Expressão regular** ao lado de **Pesquisa de metadados**. Informe um padrão de até 100 bytes, sem diferenciar maiúsculas. Ele também pesquisa identificadores de evento e dispositivo, atribuição pública, rótulos, presença de anexos e regra, modo, consequência e resultado DLP. Cada campo é pesquisado separadamente: as âncoras se aplicam a cada valor. Os demais filtros selecionados continuam ativos. Textos de mensagens e nomes de identidade protegidos ficam excluídos. Uma seleção preparada fica indisponível se expirar uma associação de identidade ou decisão DLP necessária à seleção. Prepare outra solicitação para atualizá-la. Ao abrir detalhes protegidos, os critérios originais são verificados novamente com os metadados atuais e o nome de dispositivo acessível naquele momento.

**Atribuição** pesquisa os identificadores pseudônimos usados na visualização interativa. Informe um identificador pseudônimo de pessoa, um identificador de conta do sistema `os:` ou `unknown`, uma alternativa por linha; habilite explicitamente as expressões regulares. Essa pesquisa de metadados não habilita a abertura de nomes. Os filtros de pessoas reveladas e as identidades protegidas mantêm seus requisitos de autorização e verificação. Vínculos de identidade expirados são tratados como `unknown`. A seleção preparada permanece fixa: prepare outra solicitação para atualizá-la. Se uma associação identificada usada pela seleção expirar, o resultado fica indisponível. O histórico selecionado quando já era anônimo continua acessível dentro da retenção de dados. Os detalhes protegidos verificam novamente a atribuição atual ao abrir.

Os **critérios DLP** também filtram conversas históricas por identificador da regra, modo, consequência e resultado. Cada campo aceita um valor literal ou uma expressão de até 100 bytes. Todos os critérios DLP devem corresponder à mesma decisão retida. Os resultados preparados mantêm sua seleção; prepare outra solicitação para atualizar resultados DLP alterados. O texto protegido, as identidades e o detalhe DLP são verificados novamente ao abrir. Se a evidência correspondente expirar, o resultado fica indisponível; outra política sem relação não prolonga sua validade.

**Nome ou alias do dispositivo** pesquisa os nomes disponíveis ao seu perfil atual. Os valores literais correspondem ao nome completo, sem distinguir maiúsculas. Os nomes são resolvidos quando a solicitação é aceita: ela mantém essa seleção de dispositivos mesmo que um dispositivo seja renomeado depois. Prepare outra solicitação para atualizar a seleção. Se nenhum nome corresponder, os resultados serão vazios. A pesquisa por nome aceita até 10.000 registros de dispositivos mantidos na organização; use UUIDs de dispositivo se esse limite for excedido.

Abra um resultado pronto e clique na quantidade de mensagens. Elas são lidas da mais recente para a mais antiga, até 128 por vez; **Próxima página** continua e **Primeiras mensagens** retorna à primeira página. O texto protegido e as identidades são carregados separadamente por **Abrir texto** e **Abrir identidade**, se autorizados antes da preparação e ainda permitidos. Aplicam-se as regras de verificação, retenção e exibição temporária descritas abaixo. **Decisões DLP** abre o detalhe retido da mensagem, sem texto inspecionado. O detalhe desaparece em até 30 segundos. Se a evidência expirar, prepare outra consulta; uma decisão expirada não significa ausência de DLP.

1. Clique em **Nova consulta histórica** e escolha os dados a preparar.
2. Selecione as datas de início e fim em UTC. O início está incluído e o fim excluído. Uma consulta abrange no máximo 1.095 dias; ela não recupera dados apagados ou fora da retenção atual.
3. Para auditoria ou eventos Shadow AI, você pode informar uma busca literal. Para relatórios de saúde, você pode informar identificadores de provedores ou dispositivos separados por vírgulas. O período de saúde usa a data de recebimento dos relatórios pelo servidor, em UTC.
4. Clique em **Preparar resultados**. A consulta passa de **Na fila** a **Preparando**, e depois a **Pronto** ou **Falhou**. Você pode continuar usando a console durante o processamento.
5. Abra uma consulta pronta e clique em **Ler página**. Cada página verifica novamente as permissões e lê os registros acessíveis no momento. Os resultados podem mudar ou desaparecer após uma alteração de retenção, exclusão ou perda de acesso; não são um arquivo imutável.

Para a saúde do detector, abra **Provedores** em uma linha do resultado para consultar os contadores de navegações, prompts e respostas. Se uma página for grande demais, prepare uma consulta com menos provedores. Aumentar a retenção não recupera relatórios expirados.

Os resultados ficam disponíveis por 24 horas após a aceitação. Guarde o identificador e use **Abrir consulta** para reabrir sua própria consulta nesse período. A lista mostra apenas as consultas abertas nesta visita; mudar de conta ou organização a apaga. Um identificador não concede acesso aos resultados de outra conta.

**Cancelar consulta** interrompe o acesso aos resultados. A capacidade reservada é liberada após a limpeza em segundo plano, que pode demorar mais que o cancelamento. Se atingir o limite, aguarde a limpeza ou a expiração antes de tentar novamente.

## Consultar o texto retido dos eventos

Para eventos Shadow AI, selecione **Permitir consultar o texto retido** antes de preparar a consulta. Essa opção exige `content.read` na mesma organização e um segundo fator recente. Em um resultado pronto, clique em **Abrir texto** em uma solicitação ou resposta. No modo pseudônimo, a identidade associada também precisa ter uma autorização de revelação ativa. O texto ainda deve estar retido; preparar uma consulta não prolonga sua retenção.

O texto é carregado apenas ao ser aberto e exibido por no máximo 30 segundos, ou até você sair da janela. Abra-o novamente para verificar o acesso. Cada leitura bem-sucedida é auditada. Se outra verificação for necessária, use **Verificar em uma nova aba**, volte à aba original, clique em **Atualizar sessão** e tente novamente. Sua pesquisa permanece na aba original e não é salva para repetição automática.


## Identidades históricas e filtros por pessoa

Quando o histórico de identidades estiver disponível, selecione **Permitir abrir identidades retidas** em uma solicitação de eventos Shadow AI. São necessários `identity.reveal`, acesso individual e MFA recente. Uma lista opcional de UUIDs de pessoas limita a solicitação às associações retidas dessas pessoas. No modo pseudônimo, revele cada pessoa selecionada pelos controles habituais antes de preparar ou ler a solicitação.

As páginas contêm metadados de eventos. Clique em **Abrir identidade** para carregar separadamente o nome associado e a conta do sistema operacional. A identidade aparece por até 30 segundos e desaparece quando a janela perde o foco. Cada divulgação bem-sucedida é auditada. Associações expiradas continuam indisponíveis mesmo após o aumento da retenção; uma solicitação existente não preserva o direito de leitura.

A opção de identidade fica indisponível até o administrador instalar os controles necessários de retenção de identidades. Os identificadores de dispositivos continuam disponíveis nos metadados independentemente do acesso a identidades pessoais.
