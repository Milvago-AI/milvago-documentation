---
sidebar_position: 5
title: MikroTik (RouterOS)
description: Exporter les flux réseau de MikroTik (RouterOS) vers Milvago Flyby
---

# MikroTik (RouterOS)

:::caution

Ce guide suit la [documentation du constructeur](https://help.mikrotik.com) et n’a pas encore été validé sur un équipement physique. Les commandes et les menus peuvent différer selon la version.

:::

## Prérequis

- Un accès administrateur au routeur (WinBox, WebFig ou CLI).
- Traffic Flow prend en charge NetFlow v9 et IPFIX (RouterOS v7) ; n’utilisez pas la version 5 (non prise en charge par la sonde).
- La sonde (`192.0.2.10`) est joignable depuis le routeur.
- L’adresse source de l’exporteur `192.0.2.1` est attribuée au routeur et déclarée dans la sonde, dans l’assistant ou sur la page **Réseau**.
- Le LAN est une interface bridge, ici `bridge-lan`.

## Configuration

### 1. Activer Traffic Flow sur la seule interface LAN

```
/ip traffic-flow
set enabled=yes interfaces=bridge-lan \
    active-flow-timeout=1m inactive-flow-timeout=15s \
    cache-entries=128k
```

Ne laissez pas `interfaces=all` (voir ci-dessous). N’activez pas `packet-sampling`.

WinBox : IP > Traffic Flow > Settings.

### 2. Cible (la sonde)

NetFlow v9, UDP 2055 :

```
/ip traffic-flow target
add dst-address=192.0.2.10 port=2055 version=9 \
    src-address=192.0.2.1 \
    v9-template-refresh=20 v9-template-timeout=10m
```

IPFIX à la place, UDP 4739 :

```
/ip traffic-flow target
add dst-address=192.0.2.10 port=4739 version=ipfix \
    src-address=192.0.2.1
```

- `v9-template-timeout=10m` (600 s) respecte l’exigence d’envoi des gabarits. La cible IPFIX dispose d’une option de gabarit équivalente sur certaines versions ; vérifiez avec `?` sur la vôtre.
- `src-address` doit correspondre à l’exporteur déclaré.
- Choisissez une valeur de `cache-entries` suffisante pour votre nombre de connexions ; si le cache se remplit, des flux sont perdus.

## Vérifier que l’export se fait avant le NAT

- Traffic Flow rend compte des interfaces que vous indiquez. Avec `interfaces=bridge-lan`, les paquets sont observés côté LAN, là où l’adresse du poste est encore présente.
- N’utilisez **pas** `interfaces=all` et n’incluez pas l’interface WAN : les flux vus sur l’interface WAN portent l’adresse traduite (masquerade) et dupliqueraient aussi le trafic.
- Si les ports LAN sont des ports de bridge, indiquez le bridge lui-même (`bridge-lan`), et non les ports individuels.
- Réserve connue : les connexions traitées par FastTrack ne sont plus vues par Traffic Flow après les premiers paquets, les volumes peuvent donc être sous-estimés. Désactivez la règle FastTrack (`/ip firewall filter`) pendant la collecte si le routeur supporte la charge. Le déchargement matériel du bridge peut aussi masquer du trafic à Traffic Flow ; vérifiez sur votre modèle.

## Noms d’application et d’hôte

Cet exporteur n’a pas de champ d’application ni d’hôte : le volume est attribué uniquement aux adresses exclusives à un service, et la preuve DNS couvre le reste.

## Vérification

```
/ip traffic-flow print
/ip traffic-flow target print
/tool sniffer quick ip-address=192.0.2.10 port=2055
```

- Le sniffer doit montrer des paquets UDP de `192.0.2.1` vers `192.0.2.10:2055` (ou 4739).
- Examinez quelques contenus capturés, ou `/ip firewall connection print`, pour confirmer que les adresses des postes sont bien celles du LAN.

Sur la sonde : les **Entrées des dernières 24 heures** de la vue d’ensemble affichent les paquets, les flux et les gabarits de `192.0.2.1` en quelques minutes.
