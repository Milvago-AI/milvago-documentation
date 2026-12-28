---
sidebar_position: 2
title: Installation Docker
---

# Installer Milvago Community

Cette page concerne Milvago Community. Pour Enterprise, voir [Installation Enterprise](enterprise.md).

## 1. Préparer le serveur

Utilisez un serveur Linux avec un accès Internet, Bash, `curl` et un compte `root` ou l'autorisation d'utiliser `sudo`. La commande `curl` doit être disponible avant de lancer la commande ci-dessous.

Pour un accès partagé, choisissez l'adresse à laquelle les utilisateurs ouvriront Milvago, par exemple `https://milvago.example.com`. Configurez son DNS et un reverse proxy HTTPS qui transmet les requêtes à l'adresse IP privée du serveur Milvago sur le port **4020**. Autorisez cette connexion dans le pare-feu du serveur. L'installateur configure l'URL de l'application ; il ne crée ni les enregistrements DNS ni votre certificat HTTPS.

Vérifiez que l'horloge du serveur est synchronisée, notamment avant de configurer l'authentification à deux facteurs.

À partir de l’installateur 1.0.3, une commande Docker déjà présente est contrôlée avant toute installation de prérequis ou de paquets Docker. Sous WSL, une commande trouvée sous `/mnt/` est refusée avec une invitation à activer **Docker Desktop > Settings > Resources > WSL integration** pour cette distribution. Si `docker --version` échoue, réparez ou supprimez la commande existante avant de réessayer. Une commande Docker Linux fonctionnelle est conservée ; Docker ou Compose manquants peuvent toujours être installés sur les distributions prises en charge.

### Exploitation de production

Le profil installé exécute Keycloak avec `start`, en mode production, derrière le reverse proxy HTTPS que vous fournissez. Laissez ce proxy devant le port `4020`, conservez l'en-tête `Host` et transmettez `X-Forwarded-Proto: https`.

Mailpit est désactivé dans le profil installé. Il reste accessible uniquement par le profil `development-mail`, pour un usage de développement volontaire ; ce n'est pas un service de messagerie de production. Configurez un vrai serveur SMTP pendant l'assistant ou plus tard dans **Administration > Paramètres**, puis envoyez un message de test avant de compter sur les invitations ou les e-mails de réinitialisation de mot de passe. Sans SMTP, ces messages ne sont pas disponibles.

À chaque exécution, l'installateur arrête un éventuel service Mailpit de développement déjà actif sans supprimer ses messages capturés. Il retire uniquement la configuration SMTP d'usine (`mail:1025` avec `no-reply@milvago.test`) et préserve les réglages SMTP configurés par un opérateur.

Les conteneurs gateway et development-mail s'exécutent en `65532:65532`, avec toutes les capacités Linux retirées ; gateway ajoute uniquement la capacité nécessaire à la liaison de son port. Utilisez un compte d'installation dédié, autorisé à employer `sudo` mais non membre du groupe `docker`. Conservez un propriétaire de volume propre au service qui le possède. Cette installation ne promet pas Docker rootless. Docker `userns-remap` n'est pas activé ni qualifié : testez la sonde de disponibilité sur le réseau hôte et les propriétaires de volumes avant de l'activer.

### Sauvegardes et restauration

L'installeur ne configure pas encore les sauvegardes automatiques hors site ni la restauration à un instant précis. Avant de confier des données opérationnelles à une instance, établissez et testez une procédure de restauration couvrant PostgreSQL, le service d'identité, la configuration privée et les clés de chiffrement de l'instance. Conservez les copies hors du serveur et limitez l'accès aux clés.

