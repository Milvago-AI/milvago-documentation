---
sidebar_position: 5
title: Variables d'environnement
---

# Variables d'environnement

Toute la configuration du serveur passe par l'environnement : la console n'en lit jamais un et rien ne se règle à chaud. Une variable manquante ou invalide arrête le serveur avec le message exact du problème — pas de repli silencieux. Les variables nécessaires dépendent aussi du rôle du processus.

## Rôles de processus

`MILVAGO_ROLE` choisit la responsabilité du processus. Sa valeur par défaut, `all`, conserve le processus combiné pour les déploiements existants. Dans Kubernetes, séparez les rôles et ne montez à chaque pod que les secrets dont il a besoin.

L'installateur et l'initialiseur des sources avec `--start` choisissent le profil compact via
`compose.compact.yaml` : migration ponctuelle, API et workers distincts. L'API ne reçoit ni
`MIGRATION_DATABASE_URL` ni `BOOTSTRAP_EMAIL`. Conservez ce profil dans vos commandes Compose
manuelles ; une commande limitée au fichier de base sélectionne le mode de compatibilité.

| Valeur | Responsabilité | Particularités |
| --- | --- | --- |
| `all` | API, maintenance, exports Enterprise et migrations | mode de compatibilité ; réunit les secrets des rôles concernés |
| `migrate` | migrations et initialisation | utilise `MIGRATION_DATABASE_URL` ; s'exécute comme Job avant l'API |
| `api` | HTTP, console et agents | ne reçoit ni URL de migration ni identité d'initialisation |
| `exports` | exports Enterprise | ne sert pas la console et n'exécute pas de migration |
| `maintenance` | travaux d'entretien | ne sert pas la console et n'exécute pas de migration |
| `partitions` | Préparer et retirer les partitions de stockage | une connexion de migration ; aucune écoute HTTP ni clé de chiffrement |
| `projector` | Reconstruire les compteurs de présence à partir des métadonnées conservées | identifiant PostgreSQL distinct ; aucune écoute HTTP ni clé de session ou de contenu |

## Obligatoires selon le rôle

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | connexion PostgreSQL de runtime |
| `MIGRATION_DATABASE_URL` | connexion propriétaire de la base pour `all`, `migrate` et `partitions` ; ne jamais la transmettre au processus de projection |
| `PROJECTOR_DATABASE_URL` | connexion PostgreSQL dédiée, requise uniquement par `projector` |
| `APP_URL` | origine HTTP ou HTTPS de l’application ; HTTPS active les cookies sécurisés |
| `OIDC_ISSUER` | émetteur Keycloak (HTTP ou HTTPS) |
| `OIDC_CLIENT_ID` / `OIDC_CLIENT_SECRET` | client OIDC de la console |
| `SESSION_KEY` | racine de chiffrement des jetons OIDC de session (AES-256-GCM, 32 octets en base64 standard) |
| `CONTENT_KEYS` | racines du contenu scellé, format `version:base64` (`1:<32 octets base64>,2:…`) ; la version la plus haute scelle, les antérieures ne font qu'ouvrir |
| `POLICY_SIGNING_KEY` | graine Ed25519 de signature des politiques et catalogues (32 octets en base64) |

`DATABASE_URL` et `CONTENT_KEYS` sont nécessaires à `all`, `api`, `migrate`, `maintenance` et `exports`. `APP_URL`, la configuration OIDC, `SESSION_KEY` et `POLICY_SIGNING_KEY` sont requis par l'API. `migrate` requiert également `APP_URL`, et `maintenance` requiert l'émetteur OIDC. En Milvago Enterprise, `migrate` requiert aussi `OIDC_ISSUER`, sauf si le serveur MCP est désactivé (`MILVAGO_MCP`). Le rôle `exports` n'est accepté que dans Milvago Enterprise et n'a besoin ni des secrets de session de console, ni de l'URL de migration, ni de l'identité d'initialisation.

