---
sidebar_position: 2
title: Prérequis technique
---

# Prérequis technique

Cette page présente les composants et les ressources à prévoir pour déployer Milvago Community ou Enterprise. Le dimensionnement dépend du nombre de postes actifs, du volume d'événements, des contenus conservés et de leur durée de rétention.

## Plateforme serveur

| Élément | Prérequis de déploiement |
| --- | --- |
| Hôte | Machine physique ou virtuelle Linux x86-64, avec un moteur de conteneurs Linux |
| Application | Image Milvago correspondant à votre édition ; le serveur Go sert également la console web |
| Base de données | PostgreSQL, avec stockage persistant sur SSD et sauvegardes sur un stockage distinct |
| Identité | Keycloak, avec une base dédiée, une URL publique et un certificat TLS |
| Accès | Noms DNS et HTTPS pour Milvago et le fournisseur d'identité |
| Stockage temporaire | Répertoire inscriptible pour la préparation des installateurs et des mises à jour |

Les fichiers Compose de Community et de l’installation locale Enterprise indiquent **PostgreSQL 19.0** et **Keycloak 26.8.3-0**. Vérifiez les versions de votre distribution et la disponibilité des images pour votre processeur, en particulier sur ARM64.

Si vous utilisez déjà PostgreSQL 18, prévoyez une [mise à niveau majeure](https://www.postgresql.org/docs/19/upgrading.html) pour les bases de l’application et du service d’identité. Testez les sauvegardes et la restauration dans un environnement séparé avant de changer d’image. Ne démarrez jamais PostgreSQL 19 directement sur le répertoire de données de PostgreSQL 18.

Milvago n'héberge pas de modèle de langage : **aucun GPU ni accélérateur IA n'est nécessaire**. La console est intégrée au serveur et ne nécessite pas de service Node.js en production. Les systèmes destinataires des exports Enterprise, tels qu'un collecteur OTLP ou un SIEM, se dimensionnent séparément.

## Dimensionner CPU et mémoire

Dimensionnez l'ensemble **Milvago, PostgreSQL et Keycloak**, ainsi que le système hôte et le moteur de conteneurs. Ces services peuvent partager une machine ou être hébergés séparément.

| Environnement | vCPU | RAM | Espace disque |
| --- | ---: | ---: | ---: |
| Laboratoire | 1 | 2 Go | 50 Go |
| Production, moins de 1 000 postes | 2 | 4 Go | 150 Go |
| Production, à partir de 1 000 postes | 4 | 8 Go | 300 Go |

Ces valeurs sont des points de départ pour un hôte partagé. Adaptez-les au nombre d'événements envoyés par poste, à la durée de rétention et aux pointes d'activité. Conservez le stockage PostgreSQL sur SSD, comme indiqué dans la section [Stockage et rétention](#stockage-et-rétention).

Pour 8 000 postes, déterminez CPU, mémoire et stockage à partir des débits soutenus d'événements et de rapports techniques, des consultations simultanées et des contenus conservés. Les points de départ ci-dessus ne dimensionnent pas la charge décrite plus bas.

| Composant | Facteurs à prendre en compte |
| --- | --- |
| Milvago | Débit d'événements, synchronisations simultanées des postes, consultations, rapports et exports activés |
| PostgreSQL | Volume conservé, index, recherches, écritures simultanées, purges et sauvegardes |
| Keycloak | Connexions simultanées, renouvellements de session et intégrations d'identité |

Réservez séparément la mémoire de PostgreSQL, des services Go, de Keycloak, du reverse proxy et de l'hôte. Incluez les processus de projection, de maintenance, de sauvegarde et de restauration dans ce budget.

`work_mem` s'applique aux opérations des requêtes, y compris aux workers parallèles. Prévoyez les tris et hachages concurrents, les buffers partagés et la maintenance. Voir les [paramètres mémoire PostgreSQL](https://www.postgresql.org/docs/18/runtime-config-resource.html).

Pour chaque instance PostgreSQL, additionnez les connexions maximales de tous les pools applicatifs et workers, puis gardez une réserve pour la maintenance, les sauvegardes et l'administration. Le [guide de dimensionnement PostgreSQL](../avance/dimensionnement-postgresql-hpa.md) décrit les paramètres fournis et l'interface de supervision restreinte.

Définissez la capacité à partir d'une charge représentative de votre déploiement, puis conservez une marge pour les pointes d'activité, les redémarrages et la maintenance. Mesurez des salves répétées avec un historique représentatif, couvrant ingestion et livraison des exports ; suivez CPU, attentes PostgreSQL et pools avant de modifier ressources ou répliques. Le nombre de postes seul ne suffit pas : la fréquence des usages et la conservation des contenus influencent directement les besoins.

Le [guide de dimensionnement Keycloak](https://www.keycloak.org/high-availability/single-cluster/concepts-memory-and-cpu-sizing) complète cette évaluation pour le service d'identité. Les ressources de compilation des images et des agents se prévoient séparément des ressources d'exploitation.

## Essai de charge court avec 8 000 postes

Un essai de trois minutes sur Docker Desktop a utilisé 8 000 postes simulés dans une seule organisation, avec 512 000 événements métier préchargés. PostgreSQL était limité à 14 vCPU et 8 Gio de RAM. Le processus Go, qui hébergeait l’API, les workers de projection et le générateur de charge, était limité à 10 vCPU et 3 Gio. Les pools API autorisaient 16 connexions de contrôle, 8 d’ingestion et 4 de console.

L’essai a traité 278 événements métier et 1 600 signaux de présence par seconde, des rapports de santé et des vérifications de politique toutes les 30 secondes par poste, ainsi que des requêtes de catalogue de détection toutes les 60 secondes. Les 100 sessions console simulées ont émis au total 10 requêtes par seconde. Les 1 800 requêtes console ont abouti. Le p95 maximal en console était de 506 ms et le p99 maximal de 544 ms. Les 48 000 rapports de santé sont devenus visibles en moins de cinq secondes après la confirmation d’ingestion.

La charge mesurée portait sur les métadonnées métier, avec la collecte de contenu désactivée. Prenez ces chiffres comme référence pour les conditions de l’essai. Vérifiez la charge soutenue, l’historique, les pointes de rattrapage, les connexions simultanées et la croissance du stockage avant de dimensionner un déploiement réel.

Les trois relevés effectués pendant la charge courte ont atteint environ 8 Gio de mémoire pour PostgreSQL et 0,59 Gio pour le processus Go. Le volume de données de l’essai a atteint 6,0 Gio sur l’ensemble du parcours. Lors d’un essai distinct de lecture à froid avec 4 096 000 événements préchargés, PostgreSQL a atteint sa limite de 8 Gio et le volume de test 16,8 Gio. Ces mesures décrivent les deux jeux de données et le stockage du banc.

### Essai Enterprise de cinq minutes avec un historique plus volumineux

L’essai Enterprise du 30 novembre 2026 a utilisé des routes HTTP isolées, des identifiants synthétiques, le schéma `2026110563`, 4 096 000 événements métier préchargés, 8 000 postes simulés et 100 sessions console. PostgreSQL était limité à 18 vCPU. Les pools de l’API autorisaient 16 connexions de contrôle, 12 d’ingestion et 4 de lecture. Le générateur a envoyé 83 400 événements métier, 480 000 heartbeats, 80 000 rapports de santé, 80 000 requêtes de politique et 40 000 requêtes de catalogue. À la fin, la base contenait 4 179 400 faits et autant de reçus. Sur 3 000 lectures console, le p95 le plus élevé était de 644 ms et le p99 le plus élevé de 783 ms.

Sur cette configuration, la pointe à trois fois le débit nominal s’est arrêtée après 15,07 secondes quand la plus ancienne mise à jour Shadow en attente a dépassé cinq secondes. L’essai de rattrapage s’est arrêté après 18,33 secondes, une fois la file du générateur pleine. Ces chiffres servent de comparaison en charge nominale. La tenue en pointe, le débit de rattrapage et le dimensionnement en charge soutenue restent à établir pour cette version.

Une seconde construction du même schéma a ajouté un index pour la purge des rapports de santé. Sur cette version, la file du générateur s’est remplie au nominal après 36,97 secondes, avec sept demandes manquées. En pointe, la plus ancienne mise à jour Shadow en attente a atteint 5,335 secondes. Le rattrapage s’est arrêté après 15,73 secondes avec trois demandes manquées. La capacité soutenue pour 8 000 postes reste à démontrer sur cette version.

Le 1er décembre, la version intégrant le correctif de rétention DLP a tenu cinq minutes à 278 événements métier par seconde. Chacun des 83 400 événements avait un reçu correspondant. Sur 3 000 lectures console, le p95 maximal par route était de 764 ms et le p99 maximal de 906 ms. Pendant les 299 secondes de trafic mesurées, PostgreSQL a utilisé en moyenne 12,33 cœurs. L’API et le générateur de charge synthétique partageaient un conteneur qui a utilisé en moyenne 7,24 cœurs.

En pointe, la mise à jour Shadow la plus ancienne attendait depuis 5,413 secondes et l’essai s’est arrêté après 10,92 secondes. Le rattrapage s’est arrêté après 9,78 secondes lorsque la requête HTTP d’inventaire a expiré pendant la vérification de visibilité après accusé de réception. La capacité en charge soutenue reste à valider.

## Stockage et rétention

Prévoyez un stockage persistant sur SSD pour PostgreSQL. Son volume doit couvrir les données applicatives, les index, les journaux de transactions (WAL), les données d'identité et l'espace nécessaire à la maintenance.

Pour estimer le volume des événements, utilisez la formule suivante :

**Postes actifs × événements par poste et par jour × jours de conservation × taille moyenne stockée en base d'un événement.** La taille d’un message OTLP transmis est distincte de cette formule ; elle ne représente ni le volume stocké ni la croissance de PostgreSQL.

Ajoutez les contenus conservés, les inventaires, les audits et les index s'ils ne sont pas déjà inclus dans cette taille moyenne. Les événements et les contenus peuvent avoir des durées de conservation différentes. Prévoyez également l'espace des images, des installateurs et des journaux d'exploitation.

Les sauvegardes doivent disposer d'un stockage distinct et d'une procédure de restauration vérifiée. Gardez de l'espace libre pour les migrations et les pics d'écriture ; une purge de données ne réduit pas nécessairement immédiatement la taille du volume PostgreSQL.

Par exemple, 8 000 postes envoyant 1 000 événements par jour représentent les volumes suivants. La colonne des contenus illustre une charge utile chiffrée conservée de 4 Kio pour chaque événement :

| Rétention | Événements | Charge utile des contenus chiffrés seuls |
| --- | ---: | ---: |
| 30 jours | 240 millions | Environ 0,98 To |
| 365 jours | 2,92 milliards | Environ 11,96 To |
| 1 095 jours | 8,76 milliards | Environ 35,88 To |

Ici, 1 Kio vaut 1 024 octets et 1 To vaut 1 000 000 000 000 octets. Adaptez l'estimation aux réglages de collecte, à la proportion d'événements avec contenu, à la taille chiffrée et à la rétention des contenus. Mesurez la compression sur les données chiffrées stockées avant de compter sur un gain.

Comptez séparément les rapports de santé des détecteurs et les observations d'inventaire, selon le nombre réel de navigateurs actifs et la fréquence des rapports. Incluez les rapports sans observation, leurs reçus, les audits et les vues dérivées. Augmenter la rétention préserve les données collectées encore conservables ; cela n'active pas la collecte du texte et ne recrée pas les données supprimées.

Les capacités disque de départ ci-dessus ne dimensionnent pas cette charge. Mesurez les octets stockés par événement, incluez tous les index et chaque réplica, puis ajoutez le WAL et les sauvegardes séparées. Comptez également le processus de projection dans le budget CPU et mémoire ; il utilise son propre pool PostgreSQL borné.

Un essai de stockage a inséré 100 000 événements métier. Les métadonnées, les reçus et leurs index ont occupé en moyenne 1 628 octets supplémentaires par événement sur Community et 2 055 sur Enterprise. Un échantillon distinct de 10 000 messages chiffrés contenant chacun 1 Kio de texte a ajouté en moyenne 1 726 octets par message sur les deux éditions.

À ces moyennes, 240 millions d’événements représenteraient environ 391 Go sur Community ou 493 Go sur Enterprise pour les métadonnées et les reçus. Conserver un message comparable pour chaque événement porterait ces estimations à 805 Go et 907 Go respectivement (Go décimaux). Prévoir séparément les projections, les autres familles de données, le WAL, la maintenance et les sauvegardes.

## Débit du stockage et marge disponible

Mesurez les débits de lecture et d'écriture, les IOPS et la latence sur le stockage prévu, avec ingestion, consultations, checkpoints, autovacuum et sauvegardes simultanés. Comptez séparément les écritures de destination des sauvegardes et la restauration lorsqu'elles partagent l'hôte ou le chemin de stockage.

Les compteurs I/O PostgreSQL ne distinguent pas les lectures servies par le cache du système d'exploitation des lectures physiques du disque. Comparez leurs variations sur le même intervalle en tenant compte des remises à zéro. Voir les [statistiques PostgreSQL](https://www.postgresql.org/docs/18/monitoring-stats.html).

Distinguez données, WAL, sauvegardes et espace de maintenance. Conservez `fsync=on`, `full_page_writes=on` et `synchronous_commit=on`. Le WAL peut dépasser `max_wal_size` en cas de retard d'archivage ou de slots de réplication retenus. Voir les [paramètres du WAL](https://www.postgresql.org/docs/18/runtime-config-wal.html).

Une mesure Docker Desktop ou en machine virtuelle décrit ce chemin de stockage et de caches. Vérifiez l'hôte de production prévu avec un historique et des contenus représentatifs avant de considérer ses ressources CPU, mémoire ou disque comme suffisantes. Les connexions simultanées, TLS, les exports activés et les réglages de collecte influencent aussi le résultat.

## Déploiement Docker

Pour une installation de production, configurez TLS, les noms DNS, le relais SMTP, les secrets et les volumes persistants. Le fichier Compose fourni démarre Keycloak en mode production (`start`) et fournit un serveur de courrier de test. Raccordez un relais SMTP de production avant la mise en service.

## Postes équipés de l'agent

Les paquets d'installation ciblent **Windows x64** et **Linux x86_64**. La matrice des navigateurs et les modes de service Windows/Linux sont détaillés dans [Architecture technique](architecture.md).

Prévoyez de l'espace pour les binaires, l'état local, les journaux et la coexistence de l'ancienne et de la nouvelle version pendant une mise à jour. Les besoins mémoire du poste incluent également le navigateur et son extension. En Enterprise, tenez compte des services de collecte et de filtrage activés.

La file principale hors connexion est limitée par défaut à **10 000 événements et 8 Mio sérialisés**. Elle réunit les événements historiques et Shadow AI ; cette limite ne porte ni sur toute la mémoire ni sur tout le stockage de l'agent. Le cache de secours SYSTEM du navigateur reste distinct, avec ses propres limites de 1000 événements ou lots de santé et 8 Mio. Les quatre seuils `queue.max_events`, `queue.max_size_mb`, `logging.max_file_mb` et `logging.retained_files` sont ajustables dans `milvago.toml` ; les journaux utilisent par défaut un fichier courant et cinq archives, avec rotation à 10 Mio. Voir la [configuration de l'agent](../avance/agent-configuration.md).

## Réseau et préparation de l'exploitation

Les postes doivent pouvoir joindre l'URL HTTPS de Milvago. Les navigateurs utilisés pour la console doivent également joindre le fournisseur d'identité. Prévoyez la résolution DNS et la synchronisation horaire ; conservez PostgreSQL sur un réseau privé. Les connexions et les ports sont détaillés dans [Architecture technique](architecture.md).

Estimez la bande passante entrante des charges utiles par **événements par seconde × octets moyens transmis par événement × 8**, en bits par seconde. Par exemple, 8 millions d'événements sur huit heures actives représentent environ 278 événements/s ; à 1 Kio transmis par événement, les seules charges utiles représentent environ 2,28 Mbit/s.

Ajoutez les heartbeats, rapports des détecteurs, en-têtes HTTP/TLS, réponses, consultations, exports, sauvegardes et téléchargements de mises à jour sur chaque liaison concernée. Utilisez les octets transmis pour le réseau et les octets chiffrés stockés pour le stockage. Incluez le rejeu après une coupure en plus du trafic habituel. Échelonnez les déploiements sur les grandes flottes pour limiter les pointes de transfert.

Avant la mise en production, vérifiez les temps de réponse, la croissance du stockage, les opérations de purge, la restauration des sauvegardes et la reprise après une coupure. Utilisez ces résultats pour ajuster les ressources et les seuils de supervision de votre environnement.


Pour un cluster 18.x existant, consultez les [consignes de mise à niveau vers PostgreSQL 18.7](https://www.postgresql.org/docs/18/release-18-7.html#RELEASE-18-7-MIGRATION) avant sa mise à jour.
