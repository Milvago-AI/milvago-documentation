---
sidebar_position: 1
title: Administrer la sonde
description: Mises à jour, accès perdu, état de santé, sauvegarde et certificat
---

# Administrer la sonde

## Mettre à jour la sonde {/* #update-the-probe */}

Le catalogue des services d’IA fait partie de l’image. Mettez à jour l’image pour l’actualiser.

1. [Téléchargez et vérifiez la nouvelle image](installation.md#download-the-image). La page d’installation indique la version actuelle.
2. Arrêtez et supprimez le conteneur avec `docker stop flyby`, puis `docker rm flyby`. Conservez le volume `flyby-data`.
3. Démarrez la nouvelle image avec les mêmes options et le même volume.
4. Ouvrez la vue d’ensemble et vérifiez les alertes. Si des domaines ont été ajoutés, appliquez de nouveau la configuration DNS.

Quand une mise à jour modifie la base de données, la sonde en fait d’abord une copie dans le volume de données. La copie est supprimée au bout de 7 jours, ou immédiatement lors d’une purge. Ne copiez jamais vous-même le fichier de la base pendant que la sonde tourne.

La configuration est conservée : l’assistant ne redémarre pas.

## Sauvegarder {/* #back-up */}

Enregistrez les rapports dont vous avez besoin en les téléchargeant. Ce sont les seuls résultats à conserver.

Pour copier tout le volume, arrêtez d’abord le conteneur. La copie contient les mêmes données que la sonde : protégez-la et supprimez-la à la fin de la durée de conservation.

## Récupérer l’accès {/* #recover-access */}

Exécutez ces commandes sur l’hôte du conteneur :

| Besoin | Commande |
| --- | --- |
| Réinitialiser le mot de passe administrateur | `docker exec -it flyby flyby-cli reset-password` |
| Autoriser de nouveau tous les réseaux à accéder à l’interface | `docker exec -it flyby flyby-cli reset-ui-access` |
| Afficher la version | `docker exec -it flyby flyby-cli version` |

Le nouveau mot de passe est saisi deux fois et n’est pas affiché. La commande met fin à toutes les sessions et lève un verrouillage de connexion.

Après `reset-ui-access`, restreignez de nouveau les réseaux sur la [page Réseau](network.md).

## Vérifier l’état de santé

L’image inclut un contrôle de santé que votre moteur de conteneurs peut utiliser. Pour le lancer vous-même :

```bash
docker exec flyby flyby-cli health
```

Il échoue si la sonde ne répond pas, ne peut pas enregistrer ses données ou dispose de moins de 256 Mio libres. Un exporteur qui n’envoie rien ne le fait pas échouer : la vue d’ensemble affiche une alerte à la place.

## Certificat de l’interface

La sonde crée un certificat auto-signé valable 825 jours. Elle le remplace au démarrage pendant les 30 derniers jours. L’empreinte change alors et le navigateur avertit de nouveau : comparez-la avec celle du journal.

## Aider à améliorer le catalogue {/* #help-improve-the-catalog */}

Cette commande produit un fichier CSV des adresses de services dont le type est inconnu :

```bash
docker exec flyby flyby-cli export-unknown > unknown.csv
```

Il contient uniquement des adresses de services et des domaines du catalogue. Rien n’est envoyé automatiquement : relisez le fichier, puis transmettez-le à Milvago si vous le souhaitez.
