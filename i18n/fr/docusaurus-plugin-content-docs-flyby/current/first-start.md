---
sidebar_position: 4
title: Assistant de premier démarrage
description: Les six étapes qui configurent une nouvelle sonde
---

# Assistant de premier démarrage

L’assistant compte six étapes. Rien n’est collecté tant que vous n’avez pas terminé la dernière. Vous pouvez partir et revenir : les étapes terminées sont conservées.

Flyby n’exige ni clé d’activation ni compte en ligne.

## 1. Administrateur

![Étape Administrateur](/img/flyby/fr/setup-administrator.png)

| Champ | Ce qu’il faut saisir |
| --- | --- |
| **Jeton d’installation** | La valeur affichée dans le journal du conteneur. Elle ne sert qu’une fois. |
| **Nom d’utilisateur** | De 1 à 64 caractères visibles |
| **Mot de passe** | De 12 à 128 caractères. Les mots de passe courants et le nom d’utilisateur sont refusés. |
| **Confirmez le mot de passe** | Le même mot de passe |

C’est le seul compte de la sonde. Il n’existe aucun mot de passe par défaut.

Si le jeton est refusé, copiez-le de nouveau depuis `docker logs flyby`, sans les guillemets :

![Message affiché quand le jeton d’installation est incorrect](/img/flyby/fr/setup-administrator-error.png)

## 2. Organisation

![Étape Organisation](/img/flyby/fr/setup-organization.png)

Saisissez le nom de l’organisation diagnostiquée, 200 caractères au plus. Il apparaît dans la vue d’ensemble et sur la couverture du rapport. Il reste sur la sonde.

## 3. Outils autorisés

![Étape Outils autorisés, avec deux services sélectionnés](/img/flyby/fr/setup-tools.png)

Sélectionnez les services d’IA que l’organisation autorise. Aucun n’est sélectionné par défaut. Vous pouvez [modifier la liste](tools.md) à tout moment.

## 4. Réseau {/* #4-network */}

![Étape Réseau, avec les serveurs DNS, le résolveur amont, les exporteurs et le réseau d’administration](/img/flyby/fr/setup-network.png)

Saisissez une adresse par ligne, en IPv4 ou en IPv6.

| Champ | Ce qu’il faut saisir | Obligatoire |
| --- | --- | --- |
| **Serveurs DNS du client autorisés à interroger la sonde** | Les serveurs qui redirigeront les domaines d’IA, pas les postes. Toute autre source reçoit `REFUSED`. | Oui |
| **Résolveurs amont** | Les résolveurs que vos serveurs DNS utilisent habituellement | Oui |
| **Exporteurs de flux autorisés** | L’adresse source de chaque pare-feu ou routeur qui exporte des flux. Sans exporteur, les services sont détectés par le DNS seul. | Non |
| **Réseaux autorisés à accéder à cette interface** | Vos réseaux d’administration, en notation CIDR, par exemple `192.0.2.0/24`. Un champ vide autorise tous les réseaux. | Non |

La sonde refuse une configuration qui ne fonctionnerait pas :

| Message | Correction |
| --- | --- |
| L’une des lignes n’est pas une adresse IP ou un réseau valide. | Retirez les noms, les ports et les adresses locales comme `127.0.0.1`. |
| Un résolveur amont ne peut pas être aussi un serveur DNS déclaré | Saisissez un autre résolveur. Les requêtes tourneraient en boucle. |
| Votre propre adresse ne figure pas dans les réseaux autorisés | Ajoutez le réseau depuis lequel vous vous connectez. |

![Message affiché quand un résolveur est aussi un serveur DNS déclaré](/img/flyby/fr/setup-network-error.png)

## 5. Réalisé par

Choisissez qui réalise le diagnostic. Ce choix modifie le rapport.

**Un partenaire, pour son client.** Saisissez le nom du partenaire, ses coordonnées et son logo. Ils figurent dans le rapport. Le logo est obligatoire : PNG ou JPEG, 512 Ko et 2000 × 2000 pixels au maximum.

![Étape Réalisé par, avec le nom, les coordonnées et le logo du partenaire](/img/flyby/fr/setup-run-by.png)

**Le client lui-même.** Aucune autre information n’est nécessaire. Le rapport renvoie les prochaines étapes vers Milvago.

![Étape Réalisé par, pour une organisation qui réalise son propre diagnostic](/img/flyby/fr/setup-run-by-customer.png)

## 6. Récapitulatif

![Étape Récapitulatif, avec tous les réglages et les liens pour les modifier](/img/flyby/fr/setup-summary.png)

Vérifiez les réglages. Utilisez les liens **Modifier** pour corriger une étape, puis sélectionnez **Terminer**. La collecte démarre et la vue d’ensemble s’ouvre, encore vide :

![Vue d’ensemble d’une nouvelle sonde, avant toute donnée](/img/flyby/fr/overview-empty.png)

Le nom de l’organisation et les informations du partenaire ne peuvent plus être modifiés après cette étape. Les [outils autorisés](tools.md) et les [réglages réseau](network.md) peuvent l’être.

Ensuite, [configurez vos serveurs DNS](dns.md).
