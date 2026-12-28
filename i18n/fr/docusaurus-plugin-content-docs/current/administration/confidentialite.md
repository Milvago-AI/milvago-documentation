---
sidebar_position: 4
title: Confidentialité
---

# Confidentialité

## Accéder à l’écran

Dans la barre latérale, cliquez sur **Administration**, puis sur **Confidentialité**. Il vous faut `privacy.read` pour consulter les réglages et `privacy.manage` pour les modifier. Le renouvellement des alias exige `identity.rotate`.

1. Modifiez les réglages concernés.
2. Saisissez un motif d’au moins 8 caractères.
3. Cliquez sur **Enregistrer** et validez la vérification MFA si elle est demandée.
4. De retour dans la console, vérifiez que les nouvelles valeurs sont affichées ; elles sont appliquées sans ressaisir les champs.

L'écran Confidentialité répond à la question « **jusqu'où la plateforme identifie-t-elle les personnes** ». Il règle la pseudonymisation par défaut, l'agrégation des rapports, la conservation des liens d'identité et les partages vers l'éditeur. L'accès exige `privacy.read` (« Consulter la confidentialité ») ou `identity.rotate` (« Renouveler les alias ») ; les modifications exigent `privacy.manage` (« Gérer la confidentialité »).

Toute modification exige un **motif écrit** d'au moins 8 caractères — « Ce motif est conservé dans le journal d'audit. » — et une **authentification multifacteur récente** : si elle manque, le serveur refuse et la console redirige vers la vérification, puis applique la modification au retour sans la faire ressaisir.

![Milvago - Confidentialité](/img/docs/fr/administration-confidentialite-01.png)

## Les réglages

- **Pseudonymisation par défaut** — affiche par défaut un alias dans les vues individuelles. Une levée d’identité autorisée reste possible.
- **Rapports agrégés uniquement** — active le mode rapports agrégés et désactive l’accès individuel aux usages.
- **Seuil d’agrégation** — de 1 à 100 : les groupes de rapport sous le seuil de personnes distinctes sont masqués.
- **Conservation des liens d’identité (jours)** — de 7 à 1095 jours pour l’association personne-événements ; au-delà, une levée d’identité devient impossible.
- **Justification de conservation prolongée** — justifie la conservation des événements réglée dans Paramètres au-delà de 180 jours. Elle est requise au-delà de cette durée et ne la modifie pas.
- **Attribut OIDC de l’équipe** — le nom exact de l’attribut OIDC d’équipe, pas un nom d’équipe ; il sert à répartir les rapports.

L’association entre la personne et ses événements expire indépendamment de la conservation des événements. Les métadonnées restent accessibles jusqu’à la fin de la durée définie pour l’organisation. Les textes suivent la durée de conservation de la collecte ; allonger une durée ne restaure pas les informations déjà purgées.

:::enterprise

**Imposer aux organisations filles** — une organisation mère peut imposer à sa descendance uniquement la pseudonymisation, le mode agrégé, le seuil et la durée des liens d’identité. Les partages et la rotation des alias restent propres à chaque organisation. Les champs imposés sont verrouillés chez les filles.

:::

![Milvago - Les réglages](/img/docs/fr/administration-confidentialite-02.png)

## Renouveler les alias

Un alias permet de relier les événements d’une même personne sans montrer son nom. La rotation change les alias de **l’organisation actuellement sélectionnée**, par exemple après la diffusion d’un export pseudonymisé. Elle ne se propage pas aux organisations filles et ne supprime pas les événements.

La **rotation des alias** recalcule les pseudonymes de toutes les personnes et révoque les levées d'identité actives. Elle exige `identity.rotate`, un motif écrit, un second facteur récent, et porte son propre avertissement : « Recalculer les alias et révoquer les levées actives. La rotation ne garantit pas l'anonymat ; les données déjà exportées et les corrélations restent possibles. » La confirmation affiche « Alias recalculés : N. Levées actives révoquées. »

## La levée d'identité, ailleurs dans la console

