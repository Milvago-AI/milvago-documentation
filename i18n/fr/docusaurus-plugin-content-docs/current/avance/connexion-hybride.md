---
sidebar_position: 7
title: Vérifier la connexion hybride de l’agent
---

# Vérifier la connexion hybride de l’agent

Ce guide s’adresse aux administrateurs qui préparent un **pilote Community ou Enterprise dans un environnement isolé**. Les paquets hybrides sont en cours de validation. Sur les postes de production, conservez la version approuvée.

Ouvrir la console en HTTPS permet de vérifier la connexion du navigateur à la console. L’agent utilise deux autres adresses HTTPS. Vérifiez-les toutes les deux avant d’enrôler un poste.

## Points à vérifier avec l’équipe réseau

| Étape | Connexion attendue | Vérification |
| --- | --- | --- |
| Premier enrôlement | L’agent vérifie le serveur et présente la clé de déploiement de l’organisation. | Utilisez l’adresse d’enrôlement et un paquet à jour pour cette organisation. |
| Après l’enrôlement | L’agent et le serveur utilisent le TLS mutuel (mTLS) pour vérifier leurs identités respectives. | Utilisez l’adresse de service. Chaque poste possède son propre certificat et sa propre clé privée. |

Les deux connexions exigent TLS 1.3, l’échange de clés hybride `X25519MLKEM768` et la suite `TLS_AES_256_GCM_SHA384`. Le profil strict refuse un échange de clés uniquement classique. Les certificats du canal utilisent ML-DSA-87. L’agent vérifie aussi deux signatures sur chaque document de politique signé, Ed25519 et SLH-DSA. Les preuves courtes d’actualisation de la politique utilisent Ed25519 et ML-DSA-87.

## Vérifier le pilote

1. Demandez les deux adresses HTTPS et leurs ports à l’administrateur qui a préparé le paquet. Vérifiez que le certificat du serveur couvre les deux noms d’hôte. Autorisez les connexions sortantes vers ces deux adresses. Si un proxy est nécessaire, utilisez un tunnel CONNECT qui préserve la connexion TLS jusqu’à Milvago.
2. Sur chaque instance de l’API, vérifiez les [paramètres du canal](../installation/variables-environnement.md). Indiquez le chemin absolu du fichier de configuration privé dans `MILVAGO_HYBRID_CONFIG` et réglez `MILVAGO_AGENT_CHANNEL_MODE` sur `strict`. Avec un mode explicite, l’API refuse de démarrer si la configuration manque. Réservez l’accès au fichier au compte de service.
3. Installez le paquet signé correspondant sur un poste de test. Dans [Postes](../fleet/postes.md), vérifiez l’organisation et approuvez le poste attendu s’il est en attente. Après approbation, attendez un nouveau contact. Vérifiez la synchronisation de la politique et contrôlez chaque navigateur séparément.
4. Répétez l’installation sur un deuxième poste. Dans le pilote isolé, révoquez le premier poste. Vérifiez que le serveur refuse sa prochaine requête authentifiée et que le second poste continue de se synchroniser. Un poste hors ligne ne peut prendre connaissance d’une révocation qu’à sa reconnexion.

Une organisation a au plus une clé de déploiement active. Sa rotation invalide les anciens fichiers d’installation et préserve les certificats des postes déjà enrôlés. Pour retirer un seul poste, révoquez ce poste. En cas de perte de clé ou d’expiration du certificat, suivez la [procédure de récupération du poste](../administration/deploiement.md). La [rotation de la clé de chiffrement des contenus](../administration/confidentialite.md) est une opération distincte.

### Vérifier l’inventaire Enterprise après une mise à niveau

Avant de changer de version, choisissez un poste de test sur lequel une application du catalogue signé est installée. Vérifiez que le poste figure dans [Applications IA](../monitoring/ai-applications.md). Utilisez des versions compatibles du serveur, du pont et du collecteur, y compris lors d’un retour arrière.

Le collecteur hybride exige les deux signatures Ed25519 et SLH-DSA du catalogue d’applications. Les politiques peuvent continuer à se synchroniser même si le collecteur ne dispose d’aucun catalogue compatible. Il peut encore utiliser un catalogue hybride déjà vérifié jusqu’à son expiration. Après la mise à niveau, vérifiez qu’une nouvelle observation remonte pour le poste de test. Une ligne déjà présente ne suffit pas à confirmer la reprise de l’inventaire.