Le processus `partitions` ne reçoit que sa connexion de migration. Le processus `projector` ne reçoit que sa connexion dédiée et les paramètres de son rôle : ne lui montez pas les secrets OIDC ni les clés de session, de contenu ou de signature des politiques. Ses droits PostgreSQL autorisent la lecture des métadonnées et l'écriture des données dérivées ; ils n'autorisent ni la modification des événements sources ni la lecture du contenu des messages et des identités conservées.

Les piles gérées créent ce compte avant la migration. Avec un PostgreSQL externe, demandez à l'administrateur de la base d'exécuter `deploy/postgres-projector.sql` avant de lancer `migrate`. Fournissez les variables psql non secrètes `projector_role` et `database_name`, et le secret par la variable d'environnement `MILVAGO_PROJECTOR_PASSWORD`. Le script conserve un secret existant et refuse un rôle administratif, des appartenances à d'autres rôles ou une limite de connexions incompatible. En Enterprise, les fichiers Compose fournis définissent `DB_PROJECTOR_ROLE=milvago_commercial_projector` et utilisent `COMMERCIAL_PROJECTOR_PASSWORD` ; Community utilise `DB_PROJECTOR_PASSWORD`.

Après la migration, gardez le service `projector` actif. Son redémarrage reprend les travaux durables en attente ; ne réimportez pas les événements et ne remplacez pas son identifiant par celui de migration pour contourner une erreur de droits.

:::warning
`SESSION_KEY` et `CONTENT_KEYS` ont des rôles distincts **par construction** : la session est jetable (une rotation coûte des reconnexions), le contenu scellé est durable. Une entrée `CONTENT_KEYS` égale à `SESSION_KEY` est refusée au démarrage.
:::

## Avec valeur par défaut

| Variable | Défaut | Rôle |
| --- | --- | --- |
| `DB_RUNTIME_ROLE` | `milvago_runtime` | rôle PostgreSQL du runtime (RLS en Enterprise) ; format `^[a-z_][a-z0-9_]{0,62}$` |
| `DB_PROJECTOR_ROLE` | `milvago_projector` | identifiant PostgreSQL restreint utilisé par la migration et la projection ; doit différer de `DB_RUNTIME_ROLE` |
| `MILVAGO_PROJECTOR_CONNECTIONS` | `2` | connexions de projection par processus, de 2 à 4 ; un nouveau compte est limité à 4 au total pour tous les processus, une limite existante valide est conservée |
| `STATIC_DIR` | `../console/dist` | bundle console servi par le même binaire |
| `LISTEN_ADDR` | `:4020` | port d'écoute HTTP |
| `COMMUNITY_ORG_NAME` | `Milvago` | nom de l'organisation Community créée au démarrage |
| `PUBLIC_URL` | valeur de `APP_URL` | origine publique affichée aux agents (origine seule : ni chemin, ni requête, ni fragment) |
| `OIDC_INTERNAL_URL` | — | émetteur OIDC vu depuis le réseau interne, si différent |
| `EDITION` | fixée à la compilation | doit correspondre à la composition compilée du binaire, sinon refus au démarrage |
| `BOOTSTRAP_EMAIL` | vide | adresse du premier compte, créé automatiquement par `all` ou `migrate` (« mode automatique »). Laissée vide, c'est l'assistant de [première installation](premiere-installation.md) qui crée ce compte au lieu d'un import. |
| `OIDC_ADMIN_CLIENT_ID` / `OIDC_ADMIN_CLIENT_SECRET` | — | requis pour les opérations de profil, d'invitations, d'annuaire et de SSO des rôles `api` ou `all` (avec un Keycloak existant, accorder à ce compte de service `manage-identity-providers` et `view-identity-providers`, et donner au client de la console la portée `basic`, qui porte `auth_time`), pour l'assistant de [première installation](premiere-installation.md), ainsi que pour les contrôles Keycloak de maintenance ; non exigé au démarrage et inutile aux exports |

## Facultatives `MILVAGO_*`

