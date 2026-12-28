---
sidebar_position: 1
title: Se connecter
description: Session, langue, thème et mot de passe perdu
---

# Se connecter

Ouvrez `https://<probe-address>:8443` depuis un réseau autorisé, puis saisissez le nom et le mot de passe de l’administrateur.

![Page de connexion](/img/flyby/fr/login.png)

## Session

- Vous êtes déconnecté après 30 minutes sans activité, et dans tous les cas après 12 heures.
- Après 5 tentatives échouées, la sonde ajoute un délai qui double à chaque fois. Après 10, elle refuse la connexion pendant 15 minutes, même avec le bon mot de passe.
- Le message est le même pour un nom erroné, un mot de passe erroné et un verrouillage.
- Les sessions déjà ouvertes continuent de fonctionner pendant un verrouillage.
- Pour vous déconnecter, sélectionnez **Se déconnecter** en bas du menu.

Si vous avez perdu le mot de passe, [réinitialisez-le](administration.md#recover-access).

## Langue et thème

Choisissez la langue et le thème en bas du menu. L’interface est disponible en anglais, en français, en espagnol et en portugais du Brésil. Le choix est conservé dans ce navigateur.

La langue de l’interface ne limite pas le rapport : vous choisissez la langue de chaque rapport.

Les heures sont affichées en UTC.