La rotation n'est qu'un côté de l'équilibre : une personne disposant de `identity.reveal` peut afficher une identité pendant 15 minutes depuis le détail d'un événement. Le motif est obligatoire et l'action est auditée. Une fois le lien d'identité expiré, l'identité ne peut plus être révélée. Voir [Révéler une identité](../monitoring/conversations.md#reveal-an-identity).

## Les partages éditeur

Le panneau **Partages éditeur** est visible avec `privacy.read` et modifiable avec `privacy.manage`. Chaque choix est distinct :

- **Importer automatiquement le catalogue éditeur** — importe le catalogue signé si une connexion est configurée. Ce choix n’apparaît que pour l’organisation racine et vaut pour toute l’instance. Il n’envoie pas de télémétrie à lui seul.
- **Partager la santé des détecteurs** — consentement propre à l’organisation, qui partage leur état agrégé par fournisseur et révision, sans texte des conversations.
- **Partager les effectifs du parc** — consentement propre à l’organisation, qui partage deux effectifs distincts : les postes inscrits, et les postes actifs sur les 30 derniers jours, sans noms de postes.

Les aperçus et les états sont réservés au propriétaire de l’instance.

Voir [Connexion au service éditeur](../avance/service-editeur.md) pour la configuration serveur.

## Avant d’activer le coffre des organisations

Sauvegardez la base et testez sa restauration dans un environnement isolé. Arrêtez les anciennes versions des services qui peuvent écrire dans la base. Utilisez votre gestionnaire de secrets pour fournir la même valeur de `MILVAGO_VAULT_KEY` au service de migration et à tous les processus serveur. Générez 32 octets aléatoires, encodez-les en Base64 et conservez une sauvegarde séparée. Ne réutilisez jamais une clé de déploiement ou une clé de contenu existante.

Réservez la clé d’enveloppement au coffre. Utilisez des clés distinctes pour les signatures, les rapports historiques et le journal de reprise. Avant de retirer une ancienne clé de contenu, vérifiez la durée de conservation des données privées de découverte et testez la plus ancienne sauvegarde encore utile. Le compteur de rotation ne suffit pas à confirmer que toutes les données conservées restent lisibles sans cette clé.

Après activation, le serveur refuse de démarrer si la clé d’enveloppement manque ou est incorrecte. Dans ce cas, restaurez le secret d’origine et vérifiez les droits d’accès avant de redémarrer les services. Conservez les anciennes clés pour la migration et la restauration des sauvegardes antérieures.

## Renouveler la clé de chiffrement des contenus

Le panneau **Clé de chiffrement des contenus** apparaît si le serveur utilise le coffre par organisation et si vous disposez de `settings.manage`. Vérifiez l’organisation sélectionnée et la version de la clé. Le renouvellement conserve la clé de déploiement, les alias et les postes inscrits.

1. Vérifiez que vous pouvez restaurer la base de données et la clé d’enveloppement sauvegardée séparément.
2. Saisissez un motif d’au moins huit caractères. Cliquez sur **Renouveler la clé de contenu**. Le serveur exige une vérification MFA datant de moins de cinq minutes et enregistre le motif dans le journal d’audit.
3. Actualisez le panneau. Le serveur utilise immédiatement la nouvelle clé pour les écritures et rechiffre les valeurs existantes par lots. Le compteur indique le nombre de valeurs modifiées pendant cette rotation. Attendez la fin du traitement avant tout nouveau renouvellement.

Dans Community et Enterprise, si des données privées de découverte utilisent encore une ancienne clé, relancez le service de migration du serveur avec la même clé d’enveloppement et les clés de contenu d’origine. Le service reprend après le dernier lot validé. Conservez les permissions du compte de l’application sur la base de données. Après le prochain cycle de maintenance, actualisez le panneau et vérifiez que le traitement est terminé. Si vous avez réduit la durée de conservation, vérifiez que la purge planifiée a traité les anciennes observations avant de retirer une clé.

Après dix minutes sans progression, consultez les journaux de maintenance et de base de données. Conservez les anciennes clés. La restauration exige la base, sa clé d’enveloppement et les éventuelles clés de contenu historiques. Une nouvelle clé d’enveloppement ne permet pas de récupérer les contenus en cas de perte.
