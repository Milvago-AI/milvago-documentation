---
sidebar_position: 0.5
title: Se connecter
description: Se connecter à la console, utiliser un second facteur et faire confiance à un navigateur personnel.
---

# Se connecter

1. Ouvrez l'adresse de votre console Milvago.
2. Sous **E-mail ou identifiant**, saisissez votre adresse ou votre identifiant, puis sélectionnez **Se connecter**.
3. Saisissez votre mot de passe, ou continuez avec le fournisseur utilisé par votre organisation, comme Google ou Microsoft.
4. Si on vous le demande, saisissez le code de votre application d'authentification.

![Milvago - La page de connexion](/img/docs/fr/mon-profil-connexion-01.png)

Le haut de la page permet de changer la langue et le thème clair ou sombre avant de vous connecter.

:::enterprise

En Enterprise, l'adresse que vous saisissez vous conduit vers votre organisation et son mode de connexion. Utilisez votre adresse professionnelle.

:::

## Faire confiance à ce navigateur pendant six mois

Sur la page qui demande le code, **Faire confiance à mon appareil pour 6 mois** évite de saisir un code à chaque connexion depuis ce navigateur. Ne l'utilisez que sur un appareil personnel.

- Vous saisissez toujours votre mot de passe. Les actions sensibles demandent toujours un code.
- Les six mois commencent quand vous cochez la case ; vous reconnecter ne les prolonge pas.
- Changer de mot de passe, ou ajouter ou retirer un appareil de second facteur, met fin à cette confiance.
- Le journal d'audit enregistre ce choix sous `session.trust_device`.

Cette option n'est pas proposée dans une instance de démonstration.

## Si vous ne pouvez pas vous connecter

- **Vous avez oublié votre mot de passe** : sélectionnez **Mot de passe oublié ?** sur la page du mot de passe. L'e-mail n'arrive que si votre administrateur a configuré un serveur de messagerie. Les mots de passe SSO et LDAP se changent chez leur fournisseur.
- **Vous avez perdu votre application d'authentification** : utilisez un autre appareil enregistré, ou contactez votre administrateur.
- **Le code est refusé** : vérifiez que votre téléphone règle son heure automatiquement.
- **L'accès est refusé après Google ou Microsoft** (`membership_required`) : un administrateur doit d'abord vous inviter dans [Membres](../administration/membres.md).
- **Le lien d'invitation ne fonctionne plus** : il est valable un jour. Demandez une nouvelle invitation.

Une fois connecté, gérez votre mot de passe et votre second facteur dans [Mon profil](profil.md).
