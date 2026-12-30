---
sidebar_position: 3.2
title: Antigravity no Windows
tags: [Enterprise]
---

# Antigravity no Windows

O Milvago Enterprise oferece inicialização gerenciada do **Antigravity App 2.24.0**, do **Antigravity CLI 1.4.0** e do **Antigravity IDE 2.5.5** no Windows com uma conta pessoal do Google. Implante um pacote do agente Enterprise contendo os catálogos dessas versões. A detecção do Antigravity no inventário, por si só, não ativa esta integração.

O isolamento no Linux e as configurações Business, incluindo WIF, endpoints regionais e TLS mútuo, não estão qualificados para esta implantação. Não dependa desta integração para proteger essas configurações.

## Preparar um dispositivo

1. Instale o cliente Antigravity compatível no local padrão do Windows e depois o pacote do agente Enterprise com seu catálogo.
2. Em **Shadow AI**, ative o serviço nativo e os ajustes de coleta desejados. Em **Data Loss Prevention**, verifique a inspeção de conteúdo nativo e comece novas regras em simulação.
3. Em **Implantação**, verifique tanto o mecanismo de inspeção nativa quanto o controle de transmissão do aplicativo. Um mecanismo aplicado não basta. Resolva **Indisponível**, **Pendente** ou **Atualização necessária** antes de confiar na proteção.
4. Abra o App ou o IDE pelo atalho habitual ou execute `agy` no terminal. Faça pessoalmente o login do Google quando solicitado. App, CLI e IDE têm perfis gerenciados separados; pode ser necessário entrar em cada um.
5. Envie uma mensagem de teste inofensiva e confira sua sessão em [Codificação agêntica](../monitoring/agentic-coding.md).

O Milvago redireciona as inicializações registradas para um AppContainer do Windows, usando uma cópia protegida do cliente compatível. Ele não modifica o executável do fornecedor nem exige um driver de kernel Milvago. O CLI mantém a entrada, saída, diretório de trabalho e código de saída do terminal.

Se o Antigravity for instalado depois do Milvago, repare ou reimplante o pacote correspondente do agente para registrá-lo. Uma nova versão do fornecedor exige um catálogo adequado; a cópia protegida existente não qualifica automaticamente a atualização.

## Coleta e proteção

A inspeção nativa e a retenção de texto são escolhas separadas. A inspeção pode aplicar [regras DLP](data-loss-prevention.md) ao texto de saída compatível sem reter conversas. O conteúdo fica disponível somente quando a coleta, a retenção e as permissões do leitor permitem. Ativar a retenção não importa textos anteriores.

A atribuição identifica o modelo solicitado na rede quando isso pode ser estabelecido para a interação. O alias exibido é separado; evidências ausentes ou ambíguas permanecem desconhecidas. Os contadores de tokens aparecem quando fornecidos pelo cliente. Esses registros não são um rastreamento completo de comandos ou alterações de arquivos.

Formatos e rotas não compatíveis são recusados quando não podem ser inspecionados com segurança. Bytes de imagens, OCR e extração geral de documentos estão fora da inspeção de texto. Não permita todos os domínios das APIs do Google para resolver uma falha de conexão: isso não comprovaria a inspeção da nova rota.

Remover uma regra altera as decisões seguintes, sem desfazer conteúdo já enviado. Após uma interação bloqueada no CLI, o cliente pode manter um status de erro mesmo quando respostas posteriores funcionam. Se o erro persistir após a implantação da política, inicie uma nova conversa.

## Cobertura e diagnóstico

A cobertura se aplica aos caminhos de inicialização registrados. Cópias desconhecidas, executáveis renomeados em outros locais e clientes modificados podem executar fora dela. Organizações que precisam de restrições adicionais devem implantar e verificar sua própria política de controle de aplicativos Windows. Regras por hash cobrem apenas os binários identificados; não mescle um modelo permissivo com uma política restritiva existente sem revisar o resultado.

Em caso de falha de inicialização ou transmissão, anote o horário, a versão do cliente e o status da implantação Milvago. O serviço de filtragem registra categorias de diagnóstico em `%ProgramData%\Milvago\ModelFilter\logs\agent.log`, acessível a administradores. Esses diagnósticos omitem credenciais e texto das conversas. Nunca envie senhas, URLs de login ou tokens ao suporte.
