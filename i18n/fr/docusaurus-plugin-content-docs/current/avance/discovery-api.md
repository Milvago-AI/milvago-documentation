---
sidebar_position: 7
title: API et MCP de la découverte
---

# API et MCP de la découverte

`GET /api/discovery/inventory`, `GET /api/detection/candidates` et le détail des postes d'une plateforme connue renvoient `window_days` pour la présence web courante : `min(31, event_retention_days)`. Cette fenêtre borne les compteurs courants indépendamment de la conservation des observations. Elle ne modifie ni l'état des logiciels locaux ni les décisions de revue des candidats.

Fournir des dates d'observation à l'inventaire courant ou aux candidats renvoie HTTP **409** avec `error: "async_required"` ; les dates ne sont jamais ignorées silencieusement. Utilisez `POST /api/history/jobs` avec la famille inventaire et suivez la tâche authentifiée et ses pages. Les capacités historiques et les droits courants restent applicables. Les périodes interactives d'événements, conversations, cartographie et exports supérieures à 31 jours renvoient également `async_required` ; les routes de détails identifiés conservent l'accès sur la rétention configurée.

Cette référence s’adresse aux administrateurs qui automatisent la consultation ou connectent un assistant. Accordez à la clé API ou à la connexion MCP uniquement les droits utiles à l’action prévue. Consultez [Inventaire IA](../monitoring/ai-applications.md) pour interpréter les observations.

## Recherche unifiée de l’inventaire

Les listes de postes derrière une plateforme ou un domaine candidat demandent `policy.manage` et `devices.read`.

Les détails des environnements et les destinations de fournisseur locales demandent aussi `devices.read`. Sans ce droit, la recherche globale les ignore et le filtre d’environnement est indisponible ; les services web conservent leur droit distinct `policy.manage`. Avec `identity=aliases`, les détails d’environnement et destinations locales sont exclus de la recherche afin de ne pas retrouver indirectement le vrai nom d’un poste.

`GET /api/discovery/inventory` renvoie `items`, le `total` exact des correspondances et `next_cursor`. Chaque source garde son droit : `discovery.read` pour la découverte locale, `policy.manage` pour les observations web et `events.read` pour l’inventaire natif Enterprise. La visibilité individuelle est nécessaire. Une clé sans source autorisée reçoit 403.

Utilisez les paramètres `app`, `service`, `device`, `vendor`, `type`, `environment`, `source`, `state` ou `query`. Déclarez chaque champ regex avec un paramètre `regex` répété. Exemple : `?service=gemini%7Cgpt&regex=service&device=%5ELT-COM&regex=device&limit=50`. `device` désigne le nom affiché du poste et nécessite `devices.read` ; sans ce droit, `query` n’examine pas les noms des postes. `identity=aliases` recherche uniquement les alias.

Conservez les mêmes filtres avec le curseur retourné. La page contient 1 à 100 lignes. Les champs acceptent 20 valeurs au maximum, chacune limitée à 200 octets UTF-8 ; `query` accepte une valeur de 100 octets. La validation regex et le délai de cinq secondes s’appliquent avant le retour des résultats. La résolution des noms échoue explicitement au-delà de 10000 postes. Une limite ou un dépassement de délai renvoie une erreur, pas un résultat partiel. Un éditeur ou une attribution absent reste inconnu. Cette lecture HTTP n’ajoute aucun outil MCP.

## API et MCP {/* #api-and-mcp */}

Les [clés API](../mon-profil/cles-api.md) conservent uniquement l’intersection de leurs droits et des droits actuels de leur créateur. Les rôles personnalisés et clés existants ne sont pas élargis automatiquement.

| Action | Droit et endpoint |
| --- | --- |
| Lire applications, environnements, activité, preuves, visibilité et collectes | `discovery.read` ; `GET /api/discovery/applications`, `GET /api/discovery/environments`, `GET /api/discovery/events`, `GET /api/discovery/evidence/{id}`, `GET /api/discovery/coverage`, `GET /api/discovery/runs`. Les détails par poste exigent aussi `devices.read`. |
| Télécharger une liaison du collecteur Linux ou Windows | `discovery.manage` et `devices.read` ; `GET /api/discovery/devices/{id}/system-binding`. Visibilité individuelle du poste requise ; données publiques de liaison uniquement. |
| Examiner une application | `discovery.manage` ; `PUT /api/discovery/applications/{id}/review`. |
| Configurer les sources | `discovery.manage` ; `GET`/`PUT /api/discovery/settings`. Enregistrer exige une session interactive, un motif et une MFA récente. |
| Éditer, valider, simuler et publier le catalogue | `discovery.catalog.manage` ; `GET`/`PUT /api/discovery/catalog/draft`, `POST /api/discovery/catalog/compile`, `POST /api/discovery/catalog/evaluate`, `POST /api/discovery/catalog/publish`. Publier exige une session interactive, un motif et une MFA récente. |
| Demander ou annuler une collecte | `discovery.run` ; `POST /api/discovery/runs` ou `POST /api/discovery/runs/{id}/cancel`. Les sources déjà approuvées restent la limite. |
| Synthèse agrégée | `reports.aggregate` ; `GET /api/discovery/summary`, sous réserve du seuil d’anonymat effectif. |