| Variable | Effet |
| --- | --- |
| `MILVAGO_INSTALLER_DIRECTORY` | répertoire des MSI et manifestes servis aux postes ; les mises à jour se servent à côté des installateurs |
| `MILVAGO_UPDATE_PUBLIC_KEY` | clé de vérification des manifestes de mise à jour (32 octets base64), séparée de la clé de signature des politiques |
| `MILVAGO_HYBRID_CONFIG` | Chemin absolu du fichier privé de configuration du canal hybride de l’API. Réservez sa lecture au compte de service. Limitez l’usage à un environnement de test isolé tant que chaque plateforme cible n’a pas été validée. |
| `MILVAGO_AGENT_CHANNEL_MODE` | Avec `MILVAGO_HYBRID_CONFIG`, le mode par défaut est `strict`. L’API publique refuse les requêtes des agents avec le code HTTP 403. Utilisez l’adresse dédiée à l’enrôlement hybride puis celle du TLS mutuel. Définissez explicitement `strict` pour empêcher le démarrage si la configuration manque. Réservez `migration` aux périodes où les anciens agents ont encore besoin de l’API publique. Les deux modes exigent le fichier. En l’absence des deux variables, le service historique reste actif. |
| `MILVAGO_PUBLISHER_V2` | Clés publiques Ed25519 et SLH-DSA de vérification des paquets signés. Obligatoires quand l’API hybride distribue les installeurs. Utilisez la même valeur de confiance pour le serveur et la compilation de l’agent. |
| `MILVAGO_PREVIOUS_UPDATE_PUBLIC_KEY` | Clé publique de mise à jour précédente, uniquement pendant une transition planifiée. Exige la clé active et les clés indépendantes de l’éditeur. |
| `MILVAGO_VAULT_KEY` | Clé d’enveloppement du coffre commune aux processus serveur, 32 octets aléatoires en Base64. Voir [Avant d’activer le coffre](../administration/confidentialite.md). |
| `MILVAGO_SETUP_TOKEN` | jeton à usage unique d'au moins 32 caractères qui ouvre l'assistant de [première installation](premiere-installation.md) tant que `BOOTSTRAP_EMAIL` est vide ; le serveur n'en conserve que l'empreinte SHA-256, jamais journalisée |
| `MILVAGO_SHADOW_METRICS` | ferme `GET /api/shadow/metrics` sur l'instance si `0`/`false`/`off`/`no` ; ouvert par défaut |
| `MILVAGO_MCP` | ferme le serveur MCP Enterprise si `0`/`false`/`off`/`no` ; servi par défaut (l'absence de la variable est l'état normal) |
| `MILVAGO_DEBUG` | ouvre l'éditeur du catalogue de détection et ses routes d'écriture si `1`/`true`/`on`/`yes` ; la publication reste soumise au Propriétaire racine et à une MFA fraîche — c'est un réglage de bruit, pas une frontière de sécurité |
| `MILVAGO_DEMO_READONLY` | refuse toute mutation console, quel que soit le rôle (instance de démonstration non supervisée) ; l'ingestion des postes reste volontairement hors périmètre |
| `MILVAGO_DEMO_MCP_KEY` | clé MCP affichée sur la page de profil d'une instance de démonstration — conservée uniquement si `MILVAGO_DEMO_READONLY` est actif : une instance qui accepte des écritures n'affiche jamais une clé qu'elle n'a pas servie |
| `MILVAGO_PUBLISHER_URL` + `MILVAGO_PUBLISHER_CREDENTIAL` + `MILVAGO_PUBLISHER_PUBLIC_KEY` | connexion au service éditeur : les trois valeurs sont fournies ensemble ; voir [Connexion au service éditeur](../avance/service-editeur.md) |
| `MILVAGO_METRICS_TOKEN` | jeton délibéré qui expose la route de métriques au-delà de la console |
| `MILVAGO_OTEL_HTTP_HOSTS` | hôtes HTTP OTLP autorisés, séparés par des virgules ; chaque entrée est validée strictement (hôte seul, sans utilisateur, chemin, requête ni fragment) |
| `MILVAGO_EXPORT_CA_FILE` | fichier PEM (≤ 1 Mo) d'autorités racines pour les destinations d'export ; doit contenir au moins un certificat exploitable |

