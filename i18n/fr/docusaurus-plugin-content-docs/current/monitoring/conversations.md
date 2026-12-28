---
sidebar_position: 2
title: Conversations
---

# Conversations

Le journal des conversations regroupe les échanges Shadow AI observés sur les postes de l'organisation : qui a parlé à quel service, depuis quel poste, avec quel résultat (observé, bloqué, masqué). Il répond à la question « **quoi** » que la vue d'ensemble laisse ouverte après le « combien ».

La ligne d'information sous le titre définit le grain de la lecture : une conversation regroupe les enregistrements d'un même échange sur un même poste ; un enregistrement sans identifiant de conversation reste isolé.


Dans Enterprise, cet écran affiche les conversations web. Les échanges des applications natives se trouvent dans [Codage agentique](./agentic-coding.md).

## Accéder à l’écran

Dans la barre latérale, cliquez sur **Supervision**, puis sur **Conversations**. Cet écran exige `conversations.read` et n’est pas accessible aux lecteurs limités aux agrégats.

1. Utilisez la recherche compacte, la période et **Ajouter un filtre**, décrits ci-dessous.
2. Ouvrez une ligne pour lire le fil et charger les messages précédents si nécessaire. Chargez ou enregistrez un périmètre depuis **Vues**.
3. Ouvrez **Rapports et exports** pour exporter les métadonnées ou consulter le rapport de synthèse.

## La barre de filtres

La barre compacte réunit la recherche dans les métadonnées, la période, **Ajouter un filtre** et **Vues**, au-dessus des résultats.

- Saisissez une recherche dans les métadonnées, puis appuyez sur Entrée ou sur le bouton flèche. Elle ne recherche pas dans le texte conservé des prompts ou des réponses.
- Ouvrez **Période** pour choisir 24 h, 7 j ou 30 j. **Personnalisé** affiche les deux dates et heures ; la fin ne doit pas précéder le début.
- Cliquez sur **Ajouter un filtre**, choisissez un critère, saisissez sa regex, puis **Appliquer**. **Poste** cherche le nom de machine ; **Personne** utilise son identifiant d’attribution pseudonyme.
- Chaque critère actif apparaît sous la barre. Cliquez dessus pour le modifier, ou sur son bouton de retrait pour enlever cette seule valeur. Les valeurs multiples provenant de la cartographie restent distinctes. **Réinitialiser** efface les critères et revient aux dernières 24 heures.
- **DLP et critères techniques** contient l'identifiant de règle DLP, le mode, la conséquence et le résultat. La sensibilité d'usage est disponible dans Enterprise.
- **Vues** permet de charger un périmètre enregistré ou d'**Enregistrer cette vue**. Une vue peut être partagée avec l'organisation ; les propriétaires et administrateurs peuvent gérer les vues partagées.

Changer le périmètre appliqué ramène le tableau à la première page. Échap ferme un éditeur sans appliquer son brouillon ; déplacer le focus à l'extérieur le ferme aussi.

Ouvrez **Rapports et exports** dans l'en-tête pour choisir JSON ou CSV, exporter les métadonnées ou ouvrir le rapport de synthèse. Ces actions reprennent le même périmètre appliqué, y compris les critères venant de la cartographie. Les identités révélées restent soumises au droit correspondant.

## Recherche structurée

La recherche et les filtres visuels décrivent le même périmètre. **Tous les filtres acceptent une expression régulière sans distinction de casse**, recherchée partout dans la valeur. Sans préfixe, la recherche couvre toutes les métadonnées interrogeables : service, modèle, nom du poste, application, alias de personne ou identifiant d’attribution, action, type, source, catégories, références techniques et décisions DLP conservées. Elle ne recherche pas le contenu protégé des messages, les noms de pièces jointes ni les identités personnelles masquées.

```text
LT-COM
device:^LT-COM app:chrome|firefox
action:block|redirect
```

