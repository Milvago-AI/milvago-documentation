---
sidebar_position: 6
title: Dimensionner PostgreSQL et l'autoscaling
---

# Dimensionner PostgreSQL et l'autoscaling

Milvago fournit une organisation compacte avec Docker Compose. Cette distribution ne contient pas de manifestes de déploiement Kubernetes, de HPA ni de configuration d’adaptateur de métriques. Les indications suivantes aident l’administrateur à concevoir son déploiement ; elles ne décrivent pas un autoscaler installé et ne garantissent aucun débit.

## Séparer les rôles

Le [profil Compose compact](../installation/docker.md) sépare l’API, la maintenance, la projection des présences et la maintenance des partitions. Enterprise dispose aussi d’un processus d’export dédié. La migration s’exécute une seule fois avant ces processus ; attendez sa réussite avant d’accepter le trafic. La configuration Compose de base conserve le rôle combiné `all` lorsqu’elle est utilisée sans la surcharge compacte.

Pour Kubernetes, prévoyez ces rôles séparément et fournissez les workloads, secrets, sondes et réseaux privés correspondants. Exécutez la migration dans un job contrôlé après le drainage de la version précédente. Les réplicas API supplémentaires ne doivent pas lancer eux-mêmes les migrations.

## Choisir les signaux de mise à l’échelle

Pour adapter l’API au CPU, installez Metrics Server et configurez les requêtes CPU et un HPA. Une cible de 60 % avec une requête de `100m` représente, par exemple, `60m` de CPU moyen par pod. C’est un exemple, pas un réglage de ressources fourni. Les attentes PostgreSQL peuvent allonger les réponses sans augmenter le CPU de l’API ; examinez aussi les latences, l’admission et la saturation de la base.

:::enterprise
Le rôle maintenance expose `milvago_export_runnable_partitions` sur `/metrics` authentifié. Ce compteur global décrit les partitions pouvant travailler maintenant, principalement les couples organisation/destination ; il ne compte pas les événements. Un verrou PostgreSQL sérialise chaque partition : ajouter des processus d’export aide lorsque plusieurs partitions peuvent travailler.

Un adaptateur de métriques externes peut utiliser ce compteur après collecte par Prometheus. Prenez le maximum des observations fraîches entre réplicas de maintenance pour éviter de compter plusieurs fois le même total global. Une observation complète est exposée pendant au plus 45 secondes ; une donnée absente ou périmée doit rester inconnue au lieu de devenir zéro. Utilisez `milvago_export_snapshot_timestamp_seconds` pour vérifier la fraîcheur.
:::

Gardez `/metrics` sur le réseau privé et son jeton d’accès dans un secret. Un `ServiceMonitor` exige Prometheus Operator ; configurez une collecte authentifiée équivalente avec un autre collecteur. Fournissez vous-même la configuration de l’adaptateur et vérifiez sa métrique externe avant de la raccorder à un HPA.

Choisissez le minimum de réplicas, les règles de montée et la stabilisation à la descente à partir d’une charge représentative. Incluez le temps de démarrage et la capacité PostgreSQL : un pic bref peut finir avant que les nouveaux pods soient utiles. Consultez le [HPA Kubernetes](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/) pour son fonctionnement et sa configuration.

### Charge de signature des politiques hybrides

Si vous testez le canal hybride, collectez les mesures de `/metrics` sur l’API avec le jeton de supervision défini par `MILVAGO_METRICS_TOKEN`. Comparez les hausses de ces compteurs sur le même intervalle pour chaque réplique.

- `milvago_policy_document_total` compte les réponses contenant la politique complète. `milvago_policy_proof_only_total` compte les rafraîchissements où l’agent peut réutiliser sa politique signée.
- `milvago_signing_queued_total` compte les demandes qui ont attendu une signature de politique ou de catalogue. `milvago_signing_refused_total` compte les refus liés à une file pleine, à une attente trop longue ou à une annulation par le client pendant l’attente.
- `milvago_agent_public_rejections_total` compte les requêtes des agents refusées sur l’API publique en mode strict. Si ce nombre augmente après un déploiement, vérifiez le profil installé et les deux adresses dédiées aux agents.

