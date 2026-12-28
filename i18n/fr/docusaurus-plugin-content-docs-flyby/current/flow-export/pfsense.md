---
sidebar_position: 6
title: pfSense
description: Exporter les flux réseau de pfSense vers Milvago Flyby
---

# pfSense

:::caution

Ce guide suit la [documentation du constructeur](https://docs.netgate.com/pfsense) et n’a pas encore été validé sur un équipement physique. Les commandes et les menus peuvent différer selon la version.

:::

## Prérequis

- Un accès administrateur à l’interface web de pfSense.
- Un accès Internet sur le pare-feu pour installer le paquet (ou une source de paquets hors ligne).
- La sonde (`192.0.2.10`) est joignable depuis pfSense.
- L’adresse source de l’exporteur `192.0.2.1` (l’adresse de pfSense d’où part l’export) est déclarée dans la sonde, dans l’assistant ou sur la page **Réseau**. La source suit la table de routage ; utilisez l’interface qui porte cette adresse, ou une route flottante/sortante si nécessaire.
- pfSense n’a pas d’exporteur NetFlow intégré ; on utilise le paquet `softflowd`.

## Configuration

### 1. Installation

System > Package Manager > Available Packages > recherchez `softflowd` > Install.

### 2. Paramétrage

Services > softflowd :

| Paramètre | Valeur |
|---|---|
| Enable | coché |
| Interface(s) | **LAN** (interface interne uniquement) |
| Host | `192.0.2.10` |
| Port | `2055` (NetFlow v9) ou `4739` (IPFIX) |
| Netflow version | `9` (ou `10` pour IPFIX, si proposé) |
| Sampling | aucun / 1:1 (laissez vide) |
| Flow tracking level | full (nécessite IP source/destination, ports, protocole) |
| Max flows | suffisant pour le nombre de connexions (par exemple 8192 ou plus) |

Enregistrez, puis appliquez. Temporisations :

- Si le formulaire propose des réglages d’expiration, réglez la durée de vie maximale des flux (temporisation d’activité) sur 60 s et l’expiration d’inactivité sur 15 s.
- Sinon, ajoutez les options softflowd équivalentes dans le champ d’options supplémentaires du paquet, s’il existe (`-t maxlife=60 -t general=15 -t tcp=15`), ou acceptez les valeurs par défaut du paquet en notant que les flux de longue durée seront signalés en retard. Les valeurs par défaut du paquet peuvent dépasser les temporisations recommandées.
- softflowd renvoie fréquemment les gabarits v9/IPFIX (tous les quelques paquets), la règle des 10 minutes pour les gabarits est donc respectée.

### 3. Règle de pare-feu

Si la sonde est derrière une autre interface, vérifiez que l’UDP sortant de pfSense vers `192.0.2.10` sur le port choisi est autorisé (par défaut, aucune règle n’est requise pour le trafic émis par le pare-feu lui-même).

## Vérifier que l’export se fait avant le NAT

- softflowd capture les paquets sur l’interface à laquelle il est lié. Liez-le au **LAN** : les paquets y portent l’adresse propre du poste, car le NAT sortant a lieu sur l’interface WAN.
- Ne le liez **pas** au WAN, ni aux deux : les flux WAN montrent l’adresse traduite et la sonde signalerait « exporte après traduction d’adresses ».
- Réserve connue : si le LAN est un bridge ou le parent d’un VLAN, sélectionnez l’interface qui porte réellement les adresses IP des postes (le bridge ou l’interface VLAN), et non ses ports membres.

## Noms d’application et d’hôte

Cet exporteur n’a pas de champ d’application ni d’hôte : le volume est attribué uniquement aux adresses exclusives à un service, et la preuve DNS couvre le reste.

## Vérification

- Status > Services : `softflowd` est démarré.
- Diagnostics > Packet Capture : interface LAN (ou l’interface de sortie vers la sonde), protocole UDP, port 2055 (ou 4739) ; confirmez la présence de paquets de `192.0.2.1` vers `192.0.2.10`.
- Shell (facultatif) : `softflowctl dump-flows` (s’il est présent) liste les flux actifs avec des adresses sources privées.

Sur la sonde : les **Entrées des dernières 24 heures** de la vue d’ensemble affichent les paquets, les flux et les gabarits de `192.0.2.1` en quelques minutes.
