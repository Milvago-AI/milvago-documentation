---
sidebar_position: 8
title: Autre équipement
description: Exporter les flux réseau d’un équipement sans guide dédié
---

# Autre équipement

Votre pare-feu, routeur ou commutateur n’a pas de guide ici ? Il peut fonctionner avec Flyby s’il exporte du **NetFlow v9** ou de l’**IPFIX**. Cherchez « NetFlow », « IPFIX » ou « flow export » dans la documentation du constructeur.

:::caution

Milvago n’a pas validé ces réglages sur tous les équipements. Testez d’abord sur un équipement pilote.

:::

## Réglages à appliquer

| Réglage | Valeur |
| --- | --- |
| Adresse du collecteur | L’adresse de la sonde, par exemple `192.0.2.10` |
| Format et port | NetFlow v9 sur UDP `2055`, ou IPFIX sur UDP `4739` |
| Adresse source | L’adresse déclarée sur la page **Réseau**, par exemple `192.0.2.1` |
| Interface | Côté LAN, avant le NAT |
| Temporisation des flux actifs | 60 secondes |
| Temporisation des flux inactifs | 15 secondes |
| Intervalle d’envoi des gabarits | 10 minutes au plus |
| Échantillonnage | Aucun (1:1) |

Exportez les deux sens du trafic, et l’IPv6 si votre réseau l’utilise. Si l’équipement permet de choisir les champs, incluez ceux listés dans les [prérequis](index.md#requirements).

## Noms d’application et d’hôte

Si votre équipement peut les ajouter à son export, activez l’un de ces champs :

| Champ | Numéro |
| --- | --- |
| Nom d’application (`applicationName`) | 96 |
| Identifiant d’application (`applicationId`), avec la table qui donne les noms | 95 |
| Hôte HTTP (`httpRequestHost`) | 460 |

Sans eux, le volume est attribué uniquement aux adresses utilisées par un seul service. Le DNS couvre le reste.

## Si l’équipement ne peut pas exporter

- **NetFlow v5 ou sFlow uniquement :** la sonde ne lit pas ces formats. Vérifiez si une mise à jour ajoute NetFlow v9 ou IPFIX.
- **Un autre équipement sur le chemin :** exportez depuis un routeur ou un commutateur interne qui voit le trafic avant le NAT.
- **Aucun export possible :** utilisez le [DNS seul](../dns.md). Le diagnostic liste les services résolus, sans volume ni nombre de machines.

## Vérifier le fonctionnement

1. Déclarez l’exporteur sur la page **Réseau**, ou dans l’assistant.
2. Activez l’export, puis ouvrez quelques sites web depuis un poste.
3. Dans la vue d’ensemble, consultez les **Entrées des dernières 24 heures**. Des paquets, des flux et des gabarits doivent apparaître en quelques minutes.

Si rien n’apparaît, consultez le [tableau des vérifications](index.md#check-that-it-works).
