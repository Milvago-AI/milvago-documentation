---
sidebar_position: 2
title: Clés API et serveur MCP
---

# Clés API et serveur MCP

## Accéder à l’écran

Dans la barre latérale, cliquez sur votre bloc utilisateur en bas à gauche, puis sur **Mon profil**. La carte **Clés API** apparaît après la carte **Sécurité et accès** ; elle n’est pas contenue dans cette dernière. Elle utilise vos droits courants et est disponible dans les deux éditions.

Pour créer une clé :

1. Cliquez sur **Nouvelle clé API**.
2. Saisissez le nom, choisissez la durée et les permissions, puis activez éventuellement la lecture du contenu si elle est proposée.
3. Créez la clé, copiez immédiatement sa valeur secrète affichée une seule fois et vérifiez son apparition dans le tableau.

Les clés API se trouvent sur la page **Mon profil**, sous le bloc « Sécurité et accès ». Elles répondent à la question « **comment un script ou un outil externe appelle-t-il l'API** » : « Pour qu'un script ou un outil externe appelle l'API avec vos droits, sans partager votre mot de passe. »

La [référence de l’API](/api/intro) liste les opérations de lecture qu’une clé peut appeler.

## Créer une clé

Le bouton « Nouvelle clé API » ouvre le dialogue de création, plafonné à 5 clés actives par compte (« Limite de 5 clés actives atteinte : révoquez-en une pour continuer. »). Quatre réglages :

- **Nom de la clé** — une phrase humaine, par exemple « Export SIEM ».
- **Durée de validité** — 30, 90 ou 365 jours ; au-delà, la clé expire et l'écran la marque « Expirée ».
- **Permissions** — la liste des droits que **vous** portez, rien de précoché, et rien que le serveur ne vous accorderait : « Limitées à vos propres droits, et recalculées à chaque appel : la clé perd un droit dès que vous le perdez. »
- **Autoriser la lecture du contenu des prompts** — une case à part, qui ne se présente que si votre instance la propose : « À n'activer que si l'outil en a besoin : sans cette case, la clé ne voit que les métadonnées. »

![Milvago - Créer une clé](/img/docs/fr/mon-profil-cles-api-01.png)

Deux avertissements se présentent au moment où la décision se prend, pas après :

- Cocher `installers.download` et `deployment_keys.read` lit « Cette permission dépasse la durée de vie de la clé » : « Une clé qui peut télécharger l'installateur peut lire la clé de déploiement de l'organisation, qui n'expire pas. La capacité d'enrôler des postes survivra donc à l'expiration de cette clé : pour la retirer, faites tourner la clé de déploiement dans Paramètres. »
- En Enterprise, activer la lecture du contenu lit « Le texte des prompts pourra sortir vers un LLM externe » : « Cette clé ouvre aussi le serveur MCP. Un modèle branché avec elle pourra lire le texte que vos utilisateurs ont soumis, et ce texte sera transmis au fournisseur de ce modèle. Sans cette case, le même outil ne voit que les métadonnées. »

La clé secrète s'affiche **une seule fois**, dans un dialogue qui survit au rechargement de la liste : « Copiez cette clé maintenant : elle ne sera plus jamais affichée, à personne. » Si vous la perdez, révoquez la clé et créez-en une autre.

## Le tableau des clés

