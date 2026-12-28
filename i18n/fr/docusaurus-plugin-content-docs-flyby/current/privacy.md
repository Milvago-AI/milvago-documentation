---
sidebar_position: 2
title: Confidentialité et conservation
description: Ce que la sonde conserve, pendant combien de temps, et ce qu’elle n’enregistre jamais
---

# Confidentialité et conservation

## Avant de commencer

Informez le personnel et, le cas échéant, les représentants du personnel, selon le droit local et les règles de votre organisation. Cette page ne constitue pas un avis juridique.

## Ce que la sonde conserve

| Donnée | Forme | Conservation |
| --- | --- | --- |
| Adresses des services d’IA | Adresse et domaine du catalogue associé | 30 jours |
| Activité | Totaux horaires par service | 30 jours |
| Machines | Empreintes à clé, jamais l’adresse | 30 jours |
| Requêtes hors catalogue | Un nombre uniquement | 30 jours |
| Connexions à l’interface | Heure, résultat et adresse source de l’administrateur | 30 jours |
| Adresses réseau déclarées | Serveurs DNS, résolveurs, exporteurs et réseaux d’administration | Voir [Purge](lifecycle.md#purge) |
| Copie de la base faite par une mise à jour | Mêmes données que la base | 7 jours |
| Rapports conservés | Fichier HTML ou PDF | Jusqu’à ce que vous les supprimiez |

Le secret à l’origine des empreintes des machines reste en mémoire. Il change à chaque redémarrage de la sonde.

## Ce qui n’est jamais écrit sur disque

- les requêtes DNS individuelles et les flux individuels ;
- les noms de domaine hors catalogue ;
- les noms d’application ou d’hôte qui ne correspondent à aucun service d’IA ;
- les adresses des postes en clair, et les noms des machines.

La sonde ne peut voir ni qui a utilisé un service ni ce qui a été envoyé. Elle n’envoie aucune télémétrie.

Les journaux techniques ne contiennent ni noms hors catalogue ni adresses de postes en clair. Votre moteur de conteneurs détermine leur durée de conservation.

## Purge {/* #purge */}

Vous pouvez supprimer les données collectées à tout moment depuis la [page Cycle de vie](lifecycle.md#purge). Le tableau de cette page indique ce qui est supprimé et ce qui est conservé.