Chaque processus de l’API signe jusqu’à deux documents durables à la fois. Les preuves courtes ne passent pas par la file. Consultez `milvago_signing_waiting` pour connaître le nombre de demandes en attente et `milvago_signing_reserved_bytes` pour connaître le volume réservé. La file accepte jusqu’à 62 demandes ou 2,25 Mio, selon la première limite atteinte. Chaque catalogue réserve 384 Kio. Une demande de politique sans empreinte antérieure peut attendre quatorze secondes, les autres demandes cinq secondes. Si les refus et les réponses HTTP 503 augmentent ensemble, échelonnez les installations et vérifiez les limites de CPU. Laissez la vérification des signatures activée.

Avec des documents de 96 Kio, la limite en octets permet de garder 24 demandes en attente. Surveillez les deux métriques lorsque la taille des politiques change.

#### Alertes Prometheus

Ajoutez le fichier `deploy/monitoring/hybrid.rules.yml` du dépôt serveur à `rule_files` dans Prometheus. Exécutez `promtool check rules deploy/monitoring/hybrid.rules.yml` avant de recharger la configuration. Réservez l’étiquette de cible `milvago_hybrid="true"` aux instances d’API qui doivent servir le canal hybride. Vérifiez les règles dans Prometheus et l’acheminement des notifications dans Alertmanager.

Les règles signalent une file durablement chargée, des refus de signature répétés et des erreurs de migration du coffre. Si une migration échoue, consultez les journaux de maintenance et les délais de réponse de la base avant de retirer une clé. Surveillez aussi le processus qui exécute la migration.

`milvago_channel_renew_before_seconds` indique la première échéance de renouvellement en secondes Unix. Elle tient compte de la durée nécessaire à l’autorité pour émettre un nouveau certificat de poste. Planifiez le renouvellement dès l’avertissement à 14 jours. Les dernières 24 heures et tout dépassement sont critiques. Si la mesure manque pendant trois minutes sur une cible étiquetée, vérifiez la collecte, le jeton et la configuration du canal. Prévoyez une surveillance distincte si la cible disparaît de la découverte de services.

Testez l’acheminement sur une cible isolée avec un destinataire dédié. Gardez la cible configurée et retirez temporairement la métrique de renouvellement des données de test. Après trois minutes et les délais configurés pour l’évaluation et le regroupement, vérifiez la réception de `MilvagoHybridChannelMissing` avec la gravité `critical` pour la bonne instance. Rétablissez la métrique. Si les notifications de rétablissement sont activées, vérifiez la réception du statut `resolved` pour la même instance. En cas d’échec de livraison, les nouvelles tentatives peuvent produire des doublons. Regroupez-les par alerte et par instance.

## Prévoir les connexions PostgreSQL

Chaque processus API dispose de pools distincts pour le contrôle, l’ingestion et la console, avec **jusqu’à 28 connexions dans la configuration fournie**. La configuration fournie attribue 8 connexions au contrôle, 16 à l’ingestion et 4 à la console. Chaque connexion de contrôle au-delà de 8 réduit d’une unité le plafond d’ingestion. Un plafond de 16 pour le contrôle laisse donc 8 connexions à l’ingestion et 4 à la console. L’authentification, les contrôles de politique et la sonde de disponibilité disposent de leur propre pool lorsque les autres sont pleins. Les processus dédiés aux exports et à la maintenance utilisent chacun jusqu’à 4 connexions. Le processus combiné de Compose garde le même plafond par défaut.

Les profils API fournis définissent `MILVAGO_API_CONTROL_CONNECTIONS=8`. Choisissez un entier de `1` à `16` dans le fichier `.env` de l’installation pour modifier ce budget. Ce réglage réservé à l’API prend priorité sur `pool_max_conns` en préservant `DATABASE_URL`, les identifiants, les paramètres TLS et les autres options de l’URL, y compris lors d’une mise à niveau. Sans ce réglage, le runtime respecte la limite de l’URL avec un plafond de 8. Les processus dédiés aux exports et à la maintenance gardent leur plafond de 4 et refusent ce réglage API. `pool_min_conns` et `pool_min_idle_conns` doivent respecter la limite effective du contrôle, sinon le démarrage échoue. Les pools console et ingestion gardent la même identité restreinte en base et l’isolation des organisations, avec des minimums de connexions fixés à zéro. Les métriques des pools PostgreSQL additionnent les trois pools.

