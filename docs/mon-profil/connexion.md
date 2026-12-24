---
sidebar_position: 0.5
title: Sign in
description: Sign in to the console, use a second factor and trust a private browser.
---

# Sign in

1. Open the address of your Milvago console.
2. Under **E-mail or username**, enter your address or username, then select **Sign in**.
3. Enter your password, or continue with the provider your organization uses, such as Google or Microsoft.
4. If asked, enter the code from your authenticator app.

![Milvago - The sign-in page](/img/docs/en/mon-profil-connexion-01.png)

The top of the page lets you change the language and the light or dark theme before signing in.

:::enterprise

In Enterprise, the address you enter leads you to your organization and its sign-in method. Use your work address.

:::

## Trust this browser for six months

On the page that asks for the code, **Trust my device for 6 months** avoids entering a code at each sign-in from this browser. Use it only on a private device.

- You still enter your password. Sensitive actions still ask for a code.
- The six months start when you tick the box; signing in again does not extend them.
- Changing your password, or adding or removing a second-factor device, ends this trust.
- The audit log records the choice as `session.trust_device`.

The option is not offered in a demo instance.

## If you cannot sign in

- **You forgot your password**: select **Forgot your password?** on the password page. The e-mail arrives only if your administrator has configured an e-mail server. SSO and LDAP passwords are changed at their provider.
- **You lost your authenticator**: use another registered device, or contact your administrator.
- **The code is refused**: check that your phone sets its time automatically.
- **Access is refused after Google or Microsoft** (`membership_required`): an administrator must first invite you in [Members](../administration/membres.md).
- **The invitation link no longer works**: it is valid for one day. Ask for a new invitation.

Once signed in, manage your password and second factor in [My profile](profil.md).
