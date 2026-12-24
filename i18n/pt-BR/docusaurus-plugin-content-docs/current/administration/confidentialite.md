---
sidebar_position: 4
title: Privacidade
---

# Privacidade

## Acessar a tela

Na barra lateral, clique em **Administração** > **Privacidade**. Você precisa de `privacy.read` para ver as configurações e de `privacy.manage` para alterá-las. A rotação de aliases exige `identity.rotate`.

1. Altere as configurações necessárias.
2. Informe um motivo de pelo menos 8 caracteres.
3. Clique em **Salvar** e conclua a verificação MFA se ela for solicitada.
4. Ao voltar ao console, verifique se os novos valores são exibidos; eles são aplicados sem preencher os campos novamente.

A tela Privacidade responde à pergunta "**até onde a plataforma identifica as pessoas**". Ela configura a pseudonimização por padrão, a agregação dos relatórios, a retenção dos vínculos de identidade e os compartilhamentos com o editor. O acesso exige `privacy.read` ("Ver privacidade") ou `identity.rotate` ("Renovar aliases"); as alterações exigem `privacy.manage` ("Gerenciar privacidade").

Toda alteração exige um **motivo escrito** de no mínimo 8 caracteres — "Este motivo fica registrado no log de auditoria." — e uma **autenticação de duplo fator recente**: na falta dela, o servidor recusa e o console redireciona para a verificação, e então aplica a alteração ao voltar, sem exigir que ela seja redigitada.

![Milvago - Acessar a tela](/img/docs/en/administration-confidentialite-01.png)

## Os ajustes

- **Pseudonimização por padrão** — exibe por padrão um alias nas visualizações individuais. Uma revelação de identidade autorizada ainda pode ocorrer.
- **Somente relatórios agregados** — ativa o modo de relatórios agregados e desativa o acesso individual aos usos.
- **Limite de agregação** — de 1 a 100: grupos de relatório abaixo do limite de pessoas distintas são ocultos.
- **Retenção dos vínculos de identidade (dias)** — de 7 a 1095 dias para a associação entre pessoa e eventos; depois disso, revelar a identidade é impossível.
- **Justificativa de retenção prolongada** — justifica a retenção de eventos configurada em Configurações acima de 180 dias. É exigida acima dessa duração e não a altera.
- **Atributo OIDC da equipe** — o nome exato do atributo OIDC da equipe, não um nome de equipe; ele distribui os relatórios.

O vínculo entre a pessoa e seus eventos expira independentemente da retenção dos eventos. Os metadados permanecem disponíveis até o fim do prazo definido para a organização. Os textos seguem o prazo de retenção da coleta; ampliá-lo não restaura informações já excluídas.

:::enterprise

**Aplicar às organizações filhas** — uma organização principal pode impor às suas descendentes apenas a pseudonimização, o modo agregado, o limite e a retenção dos vínculos de identidade. Os compartilhamentos e a rotação de aliases permanecem próprios de cada organização. Os campos impostos ficam bloqueados nas organizações filhas.

:::

![Milvago - Os ajustes](/img/docs/en/administration-confidentialite-02.png)

## Renovar os aliases

Um alias relaciona os eventos da mesma pessoa sem mostrar seu nome. A rotação altera os aliases da **organização selecionada**, por exemplo após o compartilhamento de uma exportação pseudonimizada. Ela não se propaga às organizações filhas nem exclui os eventos.

A **rotação de aliases** recalcula os pseudônimos de todas as pessoas e revoga as revelações de identidade ativas. Ela exige `identity.rotate`, um motivo escrito e um segundo fator recente, e porta o próprio aviso dela: "Recalcular os aliases e revogar as revelações ativas. A rotação não garante o anonimato; os dados já exportados e as correlações continuam possíveis." A confirmação lê "Aliases recalculados: N. Revelações ativas revogadas."

## O levantamento de identidade, em outras partes do console

