---
sidebar_position: 2.5
title: Installation Enterprise
description: Préparer le serveur, installer Milvago Enterprise et le vérifier avant d'inscrire des postes.
tags: [Enterprise]
---

# Installer Milvago Enterprise

Milvago Enterprise ne se télécharge pas depuis l'adresse publique de Community. Milvago AI fournit le paquet d'installation, l'accès aux images et une licence pour votre instance. Cette page décrit ce qu'il faut préparer, l'ordre des opérations et les vérifications. Les instructions livrées avec votre version donnent les commandes exactes.

## 1. Préparer le serveur

- Un serveur Linux avec Docker, dimensionné selon les [prérequis techniques](../introduction/hardware-requirements.md).
- Un compte non root dédié à l'installation.
- L'adresse HTTPS définitive de la console, par exemple `https://milvago.example.com`, avec son enregistrement DNS et son certificat.
- Un reverse proxy HTTPS devant Milvago. Conservez l'en-tête `Host` et envoyez `X-Forwarded-Proto: https`.
- Une horloge synchronisée, nécessaire aux codes de second facteur.
- Un serveur SMTP pour les invitations et les messages de réinitialisation du mot de passe.
- Un emplacement de sauvegarde hors du serveur, et un gestionnaire de secrets pour les clés.

## 2. Demander la livraison à Milvago AI

Avant la date d'installation, vérifiez que vous disposez :

- du paquet de la version et de ses instructions ;
- des identifiants qui donnent accès aux images Enterprise ;
- d'un contact pour obtenir la licence une fois l'identifiant d'instance connu.

Ne mettez pas les identifiants dans des tickets, des e-mails ou des fichiers versionnés. Ne remplacez aucun fichier du paquet : son contenu est vérifié avant usage.

## 3. Préparer, puis ouvrir

L'installation comporte deux phases.

1. La **préparation** contrôle la version et prépare le stockage, l'identité et la configuration privée. La console reste fermée aux utilisateurs.
2. Le **démarrage** n'ouvre le trafic qu'après la réussite des contrôles du stockage, de l'identité, de la sauvegarde et de la disponibilité.

Si un contrôle échoue, laissez le trafic fermé, corrigez la cause affichée et relancez la même phase. Ne supprimez pas les volumes de la base de données et ne contournez pas le contrôle.

## 4. Terminer la configuration

1. Ouvrez l'adresse de la console. L'assistant de [première installation](premiere-installation.md) apparaît.
2. Saisissez le jeton d'installation.
3. Copiez l'**identifiant d'instance**, envoyez-le à Milvago AI, puis collez la licence reçue. Enterprise exige une licence.
4. Créez le compte administrateur, puis réglez la sécurité, l'organisation, la messagerie et la confidentialité.
5. Connectez-vous et confirmez l'URL publique dans **Administration → Paramètres**.

Une licence appartient à une instance. Une nouvelle base de données a un nouvel identifiant et nécessite une nouvelle licence.

## 5. Vérifier avant d'inscrire des postes

- `/health/live` répond et `/readyz` indique que le stockage est prêt.
- La licence est **Valide** et sa limite de postes correspond à votre offre.
- Un e-mail de test arrive.
- Une sauvegarde a été restaurée dans un environnement isolé, avec les clés de chiffrement.

Ensuite, [installez les composants](composants.md) sur quelques postes pilotes avant le reste du parc.

## Sauvegarder et mettre à jour

Sauvegardez ensemble la base métier, la base d'identité, la configuration privée et les clés de chiffrement. Une base sans ses clés est illisible. Gardez une copie hors du serveur.

Pour une mise à jour, prévoyez une fenêtre de maintenance, vérifiez la dernière sauvegarde, puis suivez les instructions de la nouvelle version. Conservez les mêmes volumes, configuration et clés. Après la mise à jour, refaites les vérifications ci-dessus.

## Si l'instance ne s'ouvre pas

- `/readyz` renvoie `503` : le stockage n'est pas prêt. Vérifiez PostgreSQL et les journaux de préparation.
- **Licence requise**, ou `402 license_required` : saisissez une licence valide pour cette instance. Voir [Paramètres](../administration/parametres.md#licence).
- `504` au niveau du proxy : Milvago n'a pas répondu à temps. Vérifiez l'adresse cible du proxy, puis le serveur et la base de données.

Voir aussi [Dépannage](../avance/depannage.md) et [Variables d'environnement](variables-environnement.md).
