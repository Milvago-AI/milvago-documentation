---
sidebar_position: 5
title: Configurações de rede
description: Mude servidores DNS, resolvedores, exportadores e redes autorizadas
---

# Configurações de rede

A página **Rede** contém os endereços informados no [assistente](first-start.md#4-network). As regras de cada campo são as mesmas.

![Página Rede](/img/flyby/pt-BR/network.png)

## Mude um endereço

1. Abra **Rede** e edite as listas, um endereço por linha.
2. Informe a senha de administrador.
3. Selecione **Salvar**.

A alteração é aplicada em alguns segundos, sem reinicialização. O histórico é mantido.

| Alteração | O que fazer |
| --- | --- |
| Adicionar um servidor DNS | Salve e aplique nele a [configuração DNS](dns.md). |
| Remover um servidor DNS | Remova dele a configuração primeiro. Caso contrário, a sonda responde `REFUSED` às consultas dele. |
| Adicionar um exportador | Salve e [ative a exportação](flow-export/index.md). |
| Remover um exportador | Os novos fluxos dele são ignorados. O que ele já enviou permanece no histórico por até 30 dias. |
| Restringir a interface | Inclua a rede a partir da qual você está se conectando. A sonda recusa uma lista que bloquearia você. |

Se você não conseguir mais acessar a interface, [redefina o acesso](administration.md#recover-access).

Esta página não fica disponível após uma purga.
