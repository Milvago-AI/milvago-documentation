---
sidebar_position: 2
title: FortiGate (FortiOS)
description: Exporter les flux réseau de FortiGate (FortiOS) vers Milvago Flyby
---

# FortiGate (FortiOS)

:::caution

Ce guide suit la [documentation du constructeur](https://docs.fortinet.com) et n’a pas encore été validé sur un équipement physique. Les commandes et les menus peuvent différer selon la version.

:::

## Prérequis

- Un accès administrateur au FortiGate (CLI ou interface web).
- L’adresse de la sonde (`192.0.2.10`) est joignable depuis le FortiGate. Une règle ou une route peut être nécessaire si elle se trouve derrière une autre interface.
- L’adresse source de l’exporteur (`192.0.2.1`) est déclarée dans la sonde, dans l’assistant ou sur la page **Réseau**.
- FortiOS exporte du NetFlow v9 sur UDP 2055. Utilisez-le, et non IPFIX.

## Configuration

### 1. Paramètres NetFlow globaux

```
config system netflow
    set collector-ip 192.0.2.10
    set collector-port 2055
    set source-ip 192.0.2.1
    set active-flow-timeout 1
    set inactive-flow-timeout 15
    set template-tx-timeout 10
end
```

- `active-flow-timeout` est en minutes (1 minute = 60 s).
- `inactive-flow-timeout` est en secondes.
- `template-tx-timeout` est en minutes (10 = 600 s). Le compteur en paquets `template-tx-counter` peut aussi être défini ; la première limite atteinte déclenche un nouvel envoi.
- Selon la version, le collecteur peut se configurer sous `config collectors` au lieu de `collector-ip`/`collector-port` ; l’option `source-ip` peut s’appeler `interface-select-method` / `interface`. Vérifiez avec `set ?` sur votre version.
- Sur un équipement multi-VDOM, ces paramètres relèvent du VDOM de gestion/root ; consultez la documentation de votre version.

### 2. Activer l’échantillonneur sur l’interface LAN

```
config system interface
    edit "port1"
        set netflow-sampler rx
    next
end
```

`port1` est l’interface côté LAN. Valeurs : `disable`, `tx`, `rx`, `both`.

Interface web : Network > Interfaces > modifier l’interface ; l’option NetFlow n’apparaît pas dans toutes les versions, utilisez donc la CLI en cas de doute.

N’activez pas un taux d’échantillonnage autre que 1:1. N’activez pas l’échantillonneur sur l’interface WAN.

## Vérifier que l’export se fait avant le NAT

- Utilisez `set netflow-sampler rx` sur l’interface LAN. `rx` enregistre le trafic à son entrée dans le FortiGate, avant le NAT source appliqué par la règle de pare-feu : les adresses des postes sont donc préservées.
- Évitez `tx` ou `both` sur l’interface WAN : ces flux portent l’adresse traduite.
- Avec `both` sur l’interface LAN, le trafic retour est aussi exporté (toujours avec des adresses internes) ; c’est accepté, mais cela double le volume. `rx` seul suffit pour un premier essai.
- Réserve connue : vérifiez sur votre version que les sessions traitées par le déchargement matériel (accélération NP/SoC) sont bien exportées sur l’interface. Si les volumes semblent faibles, testez avec le déchargement désactivé sur la règle concernée.

## Noms d’application et d’hôte

NetFlow v9 transporte déjà l’identifiant d’application (IE 95) et envoie la table des applications en options : il n’y a donc rien à ajouter aux paramètres du collecteur. La règle de pare-feu doit avoir un profil Application Control pour que les applications soient identifiées.

## Vérification

Sur le FortiGate :

```
diagnose test application sflowd 3
```

La commande peut varier selon la version. Vérifiez que les compteurs du collecteur augmentent.

Vous pouvez aussi capturer le trafic pour le confirmer :

```
diagnose sniffer packet any "host 192.0.2.10 and udp port 2055" 4 10
```

Sur la sonde : les **Entrées des dernières 24 heures** de la vue d’ensemble affichent les paquets, les flux et les gabarits de `192.0.2.1` en quelques minutes. Aucune alerte « exporte après traduction d’adresses » ne doit apparaître.