### Vérifier la politique du navigateur pendant une coupure du serveur

Avant de révoquer le premier poste de test, vérifiez chaque profil de navigateur géré dans un pilote isolé. Laissez l’agent local et l’extension en fonctionnement pendant tout le test.

1. Choisissez deux pages témoins accessibles indépendamment de Milvago. Après une synchronisation réussie de la politique, vérifiez que le navigateur ouvre la page autorisée et bloque l’autre conformément à la politique.
2. Coupez uniquement la connexion du poste de test au serveur pilote pendant que la politique signée est valide. Rouvrez les deux pages plusieurs fois dans de nouveaux onglets, y compris après cinq minutes si la politique est toujours valide. Les actualisations locales ne prolongent pas la validité de la politique signée.
3. Rétablissez la connexion. Dans [Postes](../fleet/postes.md), vérifiez qu’un nouveau contact provient du même poste. Confirmez la synchronisation de la politique puis testez à nouveau les deux pages. Si le résultat change, suspendez le déploiement et vérifiez l’extension et l’agent local.

Testez séparément l’expiration dans Chromium. Choisissez une troisième page témoin sur un service d’IA couvert par l’extension et autorisé par votre politique. Vérifiez qu’elle s’ouvre avant la coupure. Maintenez la coupure jusqu’à l’expiration de l’autorisation signée. Au prochain contrôle de la politique, l’extension doit bloquer ce service. La page autorisée située hors des services couverts doit rester accessible. Rétablissez la connexion et vérifiez que les règles initiales s’appliquent à nouveau après la synchronisation. En cas d’écart, suspendez le déploiement.

Si Chromium bloque un service d’IA autorisé alors que le poste continue à communiquer avec le serveur, vérifiez la liaison entre l’extension et l’agent local. Un contact récent du poste confirme uniquement la communication avec le serveur. Ouvrez le profil géré du navigateur et vérifiez que l’extension et l’agent local correspondent à la même édition. Une fois la liaison rétablie, testez à nouveau les trois pages avant de reprendre le déploiement.

Pour tester la révocation, utilisez un autre poste de test que vous pourrez réenrôler. La révocation est définitive pour cette identité. Déconnectez le poste pendant que son autorisation est valide, révoquez-le dans la console et vérifiez le journal d’audit. Hors ligne, le poste peut continuer à appliquer sa dernière politique signée. Reconnectez-le avant l’expiration de l’autorisation. Après le refus du serveur et le prochain contrôle de la politique par Chromium, les deux pages des services d’IA doivent être bloquées et la page hors périmètre doit rester accessible.

Ce test vérifie la navigation. Vérifiez séparément l’inspection des requêtes avant de vous y fier.

### Vérifier les mises à jour de Firefox

Si le pilote Linux ou macOS utilise le service local de mise à jour de l’agent hybride, Firefox doit prendre en charge TLS 1.3 avec `X25519MLKEM768` et reconnaître l’autorité de certification locale installée pour ce poste. Le service refuse l’échange de clés classique. Testez chaque profil Firefox géré avant de généraliser le déploiement.

Dans `about:addons`, vérifiez que l’extension de votre édition est active et que sa version correspond au XPI signé fourni avec le paquet. Répétez ce contrôle après le redémarrage de Firefox. En cas d’échec, vérifiez la politique TLS du navigateur et l’installation du certificat local. Laissez la validation des certificats activée. Un contact récent dans la console confirme uniquement la connexion de l’agent au serveur.

### Vérifier le renouvellement automatique du certificat

Lors d’une synchronisation de la politique, l’agent tente de renouveler le certificat du poste s’il est encore valide et expire dans sept jours ou moins. Laissez le poste connecté et vérifiez qu’il peut joindre l’adresse de service en mTLS.

Si le serveur renvoie HTTP 503 pendant la préparation du certificat, l’agent peut continuer à utiliser son certificat actuel jusqu’à son expiration. Il attend une heure avant la prochaine tentative automatique, même si l’agent redémarre. Vérifiez le résultat à la première synchronisation de la politique après ce délai. Conservez l’état protégé du poste et la clé de déploiement de l’organisation.

Dans le [journal d’audit](../administration/audit.md), recherchez `device.certificate.stage` puis `device.certificate.activate` pour le même poste. Vérifiez qu’une synchronisation de la politique réussit après l’activation. Si le certificat expire ou si le poste perd sa clé, suivez la [procédure de récupération](../administration/deploiement.md).

