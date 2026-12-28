---
sidebar_position: 7
title: OPNsense
description: Exporter les flux réseau d’OPNsense vers Milvago Flyby
---

# OPNsense

:::caution

Ce guide suit la [documentation du constructeur](https://docs.opnsense.org) et n’a pas encore été validé sur un équipement physique. Les commandes et les menus peuvent différer selon la version.

:::

## Prérequis

- Un accès administrateur à l’interface web d’OPNsense.
- La sonde (`192.0.2.10`) est joignable depuis OPNsense.
- L’adresse source de l’exporteur `192.0.2.1` (l’adresse d’OPNsense d’où part l’export) est déclarée dans la sonde, dans l’assistant ou sur la page **Réseau**.
- Utilisez NetFlow v9 (UDP 2055) ou IPFIX (UDP 4739) si votre version le propose ; la v5 n’est pas prise en charge par la sonde.

## Configuration

Reporting > NetFlow > onglet Capture :

| Paramètre | Valeur |
|---|---|
| Listening interfaces | **LAN** (interface interne uniquement) |
| WAN interfaces | l’interface côté Internet (utilisée par la capture pour déterminer le sens) |
| Version | `9` (ou IPFIX si proposé) |
| Destination | `192.0.2.10:2055` (ou `192.0.2.10:4739` pour IPFIX) |
| Egress only | décoché |
| Capture local | décoché, sauf si vous avez besoin du trafic du pare-feu lui-même |

Remarques :

- Ajoutez la destination sous la forme `address:port`. Plusieurs destinations peuvent être indiquées, séparées par des virgules ; ne conservez pas de collecteur inutilisé.
- Cliquez sur Apply et vérifiez que le service de capture est démarré.
- Les temporisations des flux actifs/inactifs et l’intervalle des gabarits ne sont pas forcément configurables dans l’interface web. Dans ce cas, acceptez les valeurs par défaut, puis vérifiez sur la sonde que les gabarits arrivent régulièrement (**Entrées des dernières 24 heures** dans la vue d’ensemble) ; si l’intervalle dépasse 10 minutes ou si les flux sont signalés en retard, consultez la documentation du constructeur pour votre version.
- L’échantillonnage n’est pas proposé dans l’interface ; laissez les choses ainsi.
- La sonde n’a pas besoin de l’onglet Reporting > NetFlow > Cache (agrégation locale des données) ; il peut rester désactivé.

## Vérifier que l’export se fait avant le NAT

- La capture suit les interfaces indiquées sous « Listening interfaces ». Sélectionnez **LAN** uniquement. Les paquets observés sur le LAN portent encore l’adresse du poste, car le NAT source s’applique sur l’interface côté Internet.
- Ne sélectionnez **pas** l’interface WAN comme interface d’écoute : les flux y montrent l’adresse traduite et la sonde signalerait « exporte après traduction d’adresses ».
- Réserve connue : s’il existe plusieurs interfaces ou VLAN côté LAN, sélectionnez chacun d’eux (et non leur port parent).

## Noms d’application et d’hôte

Cet exporteur n’a pas de champ d’application ni d’hôte : le volume est attribué uniquement aux adresses exclusives à un service, et la preuve DNS couvre le reste.

## Vérification

- Reporting > NetFlow > Capture : le service apparaît comme démarré.
- Interfaces > Diagnostics > Packet Capture : interface vers la sonde, hôte `192.0.2.10`, port 2055 (ou 4739) ; des paquets provenant de `192.0.2.1` doivent apparaître.
- **Entrées des dernières 24 heures** de la sonde, dans la vue d’ensemble : paquets, flux et gabarits de `192.0.2.1` en quelques minutes ; aucune alerte « exporte après traduction d’adresses ».
