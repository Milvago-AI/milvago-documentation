---
sidebar_position: 7
title: Rapport de synthèse
description: Imprimer ou enregistrer un rapport des usages de l'IA pour la période et les filtres choisis.
---

# Rapport de synthèse

Le rapport de synthèse résume les usages de l'IA sur la période et les filtres affichés à l'écran. Il convient à une revue de sécurité ou à une réunion de direction. Il ne contient que des métadonnées : ni requête, ni réponse, ni nom de fichier.

Il diffère des [Rapports](reports.md), qui publient des chiffres hebdomadaires figés sans désigner de personnes. Le rapport de synthèse peut lister des personnes, sous le même nom ou alias que dans la cartographie.

## Créer le rapport

1. Ouvrez la [Cartographie](cartographie.md) ou les [Conversations](conversations.md), puis choisissez la période et les filtres.
2. Ouvrez **Rapports et exports** et sélectionnez **Rapport de synthèse**. Il s'ouvre dans un nouvel onglet.
3. Vérifiez la période et les **Filtres appliqués** sur la couverture.
4. Sélectionnez **Imprimer ou enregistrer en PDF**, puis choisissez une imprimante ou PDF dans la fenêtre d'impression de votre navigateur.

Il vous faut `events.read` et `exports.create` pour ouvrir le menu, et `cartography.read` pour lire le rapport. Il est indisponible quand l'organisation n'autorise que les rapports agrégés.

![Milvago - Couverture du rapport de synthèse](/img/docs/fr/monitoring-rapport-synthese-01.png)

## Lire le rapport

- **Couverture** : organisation, période, filtres, date et auteur.
- **Synthèse** : requêtes, réponses, requêtes bloquées, conversations identifiées, personnes, services, navigateurs ou applications, modèles et, en Enterprise, événements sensibles. **Non attribué** compte ce qui n'a pas pu être relié à une personne. Un graphique montre les requêtes par heure.
- **Classements** : services, navigateurs et applications, modèles et personnes. Chaque tableau montre dix lignes et regroupe le reste sur une ligne.

![Milvago - Page de synthèse](/img/docs/fr/monitoring-rapport-synthese-02.png)

Les chiffres sont calculés à l'ouverture de la page. Rouvrir le rapport plus tard peut donner des chiffres différents ; enregistrez le PDF pour en garder une version. Avant de le partager, vérifiez s'il nomme des personnes.

Si le résultat est trop volumineux, raccourcissez la période ou ajoutez un filtre, puis rouvrez le rapport.
