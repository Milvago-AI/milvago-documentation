---
sidebar_position: 8
title: Dépannage
description: Partir du symptôme observé et trouver quoi vérifier.
---

# Dépannage

Partez de ce que vous observez. Avant de demander de l'aide, notez l'heure, l'organisation, le nom du poste et le message exact. N'envoyez jamais de clés, de fichiers de provisionnement ni de contenu de conversation.

## Connexion et accès

### La connexion est refusée après Google ou Microsoft

`membership_required` signifie que le compte n'a pas été invité. Invitez-le dans [Membres](../administration/membres.md), puis réessayez.

### Aucun e-mail d'invitation ou de réinitialisation n'arrive

Vérifiez la configuration du serveur SMTP et le dossier des indésirables. Les comptes SSO et LDAP ne reçoivent pas d'invitation : ils se connectent directement.

### Un menu ou un bouton manque

La console masque ce que votre rôle n'autorise pas. Ouvrez **Mon profil → Droits effectifs**, puis comparez avec [Rôles](../administration/roles.md). Community sans licence masque aussi Rôles, LDAP et SSO.

### La console redemande un code

Les actions sensibles nécessitent un second facteur récent, même dans un navigateur de confiance. Saisissez le code : la console reprend alors l'action.

### Le domaine de messagerie reste « En attente de l’enregistrement DNS »

Comparez l'enregistrement TXT publié avec celui affiché, nom et valeur compris, puis attendez la propagation DNS. Voir [SSO](sso.md).

## Postes

### Le poste n'apparaît pas

1. Vérifiez que le service de l'agent fonctionne et que le poste peut joindre l'URL publique.
2. Vérifiez que cette URL a été confirmée dans **Administration → Paramètres** avant le téléchargement.
3. Si la clé de déploiement a changé depuis le téléchargement, téléchargez de nouveau le paquet.
4. Vérifiez la limite de postes de la licence.

### Le poste reste en attente

Approuvez-le dans **Parc → Postes**, ou revoyez le mode d'approbation dans [Shadow AI](../administration/shadow-ai.md#approbation-des-postes). En attendant, il ne transmet rien et l'accès à l'IA y reste fermé.

### Le poste n'est plus vu

Vérifiez qu'il est allumé et connecté, puis son état. Un poste révoqué ne peut pas être approuvé de nouveau : supprimez-le, puis réinstallez le paquet de l'organisation. Pour une connexion hybride, voir [cette page](connexion-hybride.md).

### L'extension navigateur n'est pas signalée

Ouvrez le navigateur avec le profil géré et vérifiez que l'extension est présente et activée. Sous Windows, Chrome exige un poste joint à Active Directory ou à Microsoft Entra ID.

## Données

### Aucune conversation n'apparaît

1. Élargissez la période et réinitialisez les filtres.
2. Vérifiez que la collecte est activée dans la politique effective.
3. Vérifiez que le poste est approuvé et l'extension active.
4. Envoyez un nouveau message dans un service couvert, puis attendez la prochaine synchronisation.

### Le texte des messages est masqué

La bulle en donne la raison : lecture non autorisée, texte non conservé ou identité non révélée. Un texte non conservé ne peut pas être récupéré. Voir [Conversations](../monitoring/conversations.md#ce-que-montre-une-bulle).

### Une application est installée mais aucune session n'apparaît

L'installation ne prouve pas la collecte. Lisez l'état du collecteur sur la [fiche du poste](../fleet/postes.md#native-collectors).

### Le chargement est trop long ou le résultat trop volumineux

Raccourcissez la période, ajoutez un filtre, puis recommencez. Pour les périodes de plus de 31 jours, utilisez les [demandes historiques](../administration/audit.md) lorsqu'elles sont activées.

### Des lignes manquent dans les Rapports

Les petits groupes sont retirés pour protéger les personnes. Voir [Rapports](../monitoring/reports.md).

## Politiques et protection

### Une règle DLP n'a aucun effet

1. Vérifiez que le brouillon a été publié : un brouillon enregistré ne change rien sur les postes.
2. Vérifiez que la règle est à l'état **Actif** et que **Inspecter les données** est coché.
3. Vérifiez à qui la règle s'applique et les sites web, navigateurs ou applications sélectionnés.
4. Consultez le **Déploiement** pour le poste.

Voir [Data Loss Prevention](../administration/data-loss-prevention.md).

### Un changement de politique n'atteint pas un poste

Vérifiez la date de dernier contact, puis si un réglage de groupe ou de poste remplace la section. Voir [Héritage de la configuration](../introduction/heritage-configuration.md).

### Un collage est refusé

Le texte dépasse la limite d'inspection ou le presse-papiers ne contient pas de texte brut. Collez en plusieurs fois. Voir [Dans le navigateur](../administration/controle-navigateur.md#texte-collé).

### L'envoi est refusé alors qu'aucune règle ne correspond

La protection refuse tout texte qu'elle ne peut pas contrôler. Vérifiez que l'agent fonctionne, puis rechargez la page, en particulier après une mise à jour de l'extension.

## Serveur

### La console affiche « Licence requise »

Saisissez une licence valide pour cette instance. Voir [Paramètres](../administration/parametres.md#licence).

### `/readyz` renvoie `503`

Le stockage n'est pas prêt. Vérifiez PostgreSQL et les journaux de migration. Ne supprimez pas les volumes. Voir [Installation Docker](../installation/docker.md#identifier-le-composant-en-échec).

### Aucun agent ne peut être téléchargé

L'URL publique doit être confirmée et la clé de déploiement active. Si la console indique qu'aucune version vérifiée n'est disponible, l'administrateur du serveur doit l'ajouter.