Les listes acceptent `limit` jusqu’à 100 et renvoient des curseurs. Les détails d’environnement exigent `device_id` ; fournissez `scope` pour sélectionner l’environnement exact. Les relations renvoient `relations_next_cursor`, à transmettre comme `cursor` à la requête suivante.

Le MCP Enterprise expose des lectures bornées préfixées `discovery_`, plus `discovery_compile` et `discovery_evaluate` pour valider et simuler sans modifier les données. Il ne peut ni activer les sources, ni lancer une collecte, ni publier le catalogue, ni changer une décision de revue. Les contrôles de droits par poste et de confidentialité restent ceux de l’API. L’outil MCP `discovery_system_binding` exporte la même liaison publique Linux ou Windows avec `discovery.manage`, `devices.read` et la visibilité individuelle du poste.

`GET /api/discovery/coverage?device_id=…` filtre les sources de visibilité d’un poste avant pagination, y compris les rapports manquants. Le MCP Enterprise accepte le même argument facultatif `device_id` sur `discovery_coverage`. Conservez le filtre du poste avec le curseur renvoyé. Ces lectures exigent toujours `discovery.read`, `devices.read` et la visibilité individuelle.

## Autorisation par poste et NIST

`GET /api/discovery/applications/{id}/locations` regroupe les emplacements complets par poste avec `discovery.read`, `devices.read` et la visibilité individuelle. `GET /api/discovery/applications/{id}/instances?device_id=…` filtre les preuves d’un poste. Les emplacements distinguent les évaluations actuelles de présence et d’exécution.

| Action | Droit et endpoint |
| --- | --- |
| Lire la couverture NIST | `discovery.read` ; `GET /api/ai-governance/framework`. |
| Lire l’autorisation effective d’un poste | `discovery.read`, `devices.read` et visibilité individuelle ; `GET /api/ai-governance/effective?device_id=…&application_id=…`. |
| Lire la politique ou les décisions | `governance.read` et visibilité individuelle ; `GET /api/ai-governance/policy`, `GET /api/ai-governance/history`. |
| Valider un brouillon YAML/JSON | `governance.manage` ; `POST /api/ai-governance/validate` avec `source`. Aucun enregistrement ni publication. |
| Publier un document | `governance.manage` ; `PUT /api/ai-governance/policy` avec `revision`, `document` et `reason`. Session interactive, visibilité individuelle et second facteur récent obligatoires. |
| Lire les exceptions d’un poste | `governance.read` ou `ai.governance.approve`, `devices.read` et visibilité individuelle ; `GET /api/ai-governance/exceptions?device_id=…`. |
| Approuver ou révoquer une exception | `ai.governance.approve`, `devices.read` et visibilité individuelle ; `POST /api/ai-governance/exceptions` ou `POST /api/ai-governance/exceptions/{id}/revoke`. Session interactive, motif et second facteur récent obligatoires. L’approbation exige aussi `device_id`, `rule_id`, la `revision` actuelle et `expires_at`. |

Le MCP Enterprise ajoute `discovery_locations`, le filtre facultatif `device_id` de `discovery_instances` et les outils de lecture `ai_governance_framework`, `ai_governance_policy`, `ai_governance_effective` et `ai_governance_history`. Il ne publie pas de règle et n’approuve pas d’exception. Consultez [Autorisations IA et NIST](../administration/ai-governance.md) pour les priorités, les limites de preuve et l’expiration des exceptions.

Un approbateur délégué n’a pas besoin de `governance.manage`. Avec `ai.governance.approve`, `devices.read` et la visibilité individuelle, `GET /api/ai-governance/approval-options?device_id=…&application_id=…` renvoie seulement les options d’exception applicables et leur révision. La lecture des exceptions accepte `governance.read` ou `ai.governance.approve`, avec `devices.read` et la visibilité individuelle. Approuver une exception ne donne pas le droit de publier une politique.

## Registre des systèmes IA déclarés

La lecture de `GET /api/ai-governance/systems` nécessite `governance.read` et la visibilité individuelle. Le résultat contient `revision` et `document`, dont la version 1 comporte une liste `systems`. Avec `governance.manage`, enregistrez le document complet par `PUT` sur le même endpoint, avec sa `revision` actuelle et un `reason` : une session interactive et une MFA récente sont requises. Les clés API ne peuvent pas modifier le registre.

`POST /api/ai-governance/systems/validate` accepte une chaîne YAML ou JSON dans `source`, avec `governance.manage`. Il valide le format sans enregistrer. Le registre accepte 128 déclarations, 16 valeurs par liste et un document de 256 Kio au total. Les groupes et postes sont vérifiés dans l’organisation lors de l’enregistrement.

Le MCP Enterprise propose l’outil de lecture `ai_governance_systems`, avec `governance.read` et les mêmes contrôles de visibilité. Aucune opération MCP ne modifie le registre. Une modification du registre conserve les révisions des politiques d’autorisation et les exceptions des postes.