Réglez `MILVAGO_API_EXTRA_INGEST_CONNECTIONS` sur un entier de 0 à 4 pour ajouter autant de connexions physiques d’ingestion par processus API. Avec `MILVAGO_API_CONTROL_CONNECTIONS` à 16 et l’option d’ingestion à 4, le budget est de 16 connexions de contrôle, 12 d’ingestion et 4 de lecture console. Ajoutez ces connexions supplémentaires par réplica API au budget par défaut ci-dessous.

Avant de décoder le corps envoyé par un poste, chaque processus API autorise 64 requêtes simultanées par classe et au plus 64 requêtes supplémentaires en attente. Cette attente est limitée à une seconde et ne garde ni corps décodé ni connexion PostgreSQL. Une file pleine ou une attente expirée produit `503 ingest_busy` avec `Retry-After: 2` ; les collecteurs renvoient le même lot avec les mêmes identifiants.

Surveillez `milvago_ingest_admission_http_active` et `milvago_ingest_admission_http_waiting` par rapport aux plafonds `milvago_ingest_admission_http_limit` et `milvago_ingest_admission_http_waiting_limit`. Le compteur `milvago_ingest_admission_http_waited_total` compte les requêtes ayant attendu ; `milvago_ingest_admission_http_queue_rejected_total` et `milvago_ingest_admission_http_wait_timeouts_total` comptent les files pleines et les attentes expirées. Ces séries utilisent seulement les étiquettes de classe `business` et `technical`. Des attentes ou refus persistants demandent de vérifier les attentes des pools PostgreSQL, les durées des requêtes, le WAL et la latence du stockage.

À l’ouverture des transactions, chaque processus API admet jusqu’à huit requêtes métier et huit requêtes techniques simultanées. Avec un plafond de contrôle de 14 à 16, ces limites passent à dix requêtes métier et six requêtes techniques. Les deux classes partagent les connexions physiques du pool d’ingestion. Chaque classe admet au plus 256 requêtes, travaux actifs compris. L’attente d’une place dans la classe ne mobilise aucune connexion PostgreSQL. Un poste peut avoir une seule transaction de ce type dans le processus. Une file pleine, un poste déjà occupé ou une attente supérieure à une seconde produit `503 ingest_busy` avec `Retry-After: 2`. Renvoyez le même lot avec les mêmes identifiants. Les quotas d’admission partagés s’appliquent également. Surveillez `milvago_ingest_admission_pending`, `milvago_ingest_admission_active` et `milvago_ingest_admission_limit`, étiquetées `business` ou `technical`, avec les réponses 503.

Les quotas des postes authentifiés sont comptés dans PostgreSQL par poste et par route normalisée, selon l’horloge de la base. Tous les réplicas API partagent ces compteurs ; un redémarrage ou l’annulation d’une transaction métier ne rembourse pas l’admission. Ces compteurs gardent une seule fenêtre par poste et par route, et disparaissent à la suppression du poste. Ils sont indépendants des compteurs bornés des accès anonymes. Si une fenêtre de compteurs anonymes atteint sa limite de clés distinctes, les nouvelles clés reçoivent `429` jusqu’à une nouvelle fenêtre ; les clés déjà comptées gardent leur quota restant.

Les contrôles de quota des postes partagent les commits PostgreSQL par groupes d’au plus 64 requêtes. Chaque requête reste vérifiée et débitée séparément ; son traitement métier commence seulement après confirmation du commit. Chaque processus API dispose d’une file distincte de 256 contrôles en attente et de deux workers partageant le pool de contrôle. Avec le budget API fourni de huit connexions, six connexions de contrôle restent pour les autres traitements lorsque les deux workers sont occupés ; les seize connexions d’ingestion restent disponibles pour leurs traitements. Une admission indisponible renvoie `503` ; les collecteurs réessaient avec leurs identifiants initiaux. Ces groupes ne réservent aucun quota futur et n’augmentent pas le budget de connexions.

Surveillez `milvago_device_admission_pending` et `milvago_device_admission_active` pour l’attente et l’exécution. Les débits de `milvago_device_admission_requests_total` et `milvago_device_admission_batches_total` décrivent les regroupements tentés, pas les événements métier acceptés. Une hausse de `milvago_device_admission_failed_batches_total` ou de `milvago_device_admission_overload_total` demande de vérifier la disponibilité PostgreSQL, la réplication, le WAL et la latence disque. Une confirmation échouée ne prouve pas l’absence de quota enregistré. Ces métriques n’ont aucune étiquette d’organisation ou de poste.

