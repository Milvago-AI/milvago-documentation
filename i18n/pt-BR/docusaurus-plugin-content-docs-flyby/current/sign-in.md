---
sidebar_position: 1
title: Entrar
description: Sessão, idioma, tema e senha esquecida
---

# Entrar

Abra `https://<probe-address>:8443` a partir de uma rede autorizada e informe o nome e a senha do administrador.

![Página de login](/img/flyby/pt-BR/login.png)

## Sessão

- Sua sessão é encerrada após 30 minutos sem atividade e, em qualquer caso, após 12 horas.
- Após 5 tentativas sem sucesso, a sonda acrescenta um atraso que dobra a cada vez. Após 10, ela recusa o login por 15 minutos, mesmo com a senha correta.
- A mensagem é a mesma para um nome incorreto, uma senha incorreta e um bloqueio.
- As sessões já abertas continuam funcionando durante um bloqueio.
- Para sair, selecione **Sair** na parte inferior do menu.

Se você perdeu a senha, [redefina-a](administration.md#recover-access).

## Idioma e tema

Escolha o idioma e o tema na parte inferior do menu. A interface está disponível em inglês, francês, espanhol e português do Brasil. A escolha é mantida neste navegador.

O idioma da interface não limita o relatório: você escolhe o idioma de cada relatório.

Os horários são mostrados em UTC.
