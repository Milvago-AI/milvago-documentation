---
sidebar_position: 8
title: Solução de problemas
description: Comece pelo sintoma que você vê e descubra o que verificar.
---

# Solução de problemas

Comece pelo que você vê. Antes de pedir ajuda, anote o horário, a organização, o nome do dispositivo e a mensagem exata. Nunca envie chaves, arquivos de provisionamento ou conteúdo de conversas.

## Login e acesso

### O login é recusado depois do Google ou da Microsoft

`membership_required` significa que a conta não foi convidada. Convide-a em [Membros](../administration/membres.md) e tente novamente.

### Nenhum e-mail de convite ou de redefinição chega

Confira a configuração do servidor SMTP e a pasta de spam. Contas SSO e LDAP não recebem convite: entram diretamente.

### Falta um menu ou um botão

O console oculta o que sua função não permite. Abra **Meu perfil → Permissões efetivas** e compare com [Funções](../administration/roles.md). A Community sem licença também oculta Funções, LDAP e SSO.

### O console pede um código novamente

Ações sensíveis exigem um segundo fator recente, mesmo em um navegador confiável. Informe o código: o console retoma a ação.

### O domínio de e-mail permanece em "Aguardando o registro DNS"

Compare o registro TXT publicado com o exibido, incluindo nome e valor, e aguarde a propagação do DNS. Veja [SSO](sso.md).

## Dispositivos

### O dispositivo não aparece

1. Confira se o serviço do agente está em execução e se o dispositivo alcança a URL pública.
2. Confira se essa URL foi confirmada em **Administração → Configurações** antes do download.
3. Se a chave de implantação mudou desde o download, baixe o pacote novamente.
4. Verifique o limite de dispositivos da licença.

### O dispositivo continua pendente

Aprove-o em **Parque → Dispositivos** ou revise o modo de aprovação em [Shadow AI](../administration/shadow-ai.md#aprovação-de-dispositivos). Até lá, ele não reporta nada e o acesso à IA permanece fechado nele.

### O dispositivo não é mais visto

Confira se ele está ligado e conectado e depois o estado dele. Um dispositivo revogado não pode ser aprovado novamente: exclua-o e reinstale o pacote da organização. Para uma conexão híbrida, veja [esta página](connexion-hybride.md).

### A extensão do navegador não é informada

Abra o navegador com o perfil gerenciado e confira se a extensão está presente e ativada. No Windows, o Chrome exige um dispositivo ingressado no Active Directory ou no Microsoft Entra ID.

## Dados

### Nenhuma conversa aparece

1. Amplie o período e redefina os filtros.
2. Confira se a coleta está ativada na política efetiva.
3. Confira se o dispositivo está aprovado e a extensão, ativa.
4. Envie uma nova mensagem em um serviço coberto e aguarde a próxima sincronização.

### O texto das mensagens está oculto

A bolha informa o motivo: leitura não autorizada, texto não retido ou identidade não revelada. Texto que não foi retido não pode ser recuperado. Veja [Conversas](../monitoring/conversations.md#o-que-uma-bolha-mostra).

### Um aplicativo está instalado, mas não mostra nenhuma sessão

A instalação não comprova a coleta. Leia o estado do coletor na [página do dispositivo](../fleet/postes.md#native-collectors).

### O carregamento demora demais ou o resultado é grande demais

Reduza o período, adicione um filtro e tente novamente. Para períodos acima de 31 dias, use as [consultas históricas](../administration/audit.md) quando estiverem ativadas.

### Faltam linhas nos Relatórios

Grupos pequenos são ocultados para proteger as pessoas. Veja [Relatórios](../monitoring/reports.md).

## Políticas e proteção

### Uma regra DLP não tem efeito

1. Confira se o rascunho foi publicado: um rascunho salvo não muda nada nos dispositivos.
2. Confira se a regra está **Ativo** e se **Inspecionar os dados** está marcado.
3. Confira a quem a regra se aplica e os sites, navegadores ou aplicativos selecionados.
4. Confira a **Implantação** para o dispositivo.

Veja [Data Loss Prevention](../administration/data-loss-prevention.md).

### Uma alteração de política não chega a um dispositivo

Confira a data do último contato e depois se uma configuração de grupo ou de dispositivo substitui a seção. Veja [Herança da configuração](../introduction/heritage-configuration.md).

### Uma colagem é recusada

O texto excede o limite de inspeção ou a área de transferência não tem texto simples. Cole em várias partes. Veja [No navegador](../administration/controle-navigateur.md#texto-colado).

### O envio é recusado embora nenhuma regra corresponda

A proteção recusa o texto que não consegue verificar. Confira se o agente está em execução e recarregue a página, principalmente após uma atualização da extensão.

## Servidor

### O console mostra "Licença necessária"

Informe uma licença válida para esta instância. Veja [Configurações](../administration/parametres.md#licença).

### `/readyz` retorna `503`

O armazenamento não está pronto. Verifique o PostgreSQL e os logs de migração. Não exclua os volumes. Veja [Instalação com Docker](../installation/docker.md#identificar-o-componente-com-falha).

### Nenhum agente pode ser baixado

A URL pública deve estar confirmada e a chave de implantação, ativa. Se o console informar que não há uma versão verificada, o administrador do servidor precisa adicioná-la.
