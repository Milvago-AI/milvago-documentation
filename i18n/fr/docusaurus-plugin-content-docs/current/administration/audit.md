---
sidebar_position: 6
title: Journal d'audit
---

# Journal d'audit

## Accéder à l’écran

Dans la barre latérale, cliquez sur **Administration**, puis sur **Journal d’audit**. Vous devez disposer de `audit.read`.

1. Cliquez sur **Actualiser**.
2. Vérifiez que le tableau se recharge ; s’il n’existe aucune entrée visible dans votre périmètre, l’écran affiche « Aucune action journalisée ».

Le journal d'audit répond à la question « **qui a fait quoi** » sur la plateforme. Il trace les actions d'administration : changement de rôle, retrait d'accès, modification de politique, suppression d'un poste, rotation d'une clé, modification de la confidentialité — cette dernière avec le motif écrit qui l'a autorisée, affiché dans la colonne **Raison**.

L'accès exige la permission `audit.read` — dans les rôles intégrés, seul le Propriétaire la porte ; sans elle, l'écran affiche « Accès réservé au propriétaire ».

## Le tableau

Sélectionnez l’organisation concernée et actualisez le journal. Il affiche les 200 dernières actions au maximum, de la plus récente à la plus ancienne. Comparez les colonnes **Date**, **Auteur**, **Action** et **Cible**. La colonne **Raison** indique la justification écrite lorsqu’elle existe, par exemple pour un remplacement de certificat. Une action plus ancienne peut sortir de cette liste tout en restant conservée.

| Action | Ce que confirme l’entrée |
| --- | --- |
| `deployment_key.rotate` | Création ou remplacement de la clé de déploiement |
| `deployment_key.revoke` | Révocation de la clé de déploiement |
| `device.revoked` | Révocation du poste |
| `device.certificate.stage` | Certificat préparé pour l’enrôlement ou le renouvellement. Vérifiez son activation sur le même poste. |
| `device.certificate.recover` | Certificat de remplacement émis. Vérifiez la reconnexion du poste. |
| `device.certificate.activate` | Certificat du poste activé sur le serveur. Vérifiez la prochaine synchronisation de la politique. |
| `privacy.content_key.rotated` | Activation de la nouvelle clé de chiffrement des contenus |
| `vault.discovery.rewrapped` | Migration d’un lot de données privées de découverte |
| `vault.migration.complete` | Migration du coffre terminée pour la version de clé indiquée dans **Cible** |

![Milvago - Le tableau](/img/docs/fr/administration-audit-01.png)

## Conservation du journal

Les entrées d’audit ne sont pas modifiables. PostgreSQL refuse aussi leur suppression avant la durée de conservation configurée, même si l’appelant fournit une fausse date de purge. Supprimer une organisation efface ses propres entrées d’audit avec ses autres données.

La **conservation** se règle dans **Administration > Paramètres > Organisation**, de 730 à 1095 jours. La valeur par défaut reste 730 jours. Toute réduction exige un second facteur récent et est auditée ; la base impose toujours le minimum de 730 jours. Allonger la durée ne récupère pas les entrées déjà purgées. Consultez `audit_retention_days` dans la réponse de `GET /api/settings`.

## Demandes historiques

Lorsque votre administrateur a activé les demandes historiques, **Demandes historiques** apparaît au-dessus du tableau d’audit et sous Conversations. Les données disponibles suivent vos droits actuels : `audit.read` pour les entrées d’audit, ou `events.read` avec accès individuel pour les métadonnées des événements Shadow AI.

Si l’historique de santé du détecteur est aussi activé, **Demandes historiques** apparaît sous **Inventaire IA** pour les profils disposant de `policy.manage` et de l’accès individuel. Il présente les rapports conservés et les compteurs des fournisseurs sélectionnés. Le contenu des messages, les identités personnelles et les domaines candidats sont exclus de ces résultats.

Si l’historique DLP est activé, choisissez **Décisions DLP** dans **Demandes historiques**, sous **Conversations**. Il faut disposer de `events.read` et de l’accès individuel. Filtrez par poste, événement, canal, action, transmission, règle, mode, conséquence ou résultat. Les filtres de règle doivent correspondre à la même décision. Dépliez le compteur de décisions pour lire la révision de règle enregistrée et son résultat. Le texte inspecté et les identités personnelles sont exclus. Si une page est trop volumineuse, utilisez des filtres plus précis.

Quand l’historique DLP est activé, le journal interactif (`GET /api/dlp/decisions`) couvre au plus les 31 derniers jours, dans la limite de la rétention. Utilisez une demande historique pour les décisions plus anciennes. Si une réponse API contient `next_cursor`, poursuivez avec `before` même si la page ne contient aucun résultat.