Un volume Docker persistant survit au remplacement du conteneur ; il ne protège pas contre la perte de son hôte. Une restauration physique PostgreSQL restaure le cluster entier, y compris la base d'identité lorsqu'elle partage ce cluster. Voir la [restauration PostgreSQL](https://www.postgresql.org/docs/18/continuous-archiving.html). Elle peut donc aussi annuler des modifications de comptes, de sessions et d'identifiants MFA. Maintenez le trafic applicatif arrêté jusqu'à la réconciliation des révocations d'accès et des décisions d'effacement actuelles. Un contrôle de sauvegarde réussi ne suffit pas à établir que la reprise est sûre.

## 2. Lancer l'installation

```bash
curl -fsSL https://get.milvago.ai | bash
```

Aucun compte GitHub, jeton ou identifiant de registre n'est nécessaire. Cette adresse distribue le dernier installateur publié ; chaque installateur fixe une version précise du serveur et l'empreinte de son image.

L'installateur vérifie les utilitaires nécessaires, dont `tar`, `gzip` et les certificats CA. Il peut installer les prérequis manquants avec `apt-get`, `dnf` ou `yum`, ainsi que Docker Engine et Compose sur les distributions prises en charge. Il peut demander votre mot de passe `sudo`. Cela ne garantit pas la compatibilité avec toutes les distributions ou versions de Linux.

L'image du serveur est publique. L'installateur vérifie sa signature cosign, puis le SHA-256 du paquet de l'agent Community, ses manifestes de mise à jour signés Ed25519 et leur expiration avant de proposer le téléchargement des agents.

Chaque installateur de release généré fixe aussi les fichiers utilitaires d'installation et la clé publique de vérification des images. Il vérifie leur contenu avant de les utiliser. Une mise à jour actualise ces fichiers gérés tout en conservant le Compose de base, le script d'initialisation PostgreSQL et la configuration privée existante. Placez vos adaptations dans une surcharge distincte ; ne modifiez pas les utilitaires gérés et ne remplacez pas leur clé de vérification.

## 3. Choisir un accès local ou public

À l'invite suivante :

```text
Milvago public URL [http://localhost:4020]:
```

Pour un accès partagé, saisissez l'adresse publique complète :

```text
https://milvago.example.com
```

Le préfixe `https://` ou `http://` est obligatoire. Vous pouvez préciser un port, mais aucun chemin, paramètre de requête ou fragment. Une URL invalide arrête l'installateur avec un message explicatif. Il n'ajoute pas automatiquement le protocole. Ce mode public lie la passerelle au réseau de l'hôte sur le port `4020` ; gardez le reverse proxy HTTPS devant elle.

Laissez l'invite vide pour une installation locale. Elle utilise `http://localhost:4020` et lie le port `4020` uniquement à `127.0.0.1`. Une valeur explicite `http://localhost:4020` ou `http://127.0.0.1:4020` sélectionne le même mode local. Le mode local n'ouvre aucun port supplémentaire sur l'hôte ; l'application et le service d'identité restent internes.

Ouvrez une installation locale dans un navigateur sur le serveur lui-même. Depuis un autre ordinateur, créez d'abord un tunnel SSH, puis ouvrez `http://localhost:4020` localement :

```bash
ssh -L 4020:127.0.0.1:4020 utilisateur@serveur
```

La saisie se fait sur le terminal, même lorsque le script arrive dans Bash par un pipe. En l'absence de terminal de contrôle et d'URL fournie, l'installateur sélectionne le mode local.

### Fournir l'URL directement

Pour éviter la question sur l'URL, transmettez-la à Bash dans la même commande :

```bash
curl -fsSL https://get.milvago.ai | MILVAGO_PUBLIC_URL=https://milvago.example.com bash
```

Remplacez l'adresse d'exemple par la vôtre. Les mêmes validations s'appliquent. Cette variante supprime la question sur l'URL, mais pas une éventuelle authentification `sudo`.

Pour une installation locale non interactive, définissez la variable avec une valeur vide :

```bash
curl -fsSL https://get.milvago.ai | MILVAGO_PUBLIC_URL='' bash
```

Le mode localhost par défaut est disponible à partir de la version `1.0.2` de l’installateur.

Lors d'une exécution ultérieure, l'installateur conserve l'URL configurée. Il s'arrête si une URL fournie, y compris un passage entre mode local et public, entre en conflit avec elle ; modifiez-la plutôt dans **Administration > Paramètres**.

## 4. Terminer la configuration

À la fin de l'installation :

1. Ouvrez l'URL affichée par l'installateur.
2. Consultez `MILVAGO_SETUP_TOKEN` dans le fichier privé `.env` au chemin indiqué par le programme d’installation. Une nouvelle installation utilise généralement `$HOME/milvago-community`. Si le script se trouve dans une copie existante du dépôt Milvago, il peut utiliser ce dossier. Le chemin absolu indiqué dans `MILVAGO_DIR` est prioritaire.
3. Saisissez ce jeton dans l'assistant du navigateur et terminez la configuration, dont la création du compte administrateur. Il s'agit d'un jeton de configuration Milvago, pas d'un jeton GitHub.
4. Suivez [Installation des composants](composants.md) pour inscrire votre premier poste.

Conservez le fichier `.env` confidentiel : il contient les secrets générés pour votre instance.

## Installer une version précise

Pour choisir explicitement une release et vérifier les fichiers téléchargés avant leur exécution, utilisez l'URL de cette version. Pour le serveur **1.0.5**, qui utilise l'agent et l'extension Community **0.6.4** :

```bash
mkdir -p milvago-install && cd milvago-install
release_url=https://github.com/Milvago-AI/milvago-server/releases/download/v1.0.5
curl -fLO "$release_url/install-private.sh"
curl -fLO "$release_url/SHA256SUMS"
curl -fLO "$release_url/release.json"
sha256sum --check SHA256SUMS
bash install-private.sh
```

Lancez l'installateur uniquement si les deux vérifications d'empreinte indiquent `OK`. Le nom `install-private.sh` est historique ; ces téléchargements ne nécessitent aucun identifiant GitHub.

## Mettre à jour une installation existante

L'installateur et l'initialisation des sources avec `--start` utilisent le profil compact.
L'API, la maintenance, la projection des présences et l'entretien des partitions tournent
dans des processus distincts ; Enterprise possède aussi son processus d'export.
Le service ponctuel `migrate` prépare le stockage et initialise l'instance avant le
démarrage de l'API. L'API ne reçoit pas d'identifiant de migration. PostgreSQL et Keycloak
doivent être prêts avant cette initialisation.

Le profil géré place Keycloak dans un cluster PostgreSQL séparé. Pendant une mise à jour, l'installateur arrête l'application, le service d'identité et les processus de stockage avant de préparer ou transférer les données d'identité, puis vérifie cette étape avant de démarrer Keycloak. Conservez les volumes `database`, `identity-database` et `identity-state`, ainsi que la configuration privée et les clés de chiffrement de l'instance. Si la préparation de l'identité échoue, maintenez le trafic fermé, corrigez la cause et relancez le même installateur. Ne supprimez pas ces volumes et ne contournez pas la vérification d'identité.

Pour une commande Compose manuelle, ajoutez `compose.compact.yaml` après le fichier de
base et avant la surcharge privée générée, en conservant le même fichier d'environnement.
L'installateur gère le profil compact ; placez vos adaptations dans une surcharge distincte.
Si la migration échoue, consultez les journaux du service `migrate`, corrigez la cause et
relancez le même installateur ou initialiseur. Conservez les points de reprise validés
et les volumes de la base.

Ce profil fonctionne sur un hôte. Avec une API et les limites fournies pour les workers
et le service d'identité, réservez 67 connexions PostgreSQL en Community ou 71 en Enterprise,
y compris les marges de démarrage et d'exploitation. Toute réplique supplémentaire ou tout
remplacement simultané impose de recalculer le budget ; ces nombres ne qualifient pas une
taille de parc.

Prévoyez une fenêtre de maintenance. L'installeur et la commande d'initialisation locale avec `--start` drainent les anciennes API et les processus de stockage avant de créer le compte de projection et de démarrer la nouvelle version. Les clés de session et de contenu, la configuration de l'identité et les volumes de base de données sont conservés. Les secrets de projection manquants sont générés séparément ; les secrets de projection existants ne sont pas renouvelés.

La préparation du stockage peut prendre plus longtemps qu'un redémarrage ordinaire. L'application accorde jusqu'à 30 minutes à la migration, et l'installeur attend cette phase avant d'annoncer que le service est prêt. Si le démarrage atteint son délai maximal, consultez les journaux de migration puis redémarrez avec la même configuration ; les points de reprise validés sont conservés. Alignez toutes les API et tous les processus de stockage sur la même version avant de réouvrir le trafic.

Si la validation du rôle PostgreSQL échoue, corrigez ce rôle ou le secret fourni, puis relancez la mise à jour. Ne supprimez pas le volume de la base et ne donnez pas un compte propriétaire au processus de projection. Pour un PostgreSQL externe, faites réaliser l'étape de création du rôle par l'administrateur de la base, comme indiqué dans [Variables d'environnement](variables-environnement.md).

Utilisez `/health/live` pour vérifier que le processus de l’application fonctionne et `/readyz` pour vérifier la disponibilité du stockage. Lorsque la projection est configurée, cette dernière sonde contrôle aussi les structures et index de base nécessaires à la projection. Si `/readyz` renvoie `503` après une intervention sur la base, consultez les journaux PostgreSQL et de migration, puis suivez la procédure de mise à jour ci-dessus pour relancer la migration avec la version correspondante. Conservez les volumes de la base et les identifiants existants.

### Identifier le composant en échec

- Si `/health/live` répond mais que `/readyz` renvoie `503`, le processus fonctionne mais le stockage n'est pas prêt. Vérifiez le résultat de la migration et la disponibilité de PostgreSQL avant de rouvrir le trafic ; conservez la base et l'état de migration.
- Dans Enterprise, une sonde de disponibilité réussie n'active pas la licence. Une route métier qui renvoie `402 license_required` nécessite une licence Enterprise valide pour cette instance, à saisir dans l'assistant initial ou dans **Administration > Paramètres > Licence**.
- Une erreur `504` de la passerelle signifie qu'elle n'a pas reçu la réponse du service amont à temps. Depuis le réseau privé des services, comparez la réponse de l'API et celle de la passerelle. Si l'API répond normalement, vérifiez l'adresse amont du proxy et sa connectivité. Si elle est également lente, examinez les attentes PostgreSQL, la latence du stockage et l'admission des requêtes avant d'augmenter les délais.

## Activer les sources historiques facultatives

Si vous utilisez déjà les demandes historiques avec la configuration compacte et `compose.historical.yaml`, activez les sources voulues dans le fichier d’environnement de ce profil. Les cinq options sont désactivées par défaut et peuvent être activées séparément.

- `MILVAGO_HISTORICAL_HEALTH=true` pour les rapports de santé du détecteur.
- `MILVAGO_HISTORICAL_DLP=true` pour les décisions DLP.
- `MILVAGO_HISTORICAL_DISCOVERY=true` pour les événements de découverte.
- `MILVAGO_HISTORICAL_INVENTORY=true` pour l’inventaire IA.
- `MILVAGO_HISTORICAL_CONVERSATIONS=true` pour l’historique des conversations.

Utilisez la même version et le même fichier d’environnement pour l’API, les jobs de migration et tous les processus historiques. Le profil historique lance `schema-migrate` pour préparer le stockage avant que `migrate` initialise l’instance. Attendez la réussite des deux jobs avant de redémarrer l’API, `historical-worker`, `historical-maintenance` et `identity-maintenance`. Si un job échoue, gardez le trafic fermé, consultez ses journaux et relancez la même configuration. Conservez les volumes de données, les clés et les identifiants propres au profil historique. L’API conserve son compte PostgreSQL restreint.

Prévoyez un créneau de maintenance pour la migration Découverte. Elle prend des verrous PostgreSQL sur le journal partitionné de découverte pendant l’ajout de la preuve d’arrivée des événements.

Le traitement historique, son nettoyage et la maintenance de rétention des identités utilisent chacun une connexion PostgreSQL. Ajoutez ces trois connexions au budget de la configuration compacte. Le processus de maintenance des identités ne dispose d’aucune clé de déchiffrement des identités ou du contenu. Consultez [Demandes historiques](../administration/audit.md) pour l’accès à la console.

`HISTORICAL_JOB_RESERVATION_BYTES` définit le budget logique de stockage réservé par chaque nouvelle demande historique. Il vaut 16 Mio (`16777216`) par défaut et accepte un entier de 1 Mio à 64 Gio, dans les limites par acteur, organisation et globales déjà configurées pour le profil historique. Par exemple, `268435456` réserve 256 Mio par demande. Ce réglage n’alloue pas cette quantité de RAM. Prévoyez du disque supplémentaire pour les index, le WAL et les sauvegardes : le quota logique ne mesure pas l’occupation totale du disque. Augmenter cette valeur ne relève pas les limites enregistrées du profil et peut réduire le nombre de demandes admises simultanément.