A rotação é apenas um lado do equilíbrio: uma pessoa com `identity.reveal` pode mostrar uma identidade por 15 minutos a partir do detalhe de um evento. O motivo é obrigatório e a ação é auditada. Depois que o vínculo de identidade expira, a identidade não pode mais ser revelada. Veja [Revelar uma identidade](../monitoring/conversations.md#reveal-an-identity).

## Dados compartilhados com o editor

O painel **Dados compartilhados com o editor** é visível com `privacy.read` e editável com `privacy.manage`. Cada escolha é separada:

- **Importar automaticamente o catálogo do editor** — importa o catálogo assinado se houver uma conexão configurada. Essa opção aparece somente para a organização raiz e vale para toda a instância. Ela não envia telemetria por si só.
- **Compartilhar a saúde dos detectores** — consentimento próprio da organização que compartilha o estado agregado dos detectores por fornecedor e revisão, sem texto das conversas.
- **Compartilhar as contagens do parque** — consentimento próprio da organização que compartilha duas contagens distintas: os dispositivos inscritos, e os dispositivos ativos nos últimos 30 dias, sem nomes de dispositivos.

As prévias e os estados são reservados ao proprietário da instância.

Consulte [Conectar ao serviço do editor](../avance/service-editeur.md) para configurar o servidor.

## Antes de ativar o cofre das organizações

Faça uma cópia de segurança do banco de dados e teste a restauração em um ambiente isolado. Pare os serviços de versões anteriores que podem gravar no banco. Use o gerenciador de segredos para fornecer o mesmo valor de `MILVAGO_VAULT_KEY` ao serviço de migração e a todos os processos do servidor. Gere 32 bytes aleatórios, codifique-os em Base64 e guarde uma cópia separada. Nunca reutilize uma chave de implantação ou de conteúdo.

Reserve a chave de encapsulamento para o cofre. Use chaves distintas para as assinaturas, os relatórios históricos e o registro de recuperação. Antes de retirar uma chave de conteúdo antiga, verifique o prazo de retenção dos dados privados de descoberta e teste o backup mais antigo que ainda precisa manter. O contador de rotação por si só não confirma que todos os dados retidos podem ser lidos sem essa chave.

Após a ativação, o servidor não inicia se a chave de proteção estiver ausente ou incorreta. Nesse caso, restaure o segredo original e verifique as permissões de acesso antes de reiniciar os serviços. Mantenha as chaves antigas para a migração e a restauração de cópias anteriores.

## Renovar a chave de criptografia do conteúdo

O painel **Chave de criptografia do conteúdo** aparece quando o servidor usa o cofre por organização e você tem a permissão `settings.manage`. Confira a organização selecionada e a versão da chave. A rotação preserva a chave de implantação, os aliases e os dispositivos cadastrados.

1. Verifique se é possível restaurar o banco de dados e a cópia separada da chave de encapsulamento.
2. Informe um motivo com pelo menos oito caracteres. Clique em **Renovar a chave de conteúdo**. O servidor exige uma verificação por MFA feita há menos de cinco minutos e registra o motivo no log de auditoria.
3. Atualize o painel. O servidor usa a nova chave imediatamente para gravações e criptografa novamente os valores existentes em lotes. O contador indica quantos valores foram alterados durante a rotação. Aguarde o fim do processo para renovar a chave novamente.

No Community e no Enterprise, se os dados privados de descoberta ainda usarem uma chave anterior, execute novamente o serviço de migração do servidor com a mesma chave de encapsulamento e as chaves de conteúdo originais. O serviço retoma o processo após o último lote confirmado. Mantenha as permissões da conta da aplicação no banco de dados. Após o próximo ciclo de manutenção, atualize o painel e verifique se o processamento terminou. Se reduziu o prazo de retenção, confira se a limpeza agendada processou as observações antigas antes de retirar qualquer chave.

Se não houver progresso por dez minutos, consulte os logs de manutenção e do banco de dados. Guarde as chaves anteriores. A restauração exige o banco de dados, a chave de encapsulamento correspondente e as chaves de conteúdo antigas que foram usadas. Se perder a chave de encapsulamento, uma nova não permitirá recuperar o conteúdo.