**Budget permanent = réplicas API × 28 + réplicas exports × 4 + réplicas maintenance × 4 + processus de projection × leur limite de connexions configurée + processus de partitions × 1.** La projection utilise 2 connexions dans le profil compact et accepte une limite de 2 à 4. Par exemple, quatre réplicas API, quatre réplicas exports, un processus de maintenance, un de projection avec 2 connexions et un de partitions demandent **135 connexions**, avant l’identité, les transitions de déploiement et l’administration. Un plafond de 160 laisse 25 connexions avant ces usages supplémentaires ; vérifiez le budget complet des mises à jour.

Définissez `MILVAGO_PROJECTOR_CONNECTIONS` à `2`, `3` ou `4` dans le fichier `.env` de l’installation. Une valeur absente ou vide conserve `2` ; par exemple, `MILVAGO_PROJECTOR_CONNECTIONS=4` sélectionne quatre connexions. Pendant une fenêtre de maintenance, recréez le service `projector` avec les mêmes fichiers Compose et le même fichier d’environnement que l’installation. Passer de deux à quatre ajoute deux connexions à son budget en base. Un nouveau compte de projection reçoit une limite globale de quatre connexions ; une limite existante valide est conservée. Demandez à l’administrateur de la base de vérifier cette limite avant d’augmenter le pool, et maintenez la somme des pools partageant ce compte dans cette limite.

Ajoutez les pods supplémentaires des mises à jour (`maxSurge`), les anciens pods encore en terminaison, le job de migration, l’administration et la supervision. Prenez en compte le délai de terminaison de vos workloads ; une mise à jour peut dépasser le nombre de réplicas prévu en régime stable. Si Keycloak ou d’autres services partagent PostgreSQL, incluez leurs pools et les réserves de la base. L’installation compacte fournie prévoit 67 places pour Community ou 71 pour Enterprise avec les deux connexions de projection par défaut ; ce ne sont pas des budgets pour un déploiement Kubernetes répliqué. Consultez les [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) pour le déroulement des mises à jour.