Saisissez `LT-COM` pour chercher partout, ou `device:^LT-COM` pour chercher uniquement les noms de postes. La recherche libre reste sans préfixe quand vous ajoutez un filtre. Mettez les valeurs contenant des espaces entre guillemets. Des champs différents se combinent par ET ; des valeurs répétées par OU. Utilisez `=valeur` après un opérateur pour une valeur littérale. Les liens et vues enregistrées existants conservent leur périmètre exact. Choisissez la période séparément. Un brouillon invalide ne modifie pas les résultats.

Appuyez sur Entrée ou la flèche pour appliquer un brouillon non vide. La croix efface et applique immédiatement, en conservant la période et le périmètre d’environnement. Ajouter, modifier ou retirer un filtre visuel met à jour la même requête. Les valeurs suggérées dans l’éditeur peuvent être remplacées par une regex.

| Opérateur | Regex |
| --- | --- |
| `service:` | Service |
| `model:` | Model |
| `device:` | Regex sur le nom du poste ; aucun UUID nécessaire |
| `device_id:` | Regex sur l’identifiant technique du poste, pour les liens existants et l’usage avancé |
| `person:` | Regex sur l’identifiant pseudonyme de personne ou d’attribution OS |
| `action:` | Regex sur l’action, par exemple `block\|redirect` |
| `kind:` | Regex sur le type, par exemple `prompt\|response` |
| `attachment:` | Regex sur `yes` ou `no` |

Utilisez `^` et `$` pour ancrer une valeur, `|` pour les alternatives et `[.]` pour un point littéral. Groupes, classes de caractères et répétitions comme `{2,3}` sont disponibles. Assertions, références arrière et options intégrées sont indisponibles. Les motifs trop longs ou complexes sont refusés. Une lecture regex dispose de cinq secondes côté serveur. La résolution des noms de postes est limitée à 10 000 postes de l’organisation ; dépasser la limite produit une erreur plutôt que des résultats incomplets.

Les critères techniques `rule:`, `mode:`, `consequence:` et `outcome:` acceptent aussi les regex. Enterprise propose `sensitivity:` et la même barre dans [Codage agentique](./agentic-coding.md).

## Le tableau

Chaque ligne est une conversation, et la ligne entière l'ouvre — avec un vrai bouton dans la première cellule pour la navigation clavier. Colonnes :

