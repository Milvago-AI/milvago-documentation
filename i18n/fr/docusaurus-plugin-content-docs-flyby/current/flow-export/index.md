---
sidebar_position: 1
title: Exporter les flux réseau
description: Envoyer des enregistrements NetFlow v9 ou IPFIX à la sonde
---

# Exporter les flux réseau

L’export de flux permet à la sonde de mesurer le trafic vers les services d’IA. Il est facultatif : sans lui, le diagnostic repose sur le DNS seul.

## Guides

| Plateforme | Noms d’application ou d’hôte |
| --- | --- |
| [FortiGate (FortiOS)](fortigate.md) | Oui, avec le contrôle applicatif |
| [Cisco IOS XE](cisco-ios-xe.md) | Oui, en IPFIX |
| [Palo Alto Networks (PAN-OS)](palo-alto.md) | Oui, avec App-ID |
| [MikroTik (RouterOS)](mikrotik.md) | Non |
| [pfSense](pfsense.md) | Non |
| [OPNsense](opnsense.md) | Non |
| [Autre équipement](other.md) | Selon l’équipement |

:::caution

Ces guides suivent la documentation de chaque constructeur et n’ont pas encore été validés sur des équipements physiques. Les menus et les commandes peuvent différer selon la version. Testez d’abord sur un équipement pilote.

:::

Dans les exemples, la sonde est `192.0.2.10` et l’exporteur `192.0.2.1`. Remplacez-les par vos propres adresses.

## Prérequis {/* #requirements */}

- **Format :** NetFlow v9 sur UDP 2055, ou IPFIX sur UDP 4739. NetFlow v5 et sFlow ne sont pas pris en charge.
- **Emplacement :** exportez côté LAN, avant la traduction d’adresses (NAT). Après le NAT, la sonde ne peut pas compter les machines.
- **Adresse source :** elle doit correspondre à un exporteur déclaré dans l’assistant ou sur la page **Réseau**.
- **Temporisations :** 60 secondes pour les flux actifs et 15 secondes pour les flux inactifs. Envoyez les gabarits au moins toutes les 10 minutes.
- **Échantillonnage :** aucun (1:1). Avec un échantillonnage, les volumes sont extrapolés et les connexions courtes peuvent être manquées. Le rapport le signale.
- **Champs :** adresses et ports source et destination, protocole, octets, paquets, heures de début et de fin, et indicateurs TCP si disponibles.

La sonde ne conserve que les totaux des flux vers les services d’IA. Elle détruit tout le reste en mémoire.

## Noms d’application et d’hôte {/* #application-and-host-names */}

La plupart des services d’IA tournent sur une infrastructure mutualisée : une adresse seule ne permet donc pas de les identifier. Si votre pare-feu ajoute le nom de l’application ou de l’hôte à son export, la sonde peut attribuer au service le volume, les connexions et les machines.

La sonde compare chaque nom à son catalogue en mémoire. Elle détruit tout nom qui ne correspond à aucun service.

## Vérifier le fonctionnement {/* #check-that-it-works */}

Dans la vue d’ensemble, consultez les **Entrées des dernières 24 heures**. Des paquets, des flux et des gabarits doivent apparaître pour chaque exporteur en quelques minutes.

| Ce que vous voyez | Ce qu’il faut vérifier |
| --- | --- |
| Rien | L’adresse de l’exporteur déclaré, l’adresse de la sonde, le port UDP et tout pare-feu sur le chemin |
| Des paquets mais pas de gabarits | L’intervalle d’envoi des gabarits ; attendez un intervalle complet |
| Une alerte sur un export après traduction d’adresses | Déplacez l’export sur l’interface LAN, avant le NAT |
| Moins de machines que prévu | L’échantillonnage, ou une interface qui n’est pas exportée |