Augmenter les pools ou `max_connections` ne crée pas de CPU ni de débit disque. Cela peut accroître la concurrence et les attentes. Prévoyez une marge de connexions et de mémoire, puis vérifiez leur usage réel ; voir les [paramètres de connexion PostgreSQL](https://www.postgresql.org/docs/current/runtime-config-connection.html).

Les mises à jour de présence répétées dans un intervalle de quatre secondes sont regroupées. Le statut et les identifiants du poste sont toujours vérifiés à chaque requête ; un changement d’utilisateur, de version ou de capacité déclarée est enregistré immédiatement. Cela ne modifie pas l’intervalle de synchronisation de l’agent.

Les heartbeats sans lot de rapports de détecteurs peuvent partager une courte transaction en base, y compris les métadonnées d’état des collecteurs prises en charge par l’édition. Chaque poste conserve ses vérifications d’identifiants et de statut ; l’API attend un commit confirmé avant de répondre avec succès. L’échec d’une transaction renvoie une erreur permettant la relance pour tout le groupe ; son quota d’admission indépendant peut rester consommé. Les lots de rapports de détecteurs gardent leur propre chemin d’ingestion. Ce regroupement utilise le budget de connexions d’ingestion existant.

Surveillez `milvago_heartbeat_group_pending`, `milvago_heartbeat_group_active` et les compteurs se terminant par `_requests_total`, `_batches_total`, `_failed_batches_total` et `_overload_total` sous le même préfixe. Ils décrivent les tentatives de regroupement des métadonnées et la pression sur la file ; ils ne comptent pas les rapports de détecteurs acceptés. Ils ne portent aucun label d’organisation ou de poste. Une file qui croît durablement ou des échecs imposent d’examiner les attentes en base, le WAL et la latence du stockage avant d’augmenter les connexions.

Le nettoyage de rétention valide au plus 5 000 lignes racines par transaction, avec leur audit de suppression. Des lignes dépendantes peuvent aussi être supprimées. Le nettoyage des authentifications applique la même borne ; les rapports hebdomadaires valident une semaine complète à la fois. Après une interruption, la maintenance reprend sur les lignes ou semaines restantes. Surveillez le retard de purge et l’activité vacuum de PostgreSQL lorsque vous réduisez la rétention ; la récupération d’espace est progressive.

Au démarrage, l’API charge des indications de routage bornées pour les postes déjà approuvés avant d’accepter les requêtes HTTP. Cela évite de traiter comme anonyme un parc enregistré qui partage une adresse NAT après le redémarrage de l’API. Ces indications contiennent des empreintes d’identifiants, pas les secrets d’accès ; chaque requête vérifie toujours l’identifiant et l’approbation actuels dans PostgreSQL. Les quotas anonymes restent inchangés. L’initialisation du routage dispose de cinq secondes d’accès à la base ; vérifiez cet accès si le démarrage signale qu’il ne peut pas initialiser les indications de routage des postes.

## Profil PostgreSQL installé

La configuration fournie pour la base métier fixe `max_connections=160`, `shared_buffers=1GB`, `work_mem=16MB`, `temp_file_limit=256MB`, `max_wal_size=1GB` et `wal_compression=lz4`. La base d’identité séparée conserve son plafond de 48 connexions. Ces réglages ne réservent pas les ressources de l’hôte et ne garantissent pas une capacité de parc.

Intégrez les buffers partagés, le cache du système, les connexions et la maintenance au budget mémoire. `work_mem` s’applique à chaque opération de requête et peut se multiplier avec les opérations concurrentes et les workers parallèles. La limite des fichiers temporaires s’applique par processus PostgreSQL, pas à toute l’instance. Voir les [réglages de ressources PostgreSQL](https://www.postgresql.org/docs/18/runtime-config-resource.html).

Conservez `fsync`, `full_page_writes` et `synchronous_commit` activés. LZ4 compresse les images de pages du WAL sans retirer ces contrôles de durabilité. `max_wal_size` est une cible de checkpoint, pas un quota disque : de fortes écritures ou un archivage en échec peuvent retenir davantage de WAL. Surveillez sa taille réelle et l’espace libre. Voir les [réglages WAL](https://www.postgresql.org/docs/18/runtime-config-wal.html).

### Supervision restreinte de la base

Les installateurs et le démarrage local préparent la supervision privée après la migration applicative et avant de démarrer les processus applicatifs. Un échec de préparation les laisse arrêtés. Après une mise à jour, appliquez la configuration gérée de l’installation et prévoyez un redémarrage PostgreSQL si le préchargement ou la mémoire partagée changent.

`pg_stat_statements` suit les exécutions, y compris les instructions imbriquées, avec au plus 10 000 entrées. La collecte des commandes utilitaires et de la planification reste désactivée ; n’utilisez pas les compteurs de planification pour mesurer l’activité courante. La mesure des temps d’I/O et d’I/O WAL est activée. Voir les [statistiques des instructions](https://www.postgresql.org/docs/18/pgstatstatements.html).

Demandez à l’administrateur de la base d’accorder `milvago_observer` à un compte de supervision dédié, selon votre procédure habituelle de gestion des identifiants. Ce groupe ne peut pas se connecter lui-même. Ne l’accordez pas aux comptes API, projection ou migration. Connectez le compte de supervision à la base métier puis exécutez :

```sql
SELECT * FROM milvago_ops.statement_metrics()
ORDER BY total_exec_time DESC LIMIT 20;
SELECT * FROM milvago_ops.io_metrics();
SELECT * FROM milvago_ops.wal_metrics();
SELECT * FROM milvago_ops.wait_metrics();
SELECT * FROM milvago_ops.table_metrics();
```

Ces fonctions exposent les coûts, attentes et compteurs de maintenance sans texte SQL, paramètres ni contenu de conversation. Les coûts SQL concernent la base connectée ; les compteurs I/O et WAL décrivent l’instance PostgreSQL. L’extension sous-jacente peut conserver du SQL représentatif : réservez ses interfaces brutes aux administrateurs de la base. Comparez les variations sur une même période en tenant compte des remises à zéro. Configurez votre collecteur et vos alertes ; cette interface n’installe pas de tableau de bord.

## Caches MultiXact

Les profils fournis pour la base métier définissent `multixact_member_buffers=16MB` et `multixact_offset_buffers=4MB`, y compris avec les sauvegardes. Incluez ces 20 Mio de pages de cache partagées dans le budget mémoire PostgreSQL. Pour une instance PostgreSQL administrée séparément, examinez les réglages avec son administrateur et planifiez le redémarrage nécessaire de la base. Consultez les [réglages mémoire PostgreSQL](https://www.postgresql.org/docs/18/runtime-config-resource.html).

Si les temps de réponse augmentent avec des attentes `MultiXactMember` ou `MultiXactOffset`, comparez les variations de ces compteurs sur une même période de charge :

```sql
SELECT name, blks_hit, blks_read, blks_written
FROM pg_stat_slru
WHERE name IN ('multixact_member', 'multixact_offset');
```

Rapprochez-les des attentes de `pg_stat_activity` et de la latence applicative avant d’ajuster les caches. La seule réduction de ces lectures ne démontre pas une capacité d’ingestion. Consultez les [statistiques PostgreSQL](https://www.postgresql.org/docs/18/monitoring-stats.html).

## Préserver la capacité et la durabilité

Les quotas d’admission de l’API sont partagés dans PostgreSQL : ajouter des pods ne multiplie pas le budget autorisé. Les lots d’export sont bornés par nombre d’événements et par taille JSON ; un lot part sans attendre son remplissage. Les petits volumes n’attendent donc pas un seuil d’événements.

Le registre de livraison est validé après l’acquittement distant. Une interruption entre cet acquittement et le commit peut provoquer une retransmission : l’idempotence du registre local ne garantit pas une réception réseau exactement une fois. Consultez [Observabilité](../administration/observabilite.md) pour les règles de livraison.

Dimensionnez CPU, mémoire et stockage PostgreSQL avec l’historique conservé, les index, le WAL, les purges et les sauvegardes. Maintenez l’autovacuum et les statistiques à jour ; examinez les plans des requêtes coûteuses et les attentes avant de modifier les ressources. Voir la [maintenance PostgreSQL](https://www.postgresql.org/docs/current/routine-vacuuming.html).

Comptez les rapports de santé des détecteurs séparément des événements métier et des heartbeats, y compris les rapports sans observation. À raison d’un rapport toutes les 30 secondes, un navigateur actif sur chacun de 8 000 postes pendant huit heures produit 7,68 millions de rapports par jour, soit 230,4 millions sur 30 jours. Adaptez cette estimation au nombre réel de navigateurs et d’heures d’activité. Incluez les reçus des rapports, les index et le WAL dans le budget de stockage, et mesurez les pointes et les reprises de file en plus de la moyenne quotidienne.

Conservez `fsync` activé. Milvago ouvre ses connexions applicatives et de stockage avec `synchronous_commit=on` ; ce réglage ne configure pas la réplication vers des serveurs secondaires. La [documentation du WAL](https://www.postgresql.org/docs/18/runtime-config-wal.html) précise les réglages de durabilité. Les tailles et rétentions sont à estimer à partir des données stockées, selon les [prérequis techniques](../introduction/hardware-requirements.md).

Lorsque PostgreSQL signale une confirmation de réplication incertaine, l’API renvoie `503 database_commit_uncertain` avec `Retry-After: 2`. L’opération peut déjà être enregistrée. Les collecteurs conservent les identifiants du lot lors de leurs tentatives ; pour une modification dans la console, actualisez son état avant de la soumettre à nouveau. Examinez la santé de la réplication et la connectivité PostgreSQL. Une réponse applicative réussie ne qualifie pas, à elle seule, les garanties de bascule ou de reprise : exercez les pannes prévues et la procédure de restauration.

### Distinguer les trois pannes

- **PostgreSQL temporairement indisponible** : l'API répond `503`. L'agent conserve les événements dans son magasin chiffré et les rejoue avec les mêmes identifiants. L'autorisation, la révocation et les quotas ne passent jamais en mode permissif.
- **Perte du stockage PostgreSQL** : les événements déjà acquittés dépendent de la réplication, des sauvegardes physiques et de [l'archivage WAL avec restauration à un instant précis](https://www.postgresql.org/docs/current/continuous-archiving.html). Préparez cette restauration et mesurez réellement son RPO et son RTO.
- **Destination OTLP indisponible** : Milvago conserve les événements non acquittés par le récepteur et réessaie. Si un Collector accepte puis relaie les lots, sa propre file persistante devient responsable de leur garde.

La rétention configurée et les effacements volontaires restent prioritaires : une indisponibilité prolongée ne doit pas prolonger implicitement la conservation. Une livraison après reprise peut être répétée ; les destinations doivent accepter une sémantique au moins une fois.

### Dimensionner les files de reprise

Fixez d'abord la durée de panne que vous voulez absorber. Pour chaque file, estimez `débit maximal observé × taille haute d'un événement × durée`, puis ajoutez la marge nécessaire aux lots, index, écritures temporaires et variations de trafic. Vérifiez le résultat sur le volume réel : une capacité exprimée en lots ne garantit aucune durée sans ces mesures.

Surveillez la file locale des agents, l'âge du plus ancien export Milvago en attente et, pour le Collector, `otelcol_exporter_queue_size`, `otelcol_exporter_queue_capacity`, les échecs d'enqueue et les échecs d'envoi. Alertez avant 70 % de capacité. Une file continuellement croissante signale un destinataire plus lent que l'entrée ; ajouter des pods peut alors augmenter la pression sans résoudre la cause.

Testez séparément le retour de PostgreSQL, la reprise d'un Collector après redémarrage et une restauration PITR sur une base jetable. Rapprochez les identifiants acquittés, stockés et livrés ; un simple retour au vert des sondes ne prouve pas la conservation des événements.

### Estimer la bande passante du lien de l’API

Calculez séparément le débit entrant et le débit sortant. Pour chaque route, mesurez sur le même intervalle le nombre de requêtes par seconde, réessais compris, et la taille moyenne des requêtes et des réponses. Pour chaque sens, appliquez `Mbit/s = 8 × somme(requêtes/s × octets/requête) / 1000000` avec les octets du sens considéré. Utilisez les tailles mesurées sur le lien si elles sont disponibles. Si vous partez des corps HTTP, tenez compte des en-têtes, de TLS et du transport.

Avec 8 000 agents envoyant un heartbeat toutes les cinq secondes, le rythme est de 1 600 requêtes/s. Un corps de 1 000 octets représenterait à lui seul 12,8 Mbit/s entrants pour les heartbeats. Ajoutez les rapports de santé et les consultations de politique (chacun toutes les 30 secondes par agent dans la charge de référence), les lectures du catalogue (toutes les 60 secondes), le trafic métier et les lectures console. Convertissez les événements/s en requêtes/s à partir du nombre réel d’événements par lot. Pendant le rattrapage, comptez les lots rejoués et les événements nouveaux.

Refaites le calcul sur l’intervalle le plus chargé. Si la sauvegarde partage ce lien, ajoutez dans son sens de transfert le volume transmis divisé par la durée du transfert, en convertissant le résultat en Mbit/s. Vérifiez le budget obtenu avec les compteurs d’interface pendant une pointe et une sauvegarde réelles.

### Croissance mesurée des tables et du WAL

Un chargement direct en base pour 8 000 postes a inséré 64 000 événements métier, 8 000 enregistrements pour chacune des familles DLP, santé, découverte et audit, ainsi que leurs reçus. Le contenu chiffré comprenait 8 000 messages de 1 Kio et 1 024 de 16 Kio. Les volumes supplémentaires des tables mesurées comprennent leurs index et le stockage TOAST.

| Édition | Croissance des tables mesurées | WAL généré |
| --- | ---: | ---: |
| Community | 212,7 Mio | 416,5 Mio |
| Enterprise | 230,1 Mio | 501,1 Mio |

Les vues de lecture dérivées étaient vides pendant cet essai. Mesurer leur croissance sous trafic réel et prévoir séparément les archives WAL conservées et les sauvegardes.

## Plans des requêtes historiques

Les transactions d’une organisation et les travaux de stockage utilisent des plans PostgreSQL personnalisés. Les dates réelles permettent à PostgreSQL d’exclure les partitions historiques avant de prendre leurs verrous de relation. Ce réglage reste local à la transaction ; un heartbeat sans rapport de détection conserve le mode de planification habituel de la connexion. Lors d’un diagnostic SQL, reproduisez le mode de planification de l’application et examinez les verrous de relation avec les lignes parcourues et le temps de planification.

## Entretenir les partitions historiques

L’historique de découverte, les événements Shadow AI et leur contenu conservé, les rapports de santé et leurs observations d’inventaire, ainsi que les anciens événements utilisent des partitions journalières UTC. Les traces DLP utilisent également des partitions journalières UTC, selon leur propre date enregistrée. L’audit utilise des partitions mensuelles UTC ; le même processus prépare le mois courant et les trois mois suivants. Les événements et leurs données dépendantes basculent ensemble pendant la migration. Les rapports de santé utilisent leur date de réception ; les événements métier utilisent leur date d’événement. Maintenez le service Compose `partitions` en fonctionnement : il vérifie les partitions chaque minute et prépare sept jours d’avance avec une connexion de migration. Il n’expose aucun port HTTP et ne demande ni identifiants du fournisseur d’identité ni clés de contenu. La configuration fournie fixe `max_locks_per_transaction=1024` et `max_connections=160` ; leur modification exige un redémarrage planifié de PostgreSQL. Vérifiez le plafond de 160 connexions avec tous les réplicas et les chevauchements de déploiement avant de changer votre topologie.

Avant de mettre à niveau une base existante, effectuez une sauvegarde vérifiée et prévoyez une fenêtre de maintenance. L’historique est copié par lots validés ; ses accès peuvent être indisponibles jusqu’à la bascule. Après une interruption, relancez la migration avec la même base et les mêmes identifiants. Ne supprimez ni ses volumes ni son état de migration. Une partition journalière manquante produit `503 storage_not_ready` avec un délai de reprise ; rétablissez le processus de partitions avant de considérer les renvois comme une ingestion réussie.

Arrêtez tous les processus API de l’ancienne version, y compris les processus combinés `all`, et laissez leurs requêtes en cours se terminer avant de lancer la migration. Démarrez uniquement la nouvelle version après la réussite de la migration : les anciens et nouveaux formats d’admission ne doivent pas fonctionner simultanément.

## Diagnostiquer avant d’ajuster

| Observation | Vérification utile |
| --- | --- |
| Réponses API `429` | Identifier le quota atteint et respecter la reprise indiquée ; augmenter le HPA ne relève pas les quotas. |
| Réponses API `503` | Examiner le code d’erreur, les journaux, l’admission, les pools et la disponibilité PostgreSQL. |
| File du Collector proche de sa capacité | Vérifier le débit du destinataire, l'espace persistant et les échecs d'enqueue ; ne pas augmenter aveuglément la file. |
| Retard ou échec d'archivage WAL | Rétablir l'archive et vérifier la chaîne de restauration avant de considérer les événements acquittés comme protégés. |
| CPU API limité, pods prêts | Examiner le throttling et la capacité des nœuds avant de modifier requests, limits ou réplicas. |
| PostgreSQL saturé ou attentes de pool | Distinguer CPU, entrées/sorties, verrous et plans SQL ; davantage de pods peut aggraver la contention. |
| Backlog avec PostgreSQL disponible | Vérifier le nombre de partitions exécutables et les réponses du destinataire ; ses `429`, `503` ou délais de reprise limitent aussi le débit. |
| Métrique HPA inconnue ou périmée | Contrôler maintenance, scrape authentifié, labels, adaptateur et fraîcheur ; ne pas remplacer l’absence par zéro. |
| Pods supplémentaires Pending ou non Ready | Contrôler ressources du cluster, événements Kubernetes, image et sondes. |
| Réplicas encore présents après une pointe | Observer la fenêtre glissante de 300 secondes et la baisse progressive avant de conclure à un défaut. |

## Ajuster avec une charge représentative

1. Fixez vos objectifs de temps de réponse API et de délai de livraison complet, ainsi que le trafic, les destinations et la rétention attendus.
2. Rejouez des pointes répétées avec un historique représentatif. Mesurez séparément la fin d’ingestion, la réception chez le destinataire et la validation du registre ; vérifiez les événements manquants, les reprises et les doublons.
3. Relevez les réplicas réellement Ready, CPU/throttling, mémoire, connexions, attentes PostgreSQL, pools et temps réseau. Vérifiez que les pods ajoutés effectuent du travail.
4. Modifiez une seule variable justifiée par ces mesures, puis comparez à charge et historique identiques. Ne masquez pas une saturation par un simple allongement des délais d’attente.
5. Contrôlez le retour naturel au minimum, une mise à jour avec remplacement de pods et la reprise après indisponibilité avant de retenir vos réglages.
