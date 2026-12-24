---
sidebar_position: 9
title: Déploiement
---

# Déploiement

## Accéder au déploiement

Il n’existe pas d’entrée de navigation **Déploiement**. Pour gérer une clé, cliquez sur **Administration**, puis sur **Paramètres**, et ouvrez **Clé de déploiement**. En Enterprise : **Administration** > **Organisations** > l’organisation concernée > **Clé de déploiement**. Vous devez disposer de `deployment_keys.read` (« Consulter les clés de déploiement »).

1. Cliquez sur **Générer une clé**, **Faire tourner** ou **Révoquer**, selon l’état affiché.
2. Lisez l’avertissement qui précise l’effet sur les installateurs déjà distribués.
3. Confirmez l’action.
4. Vérifiez l’état et la date de dernière rotation dans le panneau ; les postes déjà inscrits ne sont pas modifiés.

Cette page décrit comment les **postes** sont enrôlés : la clé de déploiement qui autorise l'inscription, les installateurs qui la portent, et ce qui arrive à un poste après son installation. Pour l'installation de la plateforme elle-même (serveur, base, images), voir [Installation des composants](../installation/composants.md).

## La clé de déploiement

La clé de déploiement autorise l'inscription d'un poste. Sous Windows, elle se trouve dans un fichier de provisionnement séparé ; le MSI ne contient aucun secret d'organisation. Le RPM Linux actuel porte encore la clé. Chaque poste reçoit ses propres identifiants après son inscription. Le panneau dans [Paramètres](parametres.md), et sur la page de chaque [organisation](organisations.md) en Enterprise, affiche l'état, la création, la dernière rotation et le nombre d'installations.

- **Générer une clé** ou **Faire tourner** : téléchargez ensuite un nouveau ZIP Windows. Les anciens fichiers et RPM Linux ne peuvent plus inscrire de postes. Les postes déjà inscrits restent inchangés.
- **Révoquer** : aucun nouveau poste ne peut s'inscrire avant la génération d'une nouvelle clé. Les postes déjà inscrits restent inchangés.

Pour un déploiement en nombre, prévoyez au maximum **30 demandes d’installation par minute et par clé de déploiement** sur `POST /v2/install`. Chaque nouvelle tentative compte. Si le serveur renvoie le code HTTP 429, attendez la minute suivante avant de réessayer avec les mêmes données de provisionnement. La limite de postes de votre licence reste applicable.

![Milvago - La clé de déploiement](/img/docs/fr/administration-deploiement-01.png)

## En cas de perte d’un poste ou d’un fichier d’installation

| Élément exposé | Action |
| --- | --- |
| Un poste déjà enrôlé | Avec `devices.revoke`, révoquez ce poste dans [Postes](../fleet/postes.md). La seule rotation de la clé de déploiement laisse son identité active. |
| Un paquet ou un fichier de configuration contenant la clé de déploiement | Avec `deployment_keys.read`, `deployment_keys.revoke` et `deployment_keys.rotate`, sélectionnez l’organisation concernée. Révoquez la clé pour suspendre les nouveaux enrôlements ou faites-la tourner pour les poursuivre avec une nouvelle clé. Retirez les anciens paquets des outils de distribution et téléchargez les nouveaux avant la prochaine installation. |
| Le poste et le fichier d’installation | Effectuez les deux opérations. Examinez les enrôlements récents et ceux en attente dans cette organisation. Révoquez séparément les postes non autorisés. |

Avec `audit.read`, ouvrez le [journal d’audit](audit.md) de l’organisation concernée. Vérifiez l’action, la cible et l’heure. Ne joignez ni clé ni fichier de configuration d’installation à une demande d’assistance.

## Télécharger l'agent

Confirmez l'**URL HTTPS publique** dans [Paramètres](parametres.md), puis cliquez sur **Windows ZIP**. Une seule archive contient le MSI immuable, son script PowerShell, le JSON de provisionnement de cette organisation et un `README.md` avec la commande d’installation. Le téléchargement exige `installers.download` et `deployment_keys.read`. Si votre compte utilise un second facteur, le ZIP exige une vérification de moins de 5 minutes : la console la redemande si besoin, puis le ZIP se télécharge automatiquement. Une clé API ne peut jamais le télécharger ; le RPM Linux ne demande pas de nouvelle vérification. Le ZIP et le JSON contiennent un jeton de déploiement : protégez-les jusqu'à leur suppression ou à la rotation ou révocation de la clé.

Extrayez `milvago-windows-package.zip` dans un dossier protégé. Dans ce dossier, exécutez le script en administrateur :

```powershell
powershell.exe -NoProfile -File .\milvago-windows-install.ps1 -MsiPath .\milvago-windows-installer.msi -ProvisionPath .\milvago-provision.json
```

Les trois chemins de la commande correspondent aux fichiers du ZIP. Conservez-les ensemble après extraction. Les deux paramètres du script sont obligatoires ; sans eux, PowerShell demande `MsiPath` et `ProvisionPath`. Le `README.md` inclus reprend les étapes d’installation.

Le script contrôle l'empreinte du MSI, vérifie la signature Authenticode de l'éditeur lorsqu'un certificat de signature est configuré, dépose le MSI et le JSON dans un répertoire réservé à SYSTEM et aux administrateurs, lance Windows Installer puis supprime ces fichiers temporaires. Ouvrir le MSI seul ne permet pas d'inscrire un nouveau poste, car il ne contient aucune clé d'organisation. Les paquets locaux fabriqués avant l'arrivée du certificat ne portent pas de signature Authenticode : réservez-les à un environnement de test contrôlé.

Linux télécharge encore un RPM propre à l'organisation. L'approbation manuelle ou selon le réseau s'applique après installation. L'extension navigateur doit également être distribuée.

## Après l'installation