## Changer la clé de mise à jour en environnement de test hybride

Conservez les clés de l’éditeur pendant l’opération. Indiquez la nouvelle clé publique dans `MILVAGO_UPDATE_PUBLIC_KEY` et la clé publique que les anciens agents reconnaissent encore dans `MILVAGO_PREVIOUS_UPDATE_PUBLIC_KEY`. La clé précédente sert uniquement à annoncer la nouvelle clé jusqu’à l’expiration de l’annonce signée. Toute nouvelle version exige la signature de la clé active. Les deux documents exigent aussi les signatures de l’éditeur.

Vérifiez qu’un poste pilote accepte la nouvelle version. Retirez la clé précédente après la bascule de tous les postes. Un poste qui a manqué la transition a besoin d’un paquet de confiance contenant la clé actuelle. La clé de déploiement de l’organisation reste inchangée. Gardez hors ligne toutes les clés privées de mise à jour et de l’éditeur.

Sur macOS, l’installeur privilégié contrôle aussi la clé de mise à jour dans sa configuration locale protégée. Prévoyez un nouveau paquet de confiance si cette clé change. Le serveur exige un manifeste des composants signé pour chaque architecture Mac. Une preuve absente ou incompatible bloque cette mise à jour.

## Fonctionnalités Keycloak à désactiver

« Milvago désactive dans Keycloak les fonctionnalités qu'il n'utilise pas et qu'un client inscrit de lui-même pourrait activer pour obtenir des jetons sans adresse de redirection : `KC_FEATURES_DISABLED=device-flow,ciba,token-exchange-standard`. Un fournisseur d'identité existant qui sert Milvago doit appliquer le même réglage. »

## Vérifier la connexion après une mise à niveau de Keycloak

Avec [Keycloak 26.8.2](https://www.keycloak.org/docs/26.8.2/upgrading/), un compte existant protégé par un second facteur peut recevoir une erreur HTTP 503 après la saisie du bon mot de passe. Si Keycloak signale une erreur HTTP 401 sur son API d’administration, vérifiez le client de service avant de modifier les identifiants de l’utilisateur.

1. Dans la console d’administration de Keycloak, sélectionnez le domaine concerné. Ouvrez **Clients**, sélectionnez `milvago-management` ou le client de service défini par `OIDC_ADMIN_CLIENT_ID`, puis ouvrez **Client scopes**.
2. Vérifiez que le client est confidentiel, utilise un compte de service et interdit la connexion interactive. Affectez la portée intégrée `kc-admin-api` par défaut à ce seul client. Conservez les réglages de `milvago-console` et les valeurs par défaut du domaine.
3. Répétez cette vérification dans chaque domaine d’organisation concerné. Si Enterprise crée des domaines distincts, utilisez l’installateur de la même version pour mettre à jour `milvago-provisioner` dans `master`. Conservez uniquement le rôle `create-realm`.
4. Une fois que le service a obtenu un nouveau jeton, connectez-vous depuis un navigateur sans cookie de confiance. Validez le second facteur, ouvrez le journal d’audit, déconnectez-vous puis reconnectez-vous. Vérifiez les événements `session.login` et `session.logout`. Laissez le second facteur activé pendant toute la procédure.

## Les refus de démarrage sont des garde-fous

La configuration est validée d'un bloc : racines de 32 octets exactement, versions `CONTENT_KEYS` positives et uniques, clés de contenu distinctes de `SESSION_KEY`, origines HTTP ou HTTPS, émetteur OIDC bien formé, rôles de base bien formés. Un défaut de configuration est une erreur, pas une substitution silencieuse par une racine d'un autre usage.
