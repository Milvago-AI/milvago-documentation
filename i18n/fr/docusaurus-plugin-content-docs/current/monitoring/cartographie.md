---
sidebar_position: 3
title: Cartographie
---

# Cartographie des requêtes

La cartographie permet de comprendre quelles personnes et applications utilisent chaque service IA, et quels modèles sont observés. Ouvrez **Supervision > Cartographie** avec le droit `cartography.read`. Les lecteurs limités aux agrégats passent par Rapports.

## Explorer un service

1. Choisissez la période. **Affiner les filtres** ouvre les autres critères.
2. Dans la **Vue guidée**, choisissez la carte d'un service. Elle présente ses requêtes, personnes, applications, modèles identifiés et blocages.
3. Le service s'ouvre en quatre colonnes : **Personnes → Navigateurs / applications → Service → Modèles**.
4. Sélectionnez une personne, une application ou un modèle pour affiner la vue. Cliquez à nouveau sur la même valeur pour la retirer. Vous pouvez rechercher une personne ou afficher davantage d'entrées.
5. Ouvrez **Parcours observés** pour examiner les combinaisons exactes et leurs compteurs. Les colonnes sont des synthèses ; elles ne signifient pas que chaque personne a utilisé chaque application ou modèle.
6. **Voir ces requêtes** ou le bouton **Journal** d'un parcours ouvre Conversations avec la période et la sélection. **Tous les services** revient à la vue d'ensemble.

La vue guidée inclut tous les flux renvoyés sur la période, sans fenêtre limitée à dix personnes. Un modèle inconnu reste **Non attribué** ; il n'est jamais déduit.

Si le chargement dépasse le délai ou si le résultat est trop volumineux, réduisez la période ou affinez les filtres, puis réessayez. Une carte contenant plus de 10 000 chemins distincts est refusée explicitement ; Milvago ne présente pas une carte tronquée comme un résultat complet.

## Options et diagramme complet

**Options avancées** regroupe le choix des personnes, **Masquer les personnes (usage global)** et les vues enregistrées. Masquer les personnes regroupe les usages par applications, services et modèles ; les liens des parcours ne désignent alors aucune personne.

**Diagramme complet** conserve les rubans et filtres latéraux pour l'analyse croisée. Leur largeur représente les requêtes. Il affiche jusqu'à dix personnes à la fois ; ses compteurs et le sélecteur rendent cette fenêtre explicite. Changer de vue efface la sélection et conserve les exclusions de filtres, qui restent signalées et peuvent être réinitialisées.

Un compte OS est une indication, pas une personne vérifiée. L'explication de l'attribution et les navigations comptées séparément figurent dans Options avancées. Les navigations et inventaires ne sont jamais convertis en requêtes.

## Rapports et exports

Ouvrez **Rapports et exports** pour le [rapport de synthèse](rapport-synthese.md) et l'export JSON/CSV. Ce menu exige `events.read` et `exports.create`. Ils reprennent la période, la sélection et les exclusions courantes. Les identités révélées exigent les droits et la vérification correspondants.

Si aucune requête ne correspond, la page affiche un état vide explicite. Enterprise expose aussi la sensibilité détectée ; Community n'affiche pas cet indicateur.
