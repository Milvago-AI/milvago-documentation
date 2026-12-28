---
sidebar_position: 6
title: Collecte et données
description: État de la collecte, rapports conservés et purge
---

# Collecte et données

La page **Cycle de vie** montre l’état de la collecte, conserve des rapports sur la sonde et purge les données.

![Page Collecte et données, avec deux rapports conservés](/img/flyby/fr/lifecycle.png)

## État de la collecte

| État | Signification |
| --- | --- |
| **Collecte en cours** | La sonde enregistre. La page indique la date de début et la date la plus ancienne conservée. |
| **Données collectées purgées** | La sonde relaie le DNS mais n’enregistre plus rien. |

Il n’y a ni bouton d’arrêt ni date de fin. La sonde garde les 30 derniers jours et supprime les données plus anciennes au fil du temps.

## Conserver un rapport {/* #keep-a-report */}

1. Sous **Conserver un rapport**, choisissez la langue et le format.
2. Sélectionnez **Conserver le rapport**.

Le rapport apparaît sous **Rapports conservés**. Sélectionnez son nom pour l’ouvrir, ou **Supprimer** pour le retirer. La sonde conserve 50 fichiers ou 64 Mio au plus. Quand l’espace est plein, supprimez des rapports avant d’en conserver un autre.

Les rapports conservés restent après une purge.

## Purge {/* #purge */}

:::danger

Une purge est irréversible. Téléchargez ou conservez d’abord les rapports dont vous avez besoin.

:::

1. Sous **Purge**, cochez la case de confirmation.
2. Saisissez le mot de passe administrateur.
3. Sélectionnez **Purger les données collectées**.

![Page après une purge : la collecte est terminée et seuls les rapports conservés restent](/img/flyby/fr/lifecycle-purged.png)

| Supprimé | Conservé |
| --- | --- |
| Activité, compteurs, adresses et empreintes | Rapports conservés |
| Nom de l’organisation et informations du partenaire | Compte administrateur et certificat |
| Outils autorisés et leur historique | Serveurs DNS, résolveurs amont et réseaux autorisés |
| Exporteurs déclarés et journal des connexions | Catalogue |

Après une purge, la sonde n’enregistre plus rien. Elle continue de relayer le DNS jusqu’à ce que vous [retiriez la configuration DNS](dns.md#remove-the-configuration). Pour lancer un nouveau diagnostic, partez d’un nouveau volume de données.
