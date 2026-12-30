---
sidebar_position: 5
title: Réglages réseau
description: Modifier les serveurs DNS, les résolveurs, les exporteurs et les réseaux autorisés
---

# Réglages réseau

La page **Réseau** contient les adresses saisies dans l’[assistant](first-start.md#4-network). Les règles de chaque champ sont les mêmes.

![Page Réseau](/img/flyby/fr/network.png)

## Modifier une adresse

1. Ouvrez **Réseau** et modifiez les listes, une adresse par ligne.
2. Saisissez le mot de passe administrateur.
3. Sélectionnez **Enregistrer**.

La modification s’applique en quelques secondes, sans redémarrage. L’historique est conservé.

| Modification | Que faire |
| --- | --- |
| Ajouter un serveur DNS | Enregistrez, puis appliquez-y la [configuration DNS](dns.md). |
| Retirer un serveur DNS | Retirez-en d’abord la configuration. Sinon, la sonde répond `REFUSED` à ses requêtes. |
| Ajouter un exporteur | Enregistrez, puis [activez l’export](flow-export/index.md). |
| Retirer un exporteur | Ses nouveaux flux sont ignorés. Ce qu’il a déjà envoyé reste dans l’historique pendant 30 jours au plus. |
| Restreindre l’interface | Incluez le réseau depuis lequel vous vous connectez. La sonde refuse une liste qui vous bloquerait. |

Si vous ne pouvez plus joindre l’interface, [réinitialisez l’accès](administration.md#recover-access).

Cette page n’est plus disponible après une purge.
