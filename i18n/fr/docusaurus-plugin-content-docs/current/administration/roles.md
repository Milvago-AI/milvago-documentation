---
sidebar_position: 2
title: Rôles
---

# Rôles

Ouvrez **Administration → Rôles** avec `roles.read`. Voir [Vérifier les droits effectifs](#check-effective-permissions) pour savoir ce qu’une personne peut réellement faire. La confidentialité, l’édition et la licence peuvent limiter les actions disponibles.

Seul un propriétaire connecté à la console et ayant validé le second facteur depuis moins de cinq minutes peut créer, modifier ou supprimer un rôle. Le même contrôle protège les changements de propriétaire. Les rôles intégrés sont fixes. Réaffectez les membres avant de supprimer un rôle.

## Créer un rôle

Créez un rôle vide, dupliquez un rôle ou choisissez l’un des huit modèles. Ajustez les droits, vérifiez les prérequis et comparez le résultat avant d’enregistrer. Le modèle sert de point de départ.

- **Partir d’un modèle** remplit le rôle avec l’un des ensembles ci-dessous.
- **Dupliquer** copie un rôle existant, rôles intégrés compris.
- **Comparer avec** montre les différences avec un autre rôle.
- **Également nécessaire** liste les droits dont dépend un droit sélectionné.
- **Session interactive requise** signale un droit qu’une clé API ne peut jamais utiliser.

Si une autre personne modifie le rôle, rechargez la page et vérifiez ses changements.

| Modèle | Droits initiaux |
| --- | --- |
| Analyste sécurité | `events.read`, `conversations.read`, `cartography.read`, `devices.read`, `discovery.read`, `dlp.decisions.read`, `history.query` |
| Responsable DLP | `dlp.read`, `dlp.manage`, `dlp.publish`, `dlp.decisions.read`, `devices.read`, `groups.read` |
| Délégué à la protection des données | `privacy.read`, `privacy.manage`, `retention.read`, `retention.manage`, `audit.read`, `reports.aggregate`, `identity.reveal`, `events.read`, `conversations.read` |
| Auditeur | `audit.read`, `reports.aggregate`, `roles.read`, `history.query` |
| Technicien informatique | `devices.read`, `devices.enroll`, `devices.approve`, `devices.revoke`, `devices.assign_group`, `groups.read`, `groups.manage` |
| Responsable gouvernance IA | `devices.read`, `discovery.read`, `governance.read`, `governance.manage`, `ai.governance.approve` |
| Responsable déploiement | `installers.download`, `deployment_keys.read` |
| Direction | `overview.read`, `reports.aggregate`, `reports.export` |

## Vérifier les droits effectifs {/* #check-effective-permissions */}

Le rôle seul ne dit pas tout : en Enterprise, il peut venir d’une organisation mère.

- Pour vous-même, ouvrez **Mon profil** et sélectionnez **Droits effectifs**.
- Pour une autre personne, ouvrez **Administration → Membres** et sélectionnez **Droits effectifs** sur sa ligne. Il vous faut `roles.read`, et la personne doit appartenir à l’organisation courante.

Le panneau affiche le rôle, l’organisation indiquée par **Hérité de** le cas échéant, et les droits. **MFA** signale un droit qui exige en plus un second facteur vérifié récemment.

![Milvago - Droits effectifs](/img/docs/fr/administration-roles-03.png)

## Droits distincts

Pour préparer un brouillon DLP, accordez `dlp.read` et `dlp.manage`. Pour publier une version enregistrée, accordez `dlp.read` et `dlp.publish`. L’export des événements exige `events.read` et `exports.create`. Celui des rapports exige `reports.aggregate` et `reports.export`.

`apikeys.create` autorise la création de [clés API](../mon-profil/cles-api.md) personnelles. À chaque requête, seuls les droits sélectionnés que le créateur détient encore dans cette organisation s’appliquent. Une clé ne peut pas gérer les rôles. Les paquets contenant un identifiant de déploiement exigent `installers.download` et `deployment_keys.read`.

## Rôles intégrés

| Permission | Action | `owner` | `admin` | `viewer` | `reporter` |
| --- | --- | :---: | :---: | :---: | :---: |
| `ai.governance.approve` | Approuver les décisions de gouvernance IA | ✓ | — | — | — |
| `apikeys.audit` | Auditer les clés API | ✓ | — | — | — |
| `apikeys.create` | Créer des clés API personnelles | ✓ | ✓ | ✓ | ✓ |
| `apikeys.revoke` | Révoquer les clés API des membres | ✓ | — | — | — |
| `audit.read` | Journal d'audit | ✓ | — | — | — |
| `cartography.read` | Consulter la cartographie | ✓ | ✓ | ✓ | — |
| `content.purge` | Purger les contenus conservés | ✓ | — | — | — |
| `content.read` | Lire les contenus | ✓ | ✓ | — | — |
| `conversations.read` | Consulter les conversations | ✓ | ✓ | ✓ | — |
| `deployment_keys.read` | Consulter les clés de déploiement | ✓ | ✓ | — | — |
| `deployment_keys.revoke` | Révoquer les clés de déploiement | ✓ | ✓ | — | — |
| `deployment_keys.rotate` | Renouveler les clés de déploiement | ✓ | ✓ | — | — |
| `devices.approve` | Approuver des postes | ✓ | ✓ | — | — |
| `devices.assign_group` | Affecter les postes aux groupes | ✓ | ✓ | — | — |
| `devices.delete` | Supprimer des postes | ✓ | ✓ | — | — |
| `devices.enroll` | Enrôler des postes | ✓ | ✓ | — | — |
| `devices.read` | Voir les postes | ✓ | ✓ | ✓ | — |
| `devices.revoke` | Révoquer des postes | ✓ | ✓ | — | — |
| `discovery.catalog.manage` | Gérer les signatures de découverte | ✓ | ✓ | — | — |
| `discovery.manage` | Gérer la découverte | ✓ | ✓ | — | — |
| `discovery.read` | Consulter la découverte | ✓ | ✓ | ✓ | — |
| `discovery.run` | Lancer une découverte | ✓ | ✓ | — | — |
| `dlp.decisions.read` | Consulter les décisions DLP | ✓ | ✓ | ✓ | — |
| `dlp.manage` | Préparer et simuler la DLP | ✓ | ✓ | — | — |
| `dlp.publish` | Publier la DLP | ✓ | ✓ | — | — |
| `dlp.read` | Consulter la DLP | ✓ | ✓ | — | — |
| `events.read` | Consulter les événements | ✓ | ✓ | ✓ | — |
| `exports.create` | Exporter les événements | ✓ | ✓ | ✓ | — |
| `filters.share` | Partager des filtres | ✓ | ✓ | ✓ | — |
| `governance.manage` | Gérer la gouvernance IA | ✓ | ✓ | — | — |
| `governance.read` | Consulter la gouvernance IA | ✓ | ✓ | — | — |
| `groups.manage` | Gérer les groupes | ✓ | ✓ | — | — |
| `groups.read` | Consulter les groupes | ✓ | ✓ | ✓ | — |
| `history.query` | Interroger l’historique | ✓ | ✓ | ✓ | — |
| `identity.erase` | Effacer les identités | ✓ | — | — | — |
| `identity.reveal` | Lever les identités | ✓ | — | — | — |
| `identity.rotate` | Renouveler les alias | ✓ | — | — | — |
| `installers.download` | Télécharger les installeurs | ✓ | ✓ | — | — |
| `ldap.manage` | Gérer LDAP | ✓ | — | — | — |
| `members.assign_role` | Attribuer les rôles | ✓ | ✓ | — | — |
| `members.invite` | Inviter et importer des membres | ✓ | ✓ | — | — |
| `members.read` | Voir les membres | ✓ | ✓ | — | — |
| `members.remove` | Retirer des membres | ✓ | ✓ | — | — |
| `members.update_language` | Modifier la langue des membres | ✓ | ✓ | — | — |
| `observability.manage` | Gérer l'observabilité (Enterprise uniquement) | ✓ | — | — | — |
| `organizations.manage` | Gérer les organisations | ✓ | — | — | — |
| `overview.read` | Vue d'ensemble | ✓ | ✓ | ✓ | ✓ |
| `policy.manage` | Gérer la politique (Shadow AI) | ✓ | ✓ | — | — |
| `policy.read` | Consulter la politique Shadow AI | ✓ | ✓ | — | — |
| `privacy.manage` | Gérer la confidentialité | ✓ | ✓ | — | — |
| `privacy.read` | Consulter la confidentialité | ✓ | ✓ | — | — |
| `reports.aggregate` | Lire les rapports agrégés | ✓ | ✓ | ✓ | ✓ |
| `reports.export` | Exporter les rapports | ✓ | ✓ | ✓ | ✓ |
| `retention.manage` | Gérer les durées de conservation | ✓ | ✓ | — | — |
| `retention.read` | Consulter les durées de conservation | ✓ | ✓ | — | — |
| `roles.manage` | Gérer les rôles | ✓ | — | — | — |
| `roles.read` | Consulter les rôles | ✓ | ✓ | — | — |
| `settings.manage` | Gérer les paramètres | ✓ | ✓ | — | — |
| `sso.manage` | Gérer le SSO | ✓ | — | — | — |

## Mise à niveau

La migration répartit les anciens droits une seule fois. Les rôles existants conservent la création de clés personnelles. Après la mise à niveau, vérifiez les rôles personnalisés et les clés actives. Les clés sans droit utilisable sont révoquées. Limitez les nouveaux rôles aux droits nécessaires.