Si l’historique de découverte est activé, choisissez **Événements de découverte** dans **Demandes historiques**, sous **Inventaire IA**. Il faut les droits `discovery.read` et `devices.read`, ainsi que l’accès individuel. Vous pouvez filtrer par application, périmètre, entité, poste ou type d’événement. La page affiche les métadonnées et les identifiants conservés. Les preuves brutes et les noms de poste déchiffrés sont exclus.

Si l’historique d’inventaire est activé, choisissez **Inventaire IA** dans le même panneau. Il faut les droits `policy.manage`, `discovery.read` et `devices.read`, ainsi que l’accès individuel. Choisissez une période en UTC, commençant à la date de disponibilité affichée ou après. Les résultats distinguent les services Web des applications natives et indiquent les postes distincts, les instances natives, les états observés et les premières et dernières observations. Un filtre par fournisseur sélectionne uniquement les services Web. Dans Enterprise, les observations d’outils supplémentaires nécessitent `events.read`. L’historique ne peut pas reconstituer des observations jamais collectées ou effacées.

Si l’historique des conversations est activé, choisissez **Conversations** sous la vue des conversations. Il faut disposer de `events.read` et de l’accès individuel. Filtrez par identifiant de fournisseur, UUID de poste, nom ou alias de poste, type de message, outil, modèle, action ou présence de pièce jointe. Enterprise permet aussi de filtrer la sensibilité d’usage. Saisissez une valeur par ligne : les valeurs d’un champ sont des alternatives et les différents champs se combinent. Cochez **Expression régulière** près d’un champ pour utiliser des expressions étendues insensibles à la casse, avec au plus 20 motifs de 200 octets par champ. Utilisez `unknown` pour les modèles sans nom. Les expressions de poste portent sur les UUID. Le filtre de pièce jointe s’applique à chaque enregistrement, sans conserver tous les messages d’une conversation. Le filtre par UUID de personne reste disponible avec l’accès aux identités. La recherche littérale de métadonnées couvre le fournisseur, l’outil, le modèle, les noms de poste accessibles et les alias publics. Pour rechercher dans toutes les métadonnées accessibles, cochez **Expression régulière** près de **Recherche de métadonnées**. Saisissez un motif insensible à la casse de 100 octets maximum. Il couvre aussi les identifiants d’événement et de poste, l’attribution publique, les étiquettes, la présence de pièce jointe et la règle, le mode, la conséquence et le résultat DLP. Chaque champ est recherché séparément : les ancrages portent sur chaque valeur. Les autres filtres sélectionnés restent appliqués. Les textes des messages et les noms d’identité protégés sont exclus. Une sélection préparée devient indisponible si une association d’identité ou une décision DLP nécessaire à sa sélection expire. Préparez une nouvelle demande pour l’actualiser. L’ouverture des détails protégés vérifie à nouveau les critères d’origine sur les métadonnées courantes et le nom de poste actuellement accessible.

**Attribution** recherche les identifiants pseudonymes utilisés dans la vue interactive. Saisissez un identifiant pseudonyme de personne, un identifiant de compte système `os:` ou `unknown`, avec un choix par ligne ; activez explicitement les expressions régulières. Cette recherche de métadonnées n’active pas l’ouverture des noms. Les filtres de personnes révélées et les identités protégées conservent leurs exigences d’autorisation et de vérification. Les liens d’identité expirés sont considérés comme `unknown`. La sélection préparée reste figée : préparez une nouvelle demande pour l’actualiser. Si une association identifiée utilisée par la sélection expire, le résultat devient indisponible. Un historique sélectionné alors qu’il était déjà anonyme reste lisible dans la rétention métier. Les détails protégés vérifient à nouveau l’attribution courante à l’ouverture.

Les **critères DLP** filtrent aussi les conversations historiques par identifiant de règle, mode, conséquence et résultat. Chaque champ accepte une seule valeur littérale ou expression de 100 octets au maximum. Tous les critères DLP doivent correspondre à une même décision conservée. Les résultats préparés conservent leur sélection ; préparez une nouvelle demande pour actualiser des résultats DLP modifiés. Le texte protégé, les identités et le détail DLP sont vérifiés à nouveau à l’ouverture. Une preuve correspondante expirée rend le résultat indisponible, sans le prolonger grâce à une autre politique sans rapport.

**Nom ou alias du poste** recherche les noms accessibles à votre profil courant. Une valeur littérale correspond au nom complet, sans distinction de casse. Les noms sont résolus à l’acceptation de la demande : celle-ci conserve cette sélection de postes, même si un poste est renommé ensuite. Préparez une nouvelle demande pour la mettre à jour. Aucun nom correspondant donne des résultats vides. La recherche par nom accepte jusqu’à 10 000 fiches de postes conservées dans l’organisation ; utilisez les UUID de postes au-delà de cette limite.

