---
sidebar_position: 2
title: Privacidade e retenção
description: O que a sonda guarda, por quanto tempo, e o que ela nunca registra
---

# Privacidade e retenção

## Antes de começar

Informe as pessoas da organização e, quando aplicável, os representantes dos empregados, conforme a legislação local e as regras da sua organização. Esta página não é aconselhamento jurídico.

## O que a sonda guarda

| Dado | Forma | Mantido por |
| --- | --- | --- |
| Endereços de serviços de IA | Endereço e domínio do catálogo associado | 30 dias |
| Atividade | Totais por hora e por serviço | 30 dias |
| Máquinas | Impressões digitais com chave, nunca o endereço | 30 dias |
| Consultas fora do catálogo | Somente uma contagem | 30 dias |
| Logins na interface | Horário, resultado e endereço de origem do administrador | 30 dias |
| Endereços de rede declarados | Servidores DNS, resolvedores, exportadores e redes de administração | Consulte [Purga](lifecycle.md#purge) |
| Cópia do banco de dados feita por uma atualização | Os mesmos dados do banco de dados | 7 dias |
| Relatórios mantidos | Arquivo HTML ou PDF | Até você excluí-los |

O segredo por trás das impressões digitais das máquinas fica na memória. Ele muda a cada reinicialização da sonda.

## O que nunca é gravado em disco

- consultas DNS individuais e fluxos individuais;
- nomes de domínio fora do catálogo;
- nomes de aplicação ou de host que não correspondem a nenhum serviço de IA;
- endereços das estações em texto claro e nomes de máquinas.

A sonda não consegue ver quem usou um serviço nem o que foi enviado. Ela não envia telemetria.

Os logs técnicos não contêm nomes fora do catálogo nem endereços de estações em texto claro. Seu mecanismo de contêineres decide por quanto tempo eles são mantidos.

## Purga {/* #purge */}

Você pode apagar os dados coletados a qualquer momento pela [página Ciclo de vida](lifecycle.md#purge). A tabela dessa página lista o que é apagado e o que é mantido.