Un poste inscrit demande son approbation selon le mode choisi, puis reçoit la politique Shadow AI et ses révisions suivantes. Les mises à jour de l'agent passent par des installateurs signés ; l'écran d'un poste expose son état de mise à jour, et la section « Exploitation » de [Shadow AI](shadow-ai.md) règle parc pilote et versions suspendues quand elle est ouverte au diagnostic.

:::enterprise

En Enterprise multi-organisations, chaque organisation porte **sa propre** clé de déploiement. L'administrateur d'une organisation mère la fait tourner ou la révoque depuis la page de la fille, sans basculer dans son contexte — c'est le premier bloc de cette page.

Les images Docker Enterprise embarquent le MSI immuable, son script de déploiement lié à la version et un manifeste de mise à jour signé. Le serveur sert les mêmes octets MSI à toutes les organisations.

:::

## Préparer un Mac à l’authentification TLS mutuelle

L’authentification TLS mutuelle dès la première installation est en cours de validation sur macOS. Conservez le paquet actuel en production. Pour un paquet de test qui exige cette authentification, vérifiez que le Mac peut joindre les deux adresses HTTPS, celle de l’enrôlement et celle du service de l’agent.

Chaque Mac a besoin d’un secret aléatoire de 32 octets qui lui est propre dans le trousseau Système, sous le service `ai.milvago.device-key.v1` et le compte `community` ou `commercial` pour Enterprise. Réservez l’accès à l’installeur et au service autorisés. N’inscrivez jamais la clé de déploiement de l’organisation dans cette entrée.

Sur un nouveau Mac, un paquet de test avec configuration automatique crée le secret local uniquement si l’entrée est absente. Lors d’une réparation ou d’une reprise, l’agent doit pouvoir lire le secret d’origine. Si le trousseau est verrouillé ou si l’accès est refusé, vérifiez les autorisations de l’agent signé avant de réessayer. Ne supprimez pas et ne remplacez pas cette entrée. En cas de perte du secret, suivez la procédure de remplacement du certificat du poste ci-dessous.

Si le Mac attend une approbation, conservez les données d’installation locales. Approuvez le Mac dans **Postes**, puis relancez le même paquet sur ce Mac.

## Remplacer un certificat de poste

Cette action est disponible pour les postes approuvés qui utilisent déjà un certificat. Elle exige les droits `devices.approve` et `devices.revoke` et une MFA vérifiée depuis moins de cinq minutes. Elle désactive immédiatement l’ancien certificat et conserve l’historique du poste ainsi que la clé de déploiement de l’organisation.

Si la clé du poste est perdue ou le certificat expiré, rétablissez d’abord l’accès au stockage protégé du système. L’agent doit encore disposer de son état chiffré. Si cet état a disparu, révoquez le poste et réinscrivez-le.

1. Sur le poste, exécutez l’agent avec `request-recovery <dossier-état>`. Gardez la clé privée sur le poste. Transmettez uniquement la demande JSON publique par un canal authentifié.
2. Dans les détails du poste, sélectionnez **Remplacer le certificat**. Vérifiez directement l’origine et le contenu de la demande avec la personne qui gère le poste. Collez la demande, indiquez un motif, confirmez et envoyez. Si une MFA est demandée, renvoyez la demande après vérification.
3. Sélectionnez **Télécharger le certificat**. Dans les dix minutes qui suivent l’approbation, transmettez le JSON téléchargé à l’agent du même poste sur son entrée standard avec `finish-recovery <dossier-état>`. Prévoyez le temps nécessaire à l’activation du certificat avant la fin de ce délai.

| Que s’est-il passé ? | Marche à suivre |
| --- | --- |
| Demande ou fichier téléchargé perdu | Relancez `request-recovery` sur le même poste pour retrouver la même demande tant que sa clé protégée reste accessible. Si vous avez perdu la réponse, demandez le fichier authentique à l’administrateur. Le renouvellement automatique est suspendu en attendant la réponse. |
| Coupure pendant l’activation | Conservez l’état local et rétablissez la connexion mTLS. L’agent reprend l’activation en attente. Dans le [journal d’audit](audit.md), recherchez `device.certificate.recover` puis `device.certificate.activate` pour le même poste. Vérifiez que le poste synchronise à nouveau sa politique. |
| Approbation expirée avant l’activation | Revérifiez la demande avec la personne qui gère le poste. Faites approuver à nouveau la même demande et importez uniquement la dernière réponse. |
| Erreur `409 device_state_conflict` à l’approbation | Avant toute nouvelle tentative, vérifiez l’organisation, le statut d’approbation du poste et le certificat actuel. Une activation a pu aboutir entre-temps. Ne modifiez pas le JSON et ne changez pas la clé de déploiement de l’organisation pour résoudre ce conflit. |

Pour abandonner la demande locale, exécutez `discard-recovery-request <dossier-état>`. Cette commande conserve les décisions du serveur et toute activation déjà préparée. En cas de perte de la clé de récupération, rétablissez le stockage protégé, supprimez la demande inutilisable et recommencez. N’approuvez jamais une demande abandonnée.

## Réparer un poste qui utilise le TLS mutuel

Pour confirmer une réparation, l’agent présente le certificat du poste et la clé de déploiement actuelle de son organisation. Un poste toujours inscrit conserve son identité. Un poste révoqué reste bloqué. Si le poste a été supprimé, la réparation ne le réinscrit pas automatiquement. Vérifiez la suppression avec l’administrateur avant de procéder à une nouvelle inscription.

La rotation de la clé de déploiement invalide les anciens fichiers d’installation et conserve les certificats des postes. Si la réparation reste en attente, vérifiez que le fichier de provisionnement est à jour, que le certificat est valide et que l’agent peut joindre le serveur en TLS mutuel.
