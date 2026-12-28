---
sidebar_position: 3
title: Cisco IOS XE
description: Exporter les flux réseau de Cisco IOS XE vers Milvago Flyby
---

# Cisco IOS XE

:::caution

Ce guide suit la [documentation du constructeur](https://www.cisco.com/c/en/us/support/index.html) et n’a pas encore été validé sur un équipement physique. Les commandes et les menus peuvent différer selon la version.

:::

## Prérequis

- Un accès EXEC privilégié ; une plateforme et une licence qui prennent en charge Flexible NetFlow.
- L’interface source de l’exporteur porte `192.0.2.1`, et cette adresse est déclarée dans la sonde, dans l’assistant ou sur la page **Réseau**.
- La sonde (`192.0.2.10`) est joignable depuis le routeur (VRF le cas échéant).
- Utilisez `netflow-v9` sur UDP 2055, ou `ipfix` sur UDP 4739.

## Configuration

### 1. Enregistrement de flux (flow record)

```
flow record FLY-RECORD-V4
 match ipv4 source address
 match ipv4 destination address
 match ipv4 protocol
 match transport source-port
 match transport destination-port
 collect transport tcp flags
 collect counter bytes long
 collect counter packets long
 collect timestamp absolute first
 collect timestamp absolute last
```

- Sur les anciennes versions, les lignes d’horodatage sont `collect timestamp sys-uptime first` / `last`.
- Pour IPv6, créez un second enregistrement avec `match ipv6 source address`, `match ipv6 destination address`, `match ipv6 protocol` et les mêmes lignes transport/collect.

### 2. Exporteur de flux (flow exporter)

```
flow exporter FLY-EXPORTER
 destination 192.0.2.10
 source GigabitEthernet0/2
 transport udp 2055
 export-protocol netflow-v9
 template data timeout 600
```

- `source` doit être l’interface dont l’adresse est `192.0.2.1` (une loopback convient).
- Pour IPFIX : `transport udp 4739` et `export-protocol ipfix`.
- Avec une VRF, ajoutez `vrf <name>` sous l’exporteur si la sonde est dans cette VRF.

### 3. Moniteur de flux (flow monitor)

```
flow monitor FLY-MONITOR-V4
 record FLY-RECORD-V4
 exporter FLY-EXPORTER
 cache timeout active 60
 cache timeout inactive 15
```

Répétez pour IPv6 avec `FLY-RECORD-V6` si nécessaire.

### 4. Application sur l’interface LAN

```
interface GigabitEthernet0/1
 ip flow monitor FLY-MONITOR-V4 input
```

Si vous avez créé le moniteur IPv6, ajoutez aussi `ipv6 flow monitor FLY-MONITOR-V6 input` à l’interface.

Flexible NetFlow n’est pas échantillonné sauf si vous configurez un échantillonneur ; n’en ajoutez pas.

## Vérifier que l’export se fait avant le NAT

- Appliquez le moniteur en `input` sur l’interface **inside** (LAN). Les traitements en entrée ont lieu avant la traduction NAT vers l’extérieur : l’adresse propre du poste est donc enregistrée.
- Ne l’appliquez **pas** en `output` sur l’interface outside, ni en `input` sur l’interface outside côté Internet : ces enregistrements contiennent des adresses traduites.
- Réserve connue : l’ordre entre NetFlow et NAT dans la chaîne de traitement peut différer selon la plateforme et la version (par exemple pour le trafic de l’intérieur vers l’extérieur sur certains modèles ASR/ISR). Si la sonde signale « exporte après traduction d’adresses », comparez les adresses sources exportées avec une capture et déplacez le moniteur.

## Noms d’application et d’hôte

Utilisez Flexible NetFlow en IPFIX. Dans l’enregistrement de flux, ajoutez `collect application name` et, facultativement, `collect application http host`. Sur l’exporteur, ajoutez `option application-table` pour que la sonde puisse convertir les identifiants d’application en noms.

## Vérification

```
show flow monitor FLY-MONITOR-V4 cache
show flow exporter FLY-EXPORTER statistics
show flow interface GigabitEthernet0/1
```

- Le cache affiche des adresses sources qui sont celles des postes (privées), et non l’adresse du pool NAT.
- Les statistiques de l’exporteur montrent un nombre de paquets envoyés en hausse et aucun échec d’envoi.

Sur la sonde : les **Entrées des dernières 24 heures** de la vue d’ensemble affichent les paquets, les flux et les gabarits de `192.0.2.1` en quelques minutes.