### Renouveler l’autorité qui signe les certificats des postes

Utilisez cette procédure pour un changement planifié dans le pilote. Si vous soupçonnez une compromission, retirez immédiatement la confiance accordée à l’autorité concernée et lancez la récupération des postes. Conservez la clé de déploiement de l’organisation et la racine TLS du serveur.

- Préparez une autorité ML-DSA-87 distincte pour l’organisation. Son certificat doit rester valide plus de 30 jours. Dans l’entrée de l’organisation, remplacez `issuer_der` et `issuer_pkcs8` par le nouveau certificat et sa clé privée.
- Ajoutez un objet `previous_issuer` dans cette même entrée. Indiquez uniquement `issuer_der` avec l’ancien certificat public au format DER encodé en Base64 et `retire_at` avec une date et une heure UTC au format RFC 3339. Fixez le retrait dans les 30 jours, au plus tard à l’expiration de l’ancien certificat. Gardez l’ancienne clé privée hors de la configuration.
- Coordonnez le redémarrage de toutes les instances de l’API avant de renouveler les certificats des postes. Sur chaque agent compatible, exécutez `renew-certificate` sous le compte du service, avec le chemin du répertoire d’état protégé. Vérifiez une nouvelle synchronisation authentifiée de la politique sur chaque poste. Retirez `previous_issuer` et redémarrez toutes les instances une fois la transition terminée.

L’ancienne autorité sert à vérifier les certificats existants jusqu’à l’échéance. La nouvelle signe chaque renouvellement. Un poste qui manque cette échéance doit passer par la récupération.

### Remplacer la racine TLS du serveur

Prévoyez une interruption du pilote. Terminez d’abord toute activation ou récupération en cours. Conservez les deux adresses HTTPS, l’organisation, les clés de signature des politiques et les certificats des postes.

- Obtenez les empreintes SHA-384 des deux racines par un canal de confiance indépendant. Chaque empreinte couvre le certificat DER entier et comporte 96 caractères hexadécimaux minuscules sans séparateur. Utilisez une nouvelle clé ML-DSA-87 et conservez sa partie privée hors ligne.
- Suspendez la synchronisation des agents. Si l’agent intègre une racine, préparez pour cette opération la version signée qui intègre la nouvelle. Basculez toutes les instances de l’API vers la nouvelle racine et le certificat serveur correspondant. Un agent qui ne connaît que l’ancienne racine reste hors ligne jusqu’à sa migration.
- Exécutez la commande suivante sous le compte du service avec accès à la clé du poste. Remplacez les paramètres et transmettez uniquement le nouveau certificat public DER sur l’entrée standard.

`agent rotate-server-root STATE_DIR OLD_SHA384 NEW_SHA384 < new-root.der`

Redémarrez l’agent. Vérifiez une nouvelle synchronisation authentifiée de la politique et la conservation de l’identité du poste. En cas d’échec, vérifiez les empreintes, la version installée, l’heure du serveur et les deux adresses HTTPS. Corrigez la cause avant de réessayer. Ne restaurez jamais une sauvegarde de `state.bin` pour annuler le changement.

## Si la synchronisation s’arrête

| Symptôme | Vérification |
| --- | --- |
| Console accessible, enrôlement impossible | Vérifiez l’heure du poste, les deux noms DNS, la chaîne de certificats et l’organisation du paquet. Préservez l’état chiffré du poste. |
| HTTP 403 sur la route publique de l’agent | En mode strict, l’API publique refuse le trafic des agents. Vérifiez le paquet et les deux adresses dédiées. Réservez le mode `migration` aux transitions planifiées pendant lesquelles les anciens agents utilisent encore la route publique. |
| `503 policy_pending` | Laissez l’agent réessayer. Si les refus persistent, échelonnez les installations et consultez la [file de signature et les alertes](dimensionnement-postgresql-hpa.md). Une nouvelle tentative ne prolonge pas la validité de la politique en cache. |
| Contact récent du poste, navigateur silencieux | Ouvrez le profil géré du navigateur et vérifiez l’extension de cette édition. Consultez les [contrôles du navigateur](../fleet/postes.md). |

Pour vérifier les autorités de confiance, les paramètres du proxy et la réinstallation, consultez la [configuration de l’agent](agent-configuration.md).