Colonnes : **Nom** (avec le badge ambre « Contenu » si la clé lit les contenus), **Permissions** (jusqu'à deux en toutes lettres, au-delà un badge « N permissions » avec le détail au survol), **Créée le**, **Expiration** (« Expire dans N jours », « Expire demain », ou « Expirée »), **Dernière utilisation** (« Jamais utilisée » sinon). **Révoquer** demande confirmation et prend effet immédiatement : « Tout outil utilisant « … » cessera immédiatement de s'authentifier. C'est définitif. »

![Milvago - Le tableau des clés](/img/docs/fr/mon-profil-cles-api-02.png)
## Les clés de l'organisation

Avec `apikeys.audit`, **Auditer les clés API** liste les clés créées par tous les membres de l'organisation : nom, identifiant du membre, droits et date d'expiration ou de révocation. Le secret n'est jamais affiché. Les flèches parcourent la liste, 50 clés à la fois.

Avec `apikeys.revoke`, sélectionnez **Révoquer** et confirmez pour arrêter immédiatement une clé, par exemple quand son propriétaire s'en va. Cela exige un second facteur vérifié récemment. Par défaut, seuls les propriétaires détiennent ces deux droits.

![Milvago - Les clés API de l'organisation](/img/docs/fr/mon-profil-cles-api-03.png)

:::enterprise

## Serveur MCP

Sous le tableau des clés, la carte « Serveur MCP » n'apparaît qu'en Enterprise : « Pour brancher un modèle de langage sur Milvago. Il lit le même périmètre que la console — avec les droits de la personne qui se connecte, ou ceux d'une des clés ci-dessus. » Elle donne les trois éléments de configuration :

- **Point d'entrée** — `<URL de votre console>/mcp`, à déclarer comme serveur MCP distant en HTTP ; « Le point d'entrée n'accepte que POST. »
- **Se connecter avec votre compte** — l'identifiant client public `milvago-mcp-client`, pour un client qui en réclame un ; « La plupart des clients n'ont besoin que de l'adresse ci-dessus : ils ouvrent une page de connexion, vous demandent votre accord, et le modèle lit ensuite avec vos propres droits, dans votre propre organisation. » L'échange est protégé par PKCE.
- **En-tête d'authentification** — `Authorization: Bearer <clé API>` : « Obligatoire sur toutes les méthodes, découverte comprise : sans credential, le serveur ne répond rien. Un cookie de session est refusé, jamais accepté à la place. »

Deux révisions du protocole sont servies — celle du produit et la révision publiée — et l'avis le dit pour qu'un client qui ouvre par « initialize » sache laquelle il reçoit.

Une connexion par votre compte n'est pas permanente : un connecteur resté inutilisé sept jours, et tout connecteur au bout de trente jours, vous redemande de vous connecter. Le serveur refuse aussi un jeton émis pour la console elle-même, et un connecteur qui s'inscrit seul doit demander nommément l'accès `milvago:mcp` au moment de la connexion — ce que font les connecteurs courants. Il en va de même pour toute autre application déclarée sur le fournisseur d'identité : au démarrage, Milvago retire l'accès `milvago:mcp` des accès accordés par défaut à ces applications, y compris celles créées avant cette règle.

### Lecture seule, et données non fiables

« Aucun outil ne modifie une politique, un poste, un membre ni un réglage. En revanche les réponses contiennent des données écrites par vos utilisateurs — noms de postes, libellés, et le texte des prompts si la clé y a accès : elles partent vers le fournisseur du modèle. » Le serveur MCP n'est pas un contournement : il traverse le même RBAC et la même isolation par organisation, et une clé MCP ne peut jamais écrire. Une clé API ou un jeton de connecteur MCP ne liste jamais que les membres de sa propre organisation, jamais ceux d'une organisation fille, même quand votre propre rôle porte sur un sous-arbre plus large en Enterprise.
### Outils disponibles {/* #available-tools */}

Chaque outil se limite à lire ou calculer. Un outil ne répond que si la clé ou la personne connectée détient son droit ; les réglages de confidentialité et l'isolation des organisations restent applicables.

| Sujet | Outils | Droit |
| --- | --- | --- |
| Session | `session_context`, `settings` | aucun |
| Vue d'ensemble | `overview`, `organizations`, `model_access_status` | `overview.read` |
| Postes | `devices` | `devices.read` |
| Groupes | `device_groups` | `groups.read` |
| Événements | `events`, `shadow_events`, `shadow_event`, `tool_inventory` | `events.read` |
| Conversations | `shadow_conversations`, `shadow_conversation` | `conversations.read` |
| Cartographie | `shadow_cartography` | `cartography.read` |
| Rapports | `aggregate_reports`, `discovery_summary` | `reports.aggregate` |
| Politiques | `shadow_settings`, `group_policy`, `device_policy` | `policy.read` |
| Découverte web et détection | `discovery_candidates`, `discovery_candidate_devices`, `discovery_platforms`, `discovery_platform_devices`, `detector_health`, `shadow_operations`, `shadow_metrics` | `policy.manage`. Les deux outils de postes demandent aussi `devices.read`. |
| DLP | `dlp_settings`, `dlp_group_policy`, `dlp_device_policy`, `dlp_status` | `dlp.read` |
| Tests DLP | `dlp_compile`, `dlp_evaluate` | `dlp.manage` |
| Décisions DLP | `dlp_decisions` | `dlp.decisions.read` |
| Inventaire logiciel | `discovery_applications`, `discovery_application`, `discovery_instances`, `discovery_locations`, `discovery_environments`, `discovery_environment`, `discovery_events`, `discovery_evidence`, `discovery_coverage`, `discovery_runs`, `discovery_run`, `discovery_catalog` | `discovery.read` |
| Configuration de la découverte | `discovery_system_binding` | `discovery.manage` |
| Signatures de découverte | `discovery_compile`, `discovery_evaluate` | `discovery.catalog.manage` |
| Gouvernance IA | `ai_governance_framework`, `ai_governance_effective` | `discovery.read` |
| Registres de gouvernance IA | `ai_governance_systems`, `ai_governance_policy`, `ai_governance_history` | `governance.read` |
| Administration | `members` | `members.read` |
| | `roles` | `roles.read` |
| | `privacy_policy` | `privacy.read` |
| | `audit` | `audit.read` |
| | `observability` | `observability.manage` |

Les outils qui désignent un poste peuvent aussi exiger `devices.read` et la visibilité individuelle. Le texte des prompts n'est fourni que par `shadow_event` et `shadow_conversation`, et seulement quand la clé peut lire les contenus. Voir l'[API Discovery](../avance/discovery-api.md) pour les paramètres de l'inventaire.

### L'inscription automatique des connecteurs

Quand un connecteur doit obtenir ses propres identifiants plutôt qu'une clé personnelle, l'inscription se règle dans [Paramètres](../administration/parametres.md), chez le fournisseur d'identité, avec ses hôtes autorisés et son plafond de clients.

« Dans une organisation qui exige l'authentification multifacteur, un connecteur inscrit de lui-même n'est accepté que si son jeton atteste un second facteur par sa liste de méthodes d'authentification (`amr`) ; son niveau déclaré (`acr`) n'est cru que pour le connecteur fourni par Milvago. Un jeton valable plus d'une heure est refusé, de même qu'un client qui s'est donné des mappeurs, un compte de service, ou un flux autre que le code d'autorisation avec consentement. »

:::

## Décisions DLP

Un badge DLP compte les événements porteurs d’une preuve de règle. Le détail affiche nom, identifiant et révision figés, mode, conséquence et résultat. Préparation, transmission observée, annulation, blocage et détection après transmission sont distincts. Une tentative bloquée peut rester isolée. Les filtres par règle, mode, conséquence et résultat s’appliquent aux vues et exports. Un ancien événement sans preuve reste sans attribution ; les métadonnées ne donnent pas accès au texte. Voir [Data Loss Prevention](../administration/data-loss-prevention.md).
