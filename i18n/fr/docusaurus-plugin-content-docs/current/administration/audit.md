---
sidebar_position: 6
title: Journal d'audit
---

# Journal d'audit

## Accéder à l’écran

Dans la barre latérale, cliquez sur **Administration**, puis sur **Journal d’audit**. Vous devez disposer de `audit.read`.

1. Cliquez sur **Actualiser**.
2. Vérifiez que le tableau se recharge ; s’il n’existe aucune entrée visible dans votre périmètre, l’écran affiche « Aucune action journalisée ».

Le journal d'audit répond à la question « **qui a fait quoi** » sur la plateforme. Il trace les actions d'administration : changement de rôle, retrait d'accès, modification de politique, suppression d'un poste, rotation d'une clé, modification de la confidentialité — cette dernière avec le motif écrit qui l'a autorisée, affiché dans la colonne **Raison**.

L'accès exige la permission `audit.read` — dans les rôles intégrés, seul le Propriétaire la porte ; sans elle, l'écran affiche « Accès réservé au propriétaire ».

## Le tableau

Sélectionnez l’organisation concernée et actualisez le journal. Il affiche les 200 dernières actions au maximum, de la plus récente à la plus ancienne. Comparez les colonnes **Date**, **Auteur**, **Action** et **Cible**. La colonne **Raison** indique la justification écrite lorsqu’elle existe, par exemple pour un remplacement de certificat. Une action plus ancienne peut sortir de cette liste tout en restant conservée.

| Action | Ce que confirme l’entrée |
| --- | --- |
| `deployment_key.rotate` | Création ou remplacement de la clé de déploiement |
| `deployment_key.revoke` | Révocation de la clé de déploiement |
| `device.revoked` | Révocation du poste |
| `device.certificate.stage` | Certificat préparé pour l’enrôlement ou le renouvellement. Vérifiez son activation sur le même poste. |
| `device.certificate.recover` | Certificat de remplacement émis. Vérifiez la reconnexion du poste. |
| `device.certificate.activate` | Certificat du poste activé sur le serveur. Vérifiez la prochaine synchronisation de la politique. |
| `privacy.content_key.rotated` | Activation de la nouvelle clé de chiffrement des contenus |
| `vault.discovery.rewrapped` | Migration d’un lot de données privées de découverte |
| `vault.migration.complete` | Migration du coffre terminée pour la version de clé indiquée dans **Cible** |

![Milvago - Le tableau](/img/docs/fr/administration-audit-01.png)

## Conservation du journal

La base de données empêche la modification des entrées existantes. Pour une organisation active, la purge planifiée ne retire que les entrées dont la durée de conservation est écoulée. Dans Enterprise, la suppression d’une organisation entraîne aussi celle de son journal.

Consultez `audit_retention_days` dans la réponse de `GET /api/settings`. La durée par défaut est de 730 jours. Avec `settings.manage`, l’API de configuration accepte une durée de 730 à 1095 jours. Pour la réduire, vous devez utiliser une session personnelle avec une authentification multifacteur récente.
