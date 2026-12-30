---
sidebar_position: 3.5
title: No navegador
description: O que uma pessoa vê no navegador quando a política Shadow AI verifica, mascara, recusa ou bloqueia.
---

# No navegador

[Shadow AI](shadow-ai.md) controla o acesso aos serviços; [Data Loss Prevention](data-loss-prevention.md) gerencia a inspeção do texto e as regras de envio de arquivos. A extensão do navegador e o agente local aplicam essas políticas nas superfícies compatíveis. Esta página descreve o que a pessoa vê e o que o console registra.

No Community, os envios e as colagens são verificados no **ChatGPT** e no **Claude**. As visitas às demais plataformas de IA conhecidas continuam registradas.

:::enterprise

O Enterprise verifica os envios e as colagens nos nove provedores cobertos e adiciona o controle por modelo.

:::

## Quando um envio é verificado

Quando uma política DLP ativa aplicável exige inspeção, a extensão retém os envios compatíveis até o agente local verificar o texto. A regra define a consequência e a mensagem apresentada à pessoa.

- **Nenhuma correspondência**: o envio sai como foi digitado. A simulação informa correspondências sem modificar nem bloquear o texto.
- **Bloquear**: o envio é recusado com a mensagem da regra. Com o registro de decisões ativado, o Monitoring identifica a regra aplicada e sua revisão.
- **Mascarar ou substituir**: o texto inspecionado é transformado. Uma regra com revisão interativa mostra o texto transformado com **Confirmar e enviar** e **Cancelar**; somente o texto aprovado é enviado. Os rótulos podem ser numerados, por exemplo `[EMAIL1]` e `[EMAIL2]`.
- **Inspeção indisponível**: uma proteção ativa aplicável recusa o texto que não pode verificar, por exemplo quando o agente não responde, a entrada supera seu limite ou a requisição difere do rascunho inspecionado. O Monitoring distingue a indisponibilidade da inspeção de uma correspondência de regra.

## Texto colado

Nas mesmas condições, e enquanto a política não tiver chegado, o texto colado ou solto na caixa de mensagem é verificado **antes de ser inserido**:

1. O aviso "Verificando o texto colado" aparece: "O texto colado é verificado localmente antes de ser inserido."
2. Se houver itens mascarados, o aviso "Informações confidenciais" mostra o texto mascarado com **Confirmar e colar**. **Cancelar** não insere nada.
3. O texto verificado é inserido na caixa de mensagem e depois enviado como qualquer rascunho.

O limite de tamanho depende da política:

- sem uma política dedicada de [Data Loss Prevention](data-loss-prevention.md), uma colagem pode chegar a 192 KiB;
- com uma, a colagem inteira deve caber em uma única inspeção de 32 KiB em UTF-8, para que uma regra que abranja o texto não seja perdida.

Acima do limite, o aviso "Colagem recusada" pede para colar em várias partes. Uma área de transferência sem texto simples é recusada com o pedido de colar o conteúdo como texto simples. Apenas uma colagem é verificada por vez.

Limite: o texto que a própria página escreve pela API da área de transferência do navegador não é interceptado.

## Arquivos

- Com **Bloquear o envio de arquivos**, um arquivo adicionado ao compositor é recusado com o aviso "Arquivo recusado". O registro é um envio bloqueado com o motivo "Arquivo recusado pela política", com o nome do arquivo apenas se os nomes de arquivo forem retidos.
- Um envio (Enter ou botão) feito enquanto um arquivo ainda está sendo verificado espera o fim dessa verificação e depois passa pela verificação do texto como de costume. Ele não se perde mais.

## Serviços bloqueados ou redirecionados

- **Bloquear**: a página do serviço é substituída pelo aviso do Milvago "Serviço bloqueado" — "Este serviço é bloqueado pela sua organização." — com o domínio do serviço. Chrome, Edge e Firefox mostram a mesma página.
- **Redirecionar**: a página vai para o **destino do redirecionamento**. O destino deve ser uma URL HTTPS sem credenciais, porta, consulta nem fragmento. Um destino que também esteja bloqueado ou redirecionado é tratado como um bloqueio.
- **Abas já abertas** em um serviço que passa a ser bloqueado ou redirecionado: mudam para o aviso ou para o destino na próxima atualização da política, sem serem recarregadas.
- **Volta ao normal**: quando o serviço volta a ser permitido, ou passa de Bloquear para Redirecionar, as abas que mostram o aviso voltam ao serviço ou seguem o redirecionamento. Essa volta não registra nenhuma nova visita.

:::enterprise

Uma [plataforma de IA bloqueada pelo endereço](controle-acces-ia.md#block-an-ai-platform) não mostra o aviso do Milvago: o Chrome exibe sua própria página de erro e o Firefox, uma página em branco.

:::

Cada visita bloqueada ou redirecionada é registrada como uma navegação com o motivo "Serviço bloqueado pela política" ou "Serviço redirecionado pela política" (veja [Conversas](../monitoring/conversations.md)).

## Avisos

- Os avisos do Milvago usam vermelho para uma ação bloqueada, âmbar para texto mascarado e verde para um serviço autorizado. A mensagem e as ações disponíveis explicam a decisão sem depender apenas da cor. Verificações pendentes e confirmações têm aparência neutra.
- Abra a extensão Milvago na barra de ferramentas do navegador para escolher **Aparência → Sistema, Escuro ou Claro**. Sistema acompanha a configuração do dispositivo; uma escolha explícita também se aplica aos avisos nas páginas web. A prévia do texto mascarado é somente leitura. **Cancelar** preserva o rascunho original e devolve o foco à caixa de mensagem.

- Os avisos seguem o idioma da página e depois o do navegador: inglês, francês, espanhol ou português. Uma página em inglês mostra portanto avisos em inglês mesmo em um navegador em português.
- Após uma atualização da extensão, uma aba aberta antes da atualização mostra "Extensão atualizada: recarregue a página para enviar." a cada tentativa, em vez de perder o envio sem avisar.
- No Community, os avisos são assinados "Protegido pelo Milvago Community".
