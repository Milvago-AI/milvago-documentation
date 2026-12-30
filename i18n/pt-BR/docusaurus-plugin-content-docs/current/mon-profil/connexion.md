---
sidebar_position: 0.5
title: Entrar
description: Entre no console, use um segundo fator e confie em um navegador privado.
---

# Entrar

1. Abra o endereço do seu console Milvago.
2. Em **E-mail ou nome de usuário**, informe seu endereço ou nome de usuário e selecione **Entrar**.
3. Informe sua senha ou continue com o provedor usado pela sua organização, como Google ou Microsoft.
4. Se for solicitado, informe o código do seu aplicativo autenticador.

![Milvago - A página de login](/img/docs/pt-BR/mon-profil-connexion-01.png)

No alto da página, você pode mudar o idioma e o tema claro ou escuro antes de entrar.

:::enterprise

Na Enterprise, o endereço informado leva você à sua organização e ao método de login dela. Use seu endereço de trabalho.

:::

## Confiar neste navegador por seis meses

Na página que pede o código, **Confiar no meu dispositivo por 6 meses** evita informar um código a cada login neste navegador. Use somente em um dispositivo privado.

- Você ainda informa sua senha. Ações sensíveis continuam pedindo um código.
- Os seis meses começam quando você marca a caixa; entrar novamente não prorroga o prazo.
- Alterar sua senha, ou adicionar ou remover um dispositivo de segundo fator, encerra essa confiança.
- O log de auditoria registra a escolha como `session.trust_device`.

A opção não é oferecida em uma instância de demonstração.

## Se você não conseguir entrar

- **Você esqueceu a senha**: selecione **Esqueceu sua senha?** na página da senha. O e-mail só chega se o administrador tiver configurado um servidor de e-mail. As senhas SSO e LDAP são alteradas no respectivo provedor.
- **Você perdeu o autenticador**: use outro dispositivo registrado ou entre em contato com o administrador.
- **O código é recusado**: confira se o celular ajusta a hora automaticamente.
- **O acesso é recusado depois do Google ou da Microsoft** (`membership_required`): um administrador precisa convidar você primeiro em [Membros](../administration/membres.md).
- **O link do convite não funciona mais**: ele é válido por um dia. Peça um novo convite.

Depois de entrar, gerencie sua senha e seu segundo fator em [Meu perfil](profil.md).