Ouvrez un résultat prêt et cliquez sur son nombre de messages. Les messages sont lus du plus récent au plus ancien, par lots de 128 au maximum ; **Page suivante** poursuit la lecture et **Premiers messages** revient à la première page. Le texte protégé et les identités se chargent séparément avec **Ouvrir le texte** et **Ouvrir l’identité**, si ces accès ont été autorisés avant la préparation et le sont toujours. Les règles de vérification, de rétention et d’affichage temporaire ci-dessous s’appliquent. Le bouton **Décisions DLP** ouvre le détail conservé pour ce message, sans le texte inspecté. Ce détail disparaît après 30 secondes au maximum. Si sa preuve expire, préparez une nouvelle demande ; une décision expirée ne doit pas être interprétée comme une absence de DLP.

1. Cliquez sur **Nouvelle demande historique** et choisissez les données à préparer.
2. Sélectionnez les dates de début et de fin en UTC. Le début est inclus et la fin exclue. Une demande couvre au maximum 1 095 jours ; elle ne récupère pas les données déjà effacées ou sorties de la rétention actuelle.
3. Pour l’audit ou les événements Shadow AI, vous pouvez saisir une recherche littérale. Pour les rapports de santé, vous pouvez saisir des identifiants de fournisseur ou de poste séparés par des virgules. La période de santé utilise la date de réception des rapports par le serveur, en UTC.
4. Cliquez sur **Préparer les résultats**. La demande passe de **En attente** à **En préparation**, puis **Prêt** ou **Échec**. Vous pouvez continuer à utiliser la console pendant ce traitement.
5. Ouvrez une demande prête et cliquez sur **Lire la page**. Chaque page fait l’objet d’un nouveau contrôle d’accès et lit les entrées actuellement accessibles. Les résultats peuvent changer ou disparaître après un changement de rétention, un effacement ou une perte de droits ; il ne s’agit pas d’une archive immuable.

Pour la santé du détecteur, ouvrez **Fournisseurs** dans une ligne de résultat pour lire les compteurs de navigations, de prompts et de réponses. Si une page est trop volumineuse, préparez une demande avec moins de fournisseurs. Allonger la rétention ne rend pas les rapports expirés accessibles.

Les résultats sont disponibles pendant 24 heures après acceptation. Conservez l’identifiant de la demande et utilisez **Ouvrir la demande** pour rouvrir votre propre demande pendant cette période. La liste affiche uniquement les demandes ouvertes pendant cette visite ; changer de compte ou d’organisation l’efface. Un identifiant ne donne pas accès aux résultats d’un autre compte.

**Annuler la demande** interrompt l’accès aux résultats. La capacité réservée redevient disponible après le nettoyage en arrière-plan, qui peut prendre plus de temps que l’annulation. Si le plafond est atteint, attendez le nettoyage ou l’expiration avant de réessayer.

## Consulter le texte conservé des événements

Pour les événements Shadow AI, cochez **Permettre la consultation du texte conservé** avant de préparer la demande. Cette option nécessite `content.read` dans la même organisation et un second facteur récent. Dans un résultat prêt, cliquez sur **Ouvrir le texte** pour une requête ou une réponse. En mode pseudonyme, l’identité associée doit aussi disposer d’une autorisation de révélation active. Le texte doit toujours être conservé : préparer une demande ne prolonge pas sa rétention.

Le texte est chargé uniquement à l’ouverture et affiché pendant 30 secondes au maximum, ou jusqu’à ce que vous quittiez la fenêtre. Rouvrez-le pour vérifier à nouveau votre accès. Chaque lecture réussie est auditée. Si une nouvelle vérification est nécessaire, utilisez **Vérifier dans un nouvel onglet**, revenez à l’onglet initial, cliquez sur **Actualiser la session**, puis réessayez. Votre recherche reste dans l’onglet initial et n’est pas enregistrée pour un rejeu automatique.


## Identités historiques et filtres par personne

Lorsque l’historique des identités est disponible, sélectionnez **Autoriser l’ouverture des identités conservées** pour une recherche d’événements Shadow AI. Il faut le droit `identity.reveal`, un accès individuel et une MFA récente. Une liste facultative d’UUID de personnes limite la recherche à leurs associations conservées. En mode pseudonymisé, révélez chaque personne sélectionnée avec les contrôles habituels avant de préparer ou de lire la recherche.

Les pages de résultats contiennent les métadonnées des événements. Cliquez sur **Ouvrir l’identité** pour charger séparément le nom associé et le compte du système d’exploitation. L’identité s’affiche temporairement, pendant 30 secondes au maximum, et disparaît lorsque la fenêtre perd le focus. Chaque divulgation réussie est auditée. Les associations expirées restent indisponibles même après une augmentation de la durée de conservation ; une recherche existante ne préserve aucun droit de lecture.

L’option d’identité reste indisponible tant que l’administrateur n’a pas installé les contrôles nécessaires à sa rétention. Les identifiants des postes restent présents dans les métadonnées indépendamment de l’accès aux identités personnelles.