| Colonne | Contenu |
| --- | --- |
| **Outil / service** | le fournisseur (bouton d'ouverture) et l'outil précis (navigateur ou application locale) |
| **Modèle** | le modèle utilisé, et son effort de raisonnement le cas échéant ; « Non déterminé » quand rien n'a pu être observé. **GRATUIT** signale une session déconnectée du service IA : « Session déconnectée : le service utilise sa version gratuite et ne nomme pas le modèle. » |
| **Poste** | nom de machine, ou « Nom de machine indisponible » ; un identifiant de poste tronqué à 8 caractères est toujours affiché, le survol révèle l'identifiant complet |
| **Personne** | voir la règle d'attribution ci-dessous |
| **Dernière activité** | avec l'heure de début de l'échange |
| **Messages** | prompts + réponses échangés |
| **Pièces jointes** | badge ambre « Avec fichier » — un document parti avec la conversation |
| **Action** | badge rouge « N bloqués », badge ambre « N redirigés », sinon statut observé |
| **Sensibilité** | Enterprise uniquement (voir plus bas) |

Pour un échange dans le navigateur, le modèle et l’effort de raisonnement peuvent apparaître après le premier message. Si le poste était hors ligne, actualisez la liste après sa reconnexion. Si une valeur manque encore, il est possible que le navigateur ne l’ait pas fournie. Vérifiez à nouveau la conversation avant de l’exporter.

![Milvago - Le tableau](/img/docs/fr/monitoring-conversations-03.png)

### La règle d'attribution des personnes

La colonne Personne applique la même règle dans la liste, dans le fil et dans le détail, et la formule est honnête sur ce qu'elle sait :

1. Une **association OIDC vérifiée** nomme la personne, avec la mention « Personne vérifiée ».
2. À défaut, le **compte OS** derrière le navigateur ou l'outil est affiché *à titre informatif* — et dit comme tel. Pour un outil natif, c'est le profil collecté par l'application.
3. À défaut, si le serveur sait qu'une personne existe sans dire qui (pseudonymat), la cellule lit « Pseudonymisé » ; sans aucune piste, « Non attribué ». Le mot « Non attribué » ne désigne pas un compte masqué : il désigne l'absence totale de piste.

Un outil présent sur un poste ne permet jamais d'inférer son utilisateur.

## Le fil d'une conversation

Ouvrir une conversation déplie un dialogue plein écran : résumé de l'échange (personne, outil, modèle, début, dernière activité, nombre de messages) en tête, puis les messages rendus du plus ancien au plus récent, comme l'échange a eu lieu.

![Milvago - Le fil d'une conversation](/img/docs/fr/monitoring-conversations-04.png)

- Le fil se **charge par pages** : « Charger les messages précédents » remonte dans le temps. Chaque page est une requête indépendante — si un droit de révélation d'identité expire, les pages suivantes ne portent plus la donnée révélée, au lieu d'un tampon qui la garderait au-delà de son échéance.
- Le texte des messages est un texte **brut**, sélectionnable et copiable, jamais réécrit ni interprété. Un clic sur la bulle ouvre son détail, sauf si un texte est en cours de sélection (sinon surligner pour relire ouvrirait un dialogue au relâchement) ; la bulle s'ouvre aussi avec Entrée ou Espace lorsqu'elle a le focus ; sa petite icône de détail reste accessible au clavier.

### Ce que montre une bulle

- **PROMPT CACHÉ / RÉPONSE CACHÉE**, avec la cause nommée : « lecture non autorisée » (droit manquant), « texte non conservé » (la collecte du texte est désactivée ou le contenu purgé), « identité non levée ».
- Les **fichiers joints** sont listés avec une icône par type — lue dans l'extension du nom, la seule information disponible : aucun octet de fichier n'est jamais lu.
- Un envoi **accompagné d'un fichier** produit deux enregistrements (le fichier part chez le fournisseur dès l'attachement) ; à l'affichage, la pièce jointe rejoint la bulle de son message — un pliage d'affichage seulement, chaque enregistrement gardant son horodatage et son détail.
- Une bulle **bloquée** porte le motif du refus, nommé et pas brut :
  - « Mot protégé détecté » — le texte contenait une expression protégée réglée sur Bloquer ;
  - « Fichier refusé par la politique » — **Bloquer les envois de fichiers** a arrêté un fichier ; son nom n'apparaît que si les noms de fichiers sont conservés ;
  - « Contrôle local indisponible » — l'extension n'a pas pu vérifier l'envoi (agent local injoignable, texte différent de celui contrôlé, politique pas encore reçue) : elle refuse plutôt que de laisser partir un texte non contrôlé ;
  - « Modèle interdit par la politique » et « Modèle non identifiable » — contrôle par modèle, une capacité Enterprise.

  Un envoi refusé produit un seul enregistrement bloqué : l'extension complète l'enregistrement de l'envoi qu'elle a arrêté au lieu d'en ajouter un second.
- Les **navigations** apparaissent comme des lignes de repère dans le fil, cliquables vers leur détail. La visite d'un service bloqué ou redirigé est enregistrée comme une navigation bloquée ou redirigée, avec le motif « Service bloqué par la politique » ou « Service redirigé par la politique ». Voir [Dans le navigateur](../administration/controle-navigateur.md) pour ce que voit la personne.

![Milvago - Ce que montre une bulle](/img/docs/fr/monitoring-conversations-05.png)

### Le détail d'un enregistrement

Le détail ne concerne qu'un sens — un envoi **ou** une réponse — et son titre le nomme. Il réunit : horodatage, personne, poste, source (navigateur ou application locale), service et modèle, action, motif de refus le cas échéant, plateforme, nombre de caractères, catégories détectées, fichiers joints, révision de politique appliquée, URL, identifiants de conversation et de corrélation.

La prévention des pertes de données (DLP) porte sur les messages envoyés au service d’IA. La conservation des réponses de l’assistant se règle séparément. Les paramètres de confidentialité de politiques antérieures peuvent masquer le texte de la copie conservée.

Le texte conservé, s'il existe, s'affiche avec l'avis **« Cette lecture de contenu a été auditée. »** : toute consultation d'un texte stocké est tracée. Sans droit de lecture explicite, l'écran montre un encadré qui le dit au lieu d'un cadre vide.

<img className="mv-doc-image--compact" src="/img/docs/fr/monitoring-conversations-06.png" alt="Milvago - Le détail d'un enregistrement" />

### Révéler une identité {/* #reveal-an-identity */}

Quand une personne apparaît sous un alias, un lecteur autorisé peut afficher son identité pendant un temps limité.

1. Ouvrez le détail d'un événement qui porte l'alias. Il vous faut `identity.reveal`, un droit accordé par défaut aux seuls propriétaires.
2. Sous **Motif de cette modification**, expliquez pourquoi vous avez besoin de l'identité, en au moins 8 caractères.
3. Sélectionnez **Révéler l’identité pendant 15 minutes** et validez votre second facteur si on vous le demande.
4. Vérifiez **Identité visible jusqu’au**. Passé ce délai, l'alias revient.

Le motif et l'accès sont enregistrés dans le journal d'audit. La rotation des alias met fin à toutes les levées actives. Rien ne peut être révélé quand le lien d'identité a expiré ou quand l'organisation n'utilise que des rapports agrégés : voir [Confidentialité](../administration/confidentialite.md).

## Exports et pagination

- Les **exports** contiennent les métadonnées correspondant exactement aux filtres courants ; les textes éventuels exigent un droit de lecture explicite, et chaque consultation est auditée. L'export exige `events.read` et `exports.create`. Avec `identity.reveal`, **Identité dans l’export** propose **Alias pseudonymisés**, par défaut, ou **Inclure les identités actuellement révélées**, qui n'ajoute que les identités révélées à ce moment. La mention figure sous le tableau, pas dans une notice enfouie.
- La **pagination** est numérotée (première et dernière page toujours atteignables, ellipsis sur les sauts) avec un sélecteur de taille de page en haut à droite et le compte total des résultats. À zéro résultat, l'écran propose d'élargir la période ou de retirer un filtre.

![Milvago - Exports et pagination](/img/docs/fr/monitoring-conversations-07.png)

:::enterprise

Le filtre et la colonne de **sensibilité des usages** sont réservés à Enterprise : Community ne les affiche jamais, sur le journal comme sur la carte. En Enterprise, un événement sensible porte un badge ambre, et les contenus masqués portent les libellés des règles de masquage qui les ont détectés. Choisissez les catégories dans [Shadow AI](../administration/shadow-ai.md#usage-sensitivity).

:::

## Décisions DLP

Un badge DLP compte les événements porteurs d’une preuve de règle. Le détail affiche nom, identifiant et révision figés, mode, conséquence et résultat. Préparation, transmission observée, annulation, blocage et détection après transmission sont distincts. Une tentative bloquée peut rester isolée. Les filtres par règle, mode, conséquence et résultat s’appliquent aux vues et exports. Un ancien événement sans preuve reste sans attribution ; les métadonnées ne donnent pas accès au texte. Voir [Data Loss Prevention](../administration/data-loss-prevention.md).

Lorsque les demandes historiques sont activées, l’espace sous cette vue prépare les métadonnées des événements Shadow AI sur des périodes plus longues. Il utilise ses propres dates UTC et une recherche littérale ; il ne reprend pas les filtres des conversations. Consultez les [demandes historiques](../administration/audit.md) pour les limites, l’expiration et les droits d’accès.
