---
sidebar_position: 2
title: Funções
---

# Funções

Abra **Administração → Funções** com `roles.read`. Consulte [Verificar as permissões efetivas](#check-effective-permissions) para saber o que uma pessoa pode de fato fazer. As regras de privacidade, a edição e a licença podem limitar ainda mais o acesso.

Somente um proprietário com sessão interativa e segundo fator verificado há menos de cinco minutos pode criar, editar ou excluir uma função. A mesma verificação protege mudanças de proprietário. As funções integradas são fixas. Reatribua os membros antes de excluir uma função.

## Criar uma função

Crie uma função vazia, duplique uma existente ou escolha um dos oito modelos. Ajuste as permissões, verifique os requisitos e compare antes de salvar. O modelo é um ponto de partida.

- **Usar um modelo** preenche um dos conjuntos abaixo.
- **Duplicar** copia uma função existente, inclusive as integradas.
- **Comparar com** mostra as diferenças em relação a outra função.
- **Também é necessário** lista as permissões das quais uma permissão selecionada depende.
- **Somente sessão interativa** marca uma permissão que uma chave de API nunca pode usar.

Se outra pessoa alterar a função, recarregue a página e confira as mudanças.

| Modelo | Permissões iniciais |
| --- | --- |
| Analista de segurança | `events.read`, `conversations.read`, `cartography.read`, `devices.read`, `discovery.read`, `dlp.decisions.read`, `history.query` |
| Responsável pela DLP | `dlp.read`, `dlp.manage`, `dlp.publish`, `dlp.decisions.read`, `devices.read`, `groups.read` |
| Encarregado de proteção de dados | `privacy.read`, `privacy.manage`, `retention.read`, `retention.manage`, `audit.read`, `reports.aggregate`, `identity.reveal`, `events.read`, `conversations.read` |
| Auditor | `audit.read`, `reports.aggregate`, `roles.read`, `history.query` |
| Técnico de TI | `devices.read`, `devices.enroll`, `devices.approve`, `devices.revoke`, `devices.assign_group`, `groups.read`, `groups.manage` |
| Responsável pela governança de IA | `devices.read`, `discovery.read`, `governance.read`, `governance.manage`, `ai.governance.approve` |
| Responsável pela implantação | `installers.download`, `deployment_keys.read` |
| Direção | `overview.read`, `reports.aggregate`, `reports.export` |

## Verificar as permissões efetivas {/* #check-effective-permissions */}

A função sozinha não diz tudo: na Enterprise, ela pode vir de uma organização pai.

- Para você, abra **Meu perfil** e selecione **Permissões efetivas**.
- Para outra pessoa, abra **Administração → Membros** e selecione **Permissões efetivas** na linha dela. Você precisa de `roles.read`, e a pessoa deve pertencer à organização atual.

O painel mostra a função, a organização indicada em **Herdado de**, quando for o caso, e as permissões. **MFA** marca uma permissão que também exige um segundo fator verificado recentemente.

![Milvago - Permissões efetivas](/img/docs/pt-BR/administration-roles-03.png)

## Permissões independentes

Para preparar um rascunho DLP, conceda `dlp.read` e `dlp.manage`. Para publicar uma versão salva, conceda `dlp.read` e `dlp.publish`. Exportar eventos exige `events.read` e `exports.create`. Exportar relatórios exige `reports.aggregate` e `reports.export`.

`apikeys.create` permite criar [chaves de API](../mon-profil/cles-api.md) pessoais. Cada solicitação se limita às permissões selecionadas que o criador mantém na organização. Uma chave não pode gerenciar funções. Pacotes com credenciais de implantação exigem `installers.download` e `deployment_keys.read`.

## Funções integradas

| Permissão | Ação | `owner` | `admin` | `viewer` | `reporter` |
| --- | --- | :---: | :---: | :---: | :---: |
| `ai.governance.approve` | Aprovar decisões de governança de IA | ✓ | — | — | — |
| `apikeys.audit` | Auditar chaves API | ✓ | — | — | — |
| `apikeys.create` | Criar chaves API pessoais | ✓ | ✓ | ✓ | ✓ |
| `apikeys.revoke` | Revogar chaves API dos membros | ✓ | — | — | — |
| `audit.read` | Registro de auditoria | ✓ | — | — | — |
| `cartography.read` | Ver cartografia | ✓ | ✓ | ✓ | — |
| `content.purge` | Expurgar os conteúdos retidos | ✓ | — | — | — |
| `content.read` | Ler os conteúdos | ✓ | ✓ | — | — |
| `conversations.read` | Ver conversas | ✓ | ✓ | ✓ | — |
| `deployment_keys.read` | Ver chaves de implantação | ✓ | ✓ | — | — |
| `deployment_keys.revoke` | Revogar chaves de implantação | ✓ | ✓ | — | — |
| `deployment_keys.rotate` | Renovar chaves de implantação | ✓ | ✓ | — | — |
| `devices.approve` | Aprovar dispositivos | ✓ | ✓ | — | — |
| `devices.assign_group` | Atribuir dispositivos a grupos | ✓ | ✓ | — | — |
| `devices.delete` | Excluir dispositivos | ✓ | ✓ | — | — |
| `devices.enroll` | Registrar dispositivos | ✓ | ✓ | — | — |
| `devices.read` | Ver os dispositivos | ✓ | ✓ | ✓ | — |
| `devices.revoke` | Revogar dispositivos | ✓ | ✓ | — | — |
| `discovery.catalog.manage` | Gerenciar assinaturas | ✓ | ✓ | — | — |
| `discovery.manage` | Gerenciar descoberta | ✓ | ✓ | — | — |
| `discovery.read` | Ver descoberta | ✓ | ✓ | ✓ | — |
| `discovery.run` | Iniciar descoberta | ✓ | ✓ | — | — |
| `dlp.decisions.read` | Ver decisões DLP | ✓ | ✓ | ✓ | — |
| `dlp.manage` | Preparar e simular DLP | ✓ | ✓ | — | — |
| `dlp.publish` | Publicar DLP | ✓ | ✓ | — | — |
| `dlp.read` | Ver DLP | ✓ | ✓ | — | — |
| `events.read` | Ver eventos | ✓ | ✓ | ✓ | — |
| `exports.create` | Exportar eventos | ✓ | ✓ | ✓ | — |
| `filters.share` | Compartilhar filtros | ✓ | ✓ | ✓ | — |
| `governance.manage` | Gerenciar governança de IA | ✓ | ✓ | — | — |
| `governance.read` | Ver governança de IA | ✓ | ✓ | — | — |
| `groups.manage` | Gerenciar grupos | ✓ | ✓ | — | — |
| `groups.read` | Ver grupos | ✓ | ✓ | ✓ | — |
| `history.query` | Consultar histórico | ✓ | ✓ | ✓ | — |
| `identity.erase` | Apagar identidades | ✓ | — | — | — |
| `identity.reveal` | Revelar identidades | ✓ | — | — | — |
| `identity.rotate` | Renovar aliases | ✓ | — | — | — |
| `installers.download` | Baixar instaladores | ✓ | ✓ | — | — |
| `ldap.manage` | Gerenciar LDAP | ✓ | — | — | — |
| `members.assign_role` | Atribuir funções | ✓ | ✓ | — | — |
| `members.invite` | Convidar e importar membros | ✓ | ✓ | — | — |
| `members.read` | Ver os membros | ✓ | ✓ | — | — |
| `members.remove` | Remover membros | ✓ | ✓ | — | — |
| `members.update_language` | Alterar idioma dos membros | ✓ | ✓ | — | — |
| `observability.manage` | Gerenciar a observabilidade (somente Enterprise) | ✓ | — | — | — |
| `organizations.manage` | Gerenciar as organizações | ✓ | — | — | — |
| `overview.read` | Visão geral | ✓ | ✓ | ✓ | ✓ |
| `policy.manage` | Gerenciar a política (Shadow AI) | ✓ | ✓ | — | — |
| `policy.read` | Ver política Shadow AI | ✓ | ✓ | — | — |
| `privacy.manage` | Gerenciar privacidade | ✓ | ✓ | — | — |
| `privacy.read` | Ver privacidade | ✓ | ✓ | — | — |
| `reports.aggregate` | Ler os relatórios agregados | ✓ | ✓ | ✓ | ✓ |
| `reports.export` | Exportar relatórios | ✓ | ✓ | ✓ | ✓ |
| `retention.manage` | Gerenciar retenção | ✓ | ✓ | — | — |
| `retention.read` | Ver retenção | ✓ | ✓ | — | — |
| `roles.manage` | Gerenciar as funções | ✓ | — | — | — |
| `roles.read` | Ver funções | ✓ | ✓ | — | — |
| `settings.manage` | Gerenciar as configurações | ✓ | ✓ | — | — |
| `sso.manage` | Gerenciar SSO | ✓ | — | — | — |

## Atualização

A migração divide as permissões anteriores uma única vez. As funções existentes mantêm a criação de chaves pessoais. Revise as funções personalizadas e as chaves ativas. Chaves sem permissões válidas são revogadas. Limite as novas funções às permissões necessárias.
