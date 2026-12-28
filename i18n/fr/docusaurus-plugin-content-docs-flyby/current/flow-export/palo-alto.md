---
sidebar_position: 4
title: Palo Alto Networks (PAN-OS)
description: Exporter les flux réseau de Palo Alto Networks (PAN-OS) vers Milvago Flyby
---

# Palo Alto Networks (PAN-OS)

:::caution

Ce guide suit la [documentation du constructeur](https://docs.paloaltonetworks.com) et n’a pas encore été validé sur un équipement physique. Les commandes et les menus peuvent différer selon la version.

:::

## Prérequis

- Un accès administrateur au pare-feu (interface web ou CLI), et la possibilité de faire un commit.
- PAN-OS exporte **uniquement NetFlow v9** ; utilisez UDP 2055. IPFIX n’est pas disponible sur cette plateforme.
- La sonde (`192.0.2.10`) est joignable depuis le pare-feu.
- L’adresse depuis laquelle le pare-feu exporte (ici `192.0.2.1`) est déclarée dans la sonde, dans l’assistant ou sur la page **Réseau**.
- Pas d’échantillonnage : exportez tous les flux (1:1). Si un échantillonnage est appliqué, les volumes sont extrapolés et les connexions courtes peuvent être manquées ; le rapport le signale.
- L’interface LAN est une interface de couche 3 (par exemple `ethernet1/2`). NetFlow n’est pas disponible sur tous les types d’interface (par exemple les interfaces de couche 2 ou les tunnels) ; consultez la documentation de votre version.

## Configuration (interface web)

### 1. Profil de serveur NetFlow

Device > Server Profiles > NetFlow > Add :

- Name : `FLY-NETFLOW`
- Template Refresh Rate : 10 minutes (et le compteur de paquets, s’il est proposé, laissé à sa valeur par défaut)
- Active Timeout : 1 minute (= 60 s)
- Export Enterprise Fields : laissez désactivé, sauf si vous voulez l’App-ID (voir plus bas la section sur les noms d’application et d’hôte)
- Servers > Add : name `probe`, NetFlow Server `192.0.2.10`, Port `2055`

PAN-OS n’a pas de temporisation d’inactivité distincte ; les flux sont aussi exportés à la fin d’une session.

### 2. Affecter le profil à l’interface LAN

Network > Interfaces > Ethernet > `ethernet1/2` > Config (ou Advanced) > **NetFlow Profile** = `FLY-NETFLOW` > OK.

### 3. Adresse source de l’exporteur

Par défaut, l’export part de l’interface choisie par la route vers la sonde. Pour imposer `192.0.2.1`, définissez une route de service : Device > Setup > Services > Service Route Configuration > Customize > NetFlow > choisissez l’interface/adresse source. Faites ensuite un commit.

## Configuration (ébauche CLI)

```
set shared server-profile netflow FLY-NETFLOW export-enterprise-fields no
set shared server-profile netflow FLY-NETFLOW template-refresh-rate minutes 10
set shared server-profile netflow FLY-NETFLOW active-timeout 1
set shared server-profile netflow FLY-NETFLOW server probe host 192.0.2.10 port 2055
set network interface ethernet ethernet1/2 layer3 netflow-profile FLY-NETFLOW
commit
```

La syntaxe varie selon la version ; utilisez la complétion `?` pour la confirmer.

## Vérifier que l’export se fait avant le NAT

- Affectez le profil NetFlow à la seule interface **interne (LAN)**, pour que les flux soient observés côté LAN, là où l’adresse du poste est encore présente.
- Ne l’affectez **pas** à l’interface côté Internet (untrust) : les enregistrements y portent des adresses traduites.
- Réserve connue : les enregistrements contiennent les adresses d’origine telles que vues sur l’interface d’entrée ; confirmez sur votre version que le champ d’adresse source est bien celui d’avant le NAT (voir Vérification). Si des champs NAT sont exportés en éléments supplémentaires, la sonde utilise uniquement les champs standard d’adresse source/destination listés dans [Exporter les flux réseau](index.md#requirements).

## Noms d’application et d’hôte

Dans Device > Server Profiles > NetFlow, cochez **PAN-OS Field Types**. Le profil exporte alors l’App-ID (champ 56701). L’ébauche CLI ci-dessus laisse les champs Enterprise désactivés : activez-les pour exporter l’App-ID (vérifiez le nom exact de l’option sur l’équipement).

## Vérification

- Sur le pare-feu, confirmez que le profil figure sur l’interface (Network > Interfaces) et que le commit a réussi.
- Capturez côté sonde le trafic `udp port 2055` venant de `192.0.2.1`. Les adresses sources contenues dans les enregistrements de flux doivent être celles des postes.
- Sur la sonde, les **Entrées des dernières 24 heures** affichent les paquets, les flux et les gabarits de `192.0.2.1` en quelques minutes. Aucune alerte « exporte après traduction d’adresses » ne doit apparaître.
