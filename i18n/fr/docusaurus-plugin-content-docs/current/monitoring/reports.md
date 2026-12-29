---
sidebar_position: 6
title: Rapports
description: Lire, imprimer et exporter le rapport hebdomadaire des usages de l’IA.
---

# Rapports

Le rapport résume les usages de l’IA semaine après semaine : ce qui a changé, ce qui mérite un coup d’œil et les chiffres correspondants. Il convient à une revue de sécurité ou à une réunion de direction. Il ne nomme personne et ne contient ni requête ni réponse.

## Ouvrir le rapport

Dans la barre latérale, cliquez sur **Supervision**, puis sur **Rapports**. Le droit `reports.aggregate` est requis. L’écran existe dans les deux éditions et remplace la vue d’ensemble quand l’organisation n’autorise que les rapports agrégés.

1. Choisissez **1 semaine** ou **4 semaines**. Le rapport porte sur les dernières semaines publiées et les compare à la même durée juste avant.
2. Lisez **L’essentiel**, puis **À examiner**.
3. Sous **Services**, cliquez sur un service pour voir ses équipes ou ses groupes.

![Milvago - Rapport hebdomadaire](/img/docs/fr/monitoring-reports-01.png)

## Lire le rapport

- **L’essentiel** : nombre de requêtes, évolution, premier service, part des requêtes bloquées et, dans Enterprise, des requêtes sensibles.
- **À examiner** : cinq points au maximum. Un point apparaît quand un service est nouveau, quand ses requêtes augmentent d’au moins 20 % et 100 requêtes, quand ses requêtes bloquées augmentent d’au moins 20 % et 20 requêtes ou, dans Enterprise, quand au moins un quart de ses requêtes sont sensibles. **Voir dans la Cartographie** ouvre le service sur la même période, si vous avez accès à la Cartographie.
- **Requêtes par semaine** : les 12 dernières semaines.
- **Services** et **Équipes** ou **Groupes** : totaux et évolution. Les équipes viennent de l’attribut OIDC réglé dans [Confidentialité](../administration/confidentialite.md). Sans lui, le rapport utilise les groupes de postes du parc.

S’il manque un rapport dans l’une des deux périodes, la page n’affiche aucune comparaison.

## Pourquoi certains chiffres manquent

Un chiffre n’est publié que s’il concerne au moins *k* personnes distinctes. Ce seuil se règle dans [Confidentialité](../administration/confidentialite.md). Un chiffre est aussi retenu quand il permettrait de retrouver, par soustraction, l’usage d’un groupe plus petit. Le total des équipes peut donc être inférieur à celui du service. **Moins de 5 personnes** n’est pas un zéro.

Les requêtes qui ne sont reliées à aucune personne ne sont pas comptées.

## Quand une semaine est publiée

Une semaine va du lundi au dimanche, en UTC. Elle paraît environ un jour après sa fin et n’est jamais recalculée.

Les semaines hachurées ont été publiées avant les totaux par service. Elles gardent leur ancien format, ne sont pas comparables et restent disponibles en CSV. Après une mise à jour, la page attend la première semaine détaillée.

## Imprimer ou exporter

- **Imprimer ou enregistrer en PDF** imprime la période affichée.
- **Exporter CSV** exige `reports.export` et télécharge toutes les semaines publiées. Choisissez d’abord le contenu : totaux par service, totaux par service et par équipe ou groupe, ou détail par outil et modèle.

Pour une analyse par personne, utilisez la [Cartographie](cartographie.md).
