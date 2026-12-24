---
sidebar_position: 3.1
title: Data Loss Prevention
---

# Data Loss Prevention

Ouvrez **Administration → Data Loss Prevention** avec `dlp.read`. Préparer des modifications exige `dlp.manage` ; les mettre en vigueur exige `dlp.publish`. Retrouvez les **Règles**, **Détecteurs**, **Dictionnaires**, le **Laboratoire** et le **Déploiement**. Shadow AI conserve l’inscription des postes, la collecte, les accès aux services et la découverte.

Les nouvelles organisations démarrent avec l’inspection des données et la journalisation des décisions DLP activées. En Enterprise, l’inspection des applications natives est également activée par défaut. Aucune règle de protection n’est activée automatiquement. Les choix enregistrés et les réglages d’inspection antérieurs sont conservés lors d’une mise à jour. Ces options n’activent pas la conservation des prompts. Dans Déploiement, la colonne Poste affiche le nom du poste lorsque vos droits et les réglages de confidentialité le permettent ; les vues par alias et agrégées conservent leurs restrictions.

Utilisez **Désactiver** dans la liste des règles pour arrêter l’évaluation d’une règle en conservant son nom, sa condition, son périmètre et sa conséquence. **Activer** active directement une règle désactivée depuis la liste. Les deux boutons modifient le brouillon : publiez-le pour changer ce que les postes appliquent. Ouvrez la règle pour l’adapter ou choisir Simulation avant de la tester. Pour retirer définitivement une règle, ouvrez-la et choisissez **Supprimer la règle**. L’attribution historique reste disponible après désactivation ou suppression.

## Créer et appliquer une règle

Le tableau des règles présente leur application, mode, conséquence et priorité. Recherchez par nom, mode ou action. **Nouvelle règle** ou un clic sur son nom ouvre le formulaire à droite. Enregistrer ajoute cet objet au brouillon de la politique ; fermer un formulaire modifié demande confirmation avant d’abandonner les changements.

1. Nommez la règle et commencez en **Simulation**.
2. Dans **Application**, choisissez l’**Organisation** courante, les **Groupes de postes** ou les **Postes**. Ouvrez la liste déroulante et utilisez sa recherche intégrée ; cochez un ou plusieurs groupes ou postes. La sélection est conservée pendant les recherches et changements de page. La règle correspond à l’une des cibles sélectionnées et s’exécute une seule fois. Une sélection vide est invalide. Les noms proposés respectent vos droits. Depuis une politique de groupe ou de poste, cette politique limite déjà son application.
3. Définissez la **Condition** : texte, détecteur ou téléversement. Combinez avec ET, OU, NON ou XOR. XOR signifie qu’exactement une branche est vraie, même avec plus de deux branches.
4. Définissez le **Périmètre** à partir des usages ci-dessous.
5. Choisissez une **Conséquence** compatible avec la condition : journaliser la correspondance, avertir et demander confirmation, bloquer, masquer des correspondances précises ou remplacer un terme détecté.
6. Sélectionnez **Enregistrer les modifications**. La console affiche « Brouillon enregistré. Publiez-le pour l’appliquer. »
7. Testez le brouillon enregistré dans le **Laboratoire**. Sélectionnez **Publier le brouillon** tant que la règle est encore en Simulation, puis vérifiez le **Déploiement**.
8. Passez la règle en **Actif**, enregistrez, puis publiez de nouveau.

Les groupes et postes sélectionnés apparaissent sous la liste sous forme de tags retirables. Retirer le dernier tag laisse une sélection vide invalide ; cela ne sélectionne jamais toute l’organisation.

Les trois icônes en haut à droite sélectionnent le visuel, le langage ou le côte à côte, affiché par défaut. Un langage invalide reste visible et empêche l’enregistrement.
## Enregistrer un brouillon, puis le publier

Enregistrer ne change jamais ce que les postes appliquent. La politique en vigueur reste inchangée tant que personne ne publie le brouillon.

1. Modifiez les règles, les détecteurs, les dictionnaires ou les options au-dessus de la liste, puis enregistrez avec `dlp.manage`. Le serveur contrôle la politique et conserve un brouillon pour cette organisation, ce groupe ou ce poste.
2. Relisez le brouillon. Toute personne disposant de `dlp.read` sur ce périmètre le voit.
3. Avec `dlp.publish`, sélectionnez **Publier le brouillon**. Le bouton est indisponible tant que vous avez des modifications non enregistrées. La publication crée une nouvelle révision de la politique, que les postes reçoivent à leur prochaine synchronisation.

Vous pouvez donc confier la préparation des règles à une personne et leur mise en vigueur à une autre. Le journal d'audit enregistre chaque étape sous `dlp.draft` et `dlp.publish`.

Si quelqu'un publie une autre version pendant que votre brouillon attend, **Revoir les changements sur la politique active** apparaît. Ouvrez-le, comparez la politique active au brouillon, puis sélectionnez **Enregistrer** pour fonder votre brouillon sur la révision courante avant de publier. La publication du résultat remplace la politique active par votre brouillon : recopiez-y tout changement que vous voulez conserver. Si le serveur répond « Une version plus récente a été enregistrée. Actualisez la page, puis refaites votre modification. », une autre personne a enregistré avant vous : rechargez la page.

![Milvago - Un brouillon DLP enregistré en attente de publication](/img/docs/fr/administration-data-loss-prevention-01.png)

## Choisir les usages concernés

L’**Application** répond à « à qui s’applique la règle ? ». Le **Périmètre** répond à « où utilise-t-on l’IA ? » :

- **Sur le Web** : sélectionnez les sites d’IA, puis les navigateurs. ChatGPT et Chrome signifie ChatGPT dans Chrome. Plusieurs services et navigateurs couvrent toutes les combinaisons sélectionnées.
- **Dans une application locale** (Enterprise) : sélectionnez les applications installées, par exemple Claude Desktop, Claude Code ou Codex. Les navigateurs Web se sélectionnent séparément.

Pour [Antigravity sous Windows](antigravity.md), **Antigravity App**, **Antigravity CLI** et **Antigravity IDE** sont des choix distincts. Sélectionnez chaque client auquel la règle doit s’appliquer. Vérifiez son état d’inspection et de contrôle de transmission dans **Déploiement** avant de vous fier à la protection ; sa présence dans l’inventaire ne suffit pas.

Choisissez tous les éléments pris en charge ou une sélection précise. Une sélection vide est invalide et ne signifie jamais « tous ». Les choix dépendent de votre édition. Un périmètre avancé existant est conservé ; modifiez-le en langage ou remplacez-le explicitement par un périmètre simple. Un contexte requis manquant reste inconnu.

Exemple : remplacer Tomate par Carotte sur ChatGPT dans Chrome :

```text
WHEN prompt CONTAINS "Tomate" IGNORECASE
SCOPE channel = "browser" AND provider = "chatgpt" AND tool = "chrome"
THEN REPLACE "Tomate" WITH "Carotte" IGNORECASE
```

Le langage utilise les identifiants de services comme `chatgpt`, plutôt que les domaines des sites. Le visuel fournit ces identifiants à partir des choix nommés.

L’héritage ordinaire organisation → groupe → poste adopte une politique complète. Une politique locale remplace cet héritage facultatif. Les contributions obligatoires Enterprise décrites ci-dessous restent applicables.

## Détecteurs et dictionnaires

Les détecteurs reprennent la liste avec recherche et le formulaire latéral. Community commence **sans aucun détecteur prédéfini** : créez vos détecteurs de texte littéral, d’expression régulière ou fondés sur un dictionnaire. Expressions et tailles des dictionnaires sont bornées.

Enterprise fournit les détecteurs prédéfinis : adresse e-mail, téléphone, IBAN, carte de paiement, numéro de sécurité sociale français (NIR), numéro de sécurité sociale des États-Unis (SSN), numéro d’assurance sociale canadien (NAS/SIN), numéro d’assurance sociale suisse (AVS/AHV), IPv4, code source et terminologie médicale. Leur présence n’active ni règle ni inspection. Les noms précisent le pays. NAS et AVS vérifient une clé de contrôle ; une correspondance ne prouve pas l’attribution réelle du numéro. Les autres motifs et les heuristiques de code source ou de terminologie médicale peuvent manquer du contenu ou produire de faux positifs : testez vos exemples.

Enterprise crée un modèle de règle désactivé pour chaque catégorie de détecteur prédéfini. Les détecteurs précis utilisent le masquage, notamment l’IBAN et les identifiants sociaux de chaque pays ; les heuristiques de code source et de termes médicaux utilisent le blocage, car elles ne permettent pas un masquage précis. Ces modèles concernent initialement les navigateurs web pris en charge dans le périmètre de la politique et ne se propagent pas aux organisations filles. Vérifiez le périmètre, puis cliquez sur **Activer**. Les détecteurs personnalisés ne créent pas automatiquement de règle. Les politiques existantes reçoivent ces modèles une seule fois, dans les limites du moteur et de la place réservée aux contributions obligatoires. Les modifications enregistrées persistent après redémarrage ; les choix de refus d’inspection et de conservation sont préservés. Les règles par défaut ne peuvent pas être supprimées : modifiez-les ou désactivez-les.

Cochez les règles personnalisées, puis choisissez **Supprimer la sélection** et confirmez les noms affichés. La case d’en-tête sélectionne les règles personnalisées de la page filtrée courante ; la sélection reste conservée lors des recherches et des changements de page. Vous pouvez vider la sélection pour recommencer. Un cadenas identifie les règles par défaut, qui ne peuvent pas être sélectionnées pour suppression. Toute la sélection est supprimée en un seul enregistrement ; si celui-ci échoue, aucune règle n’est supprimée. Les décisions DLP historiques sont conservées.

Créez un **Dictionnaire**, avec un terme ou une expression par ligne. Seuls les termes de cette liste sont détectés ; il n’y a plus de champ Exceptions. Les anciens termes exclus restent hors de la liste active. Créez ensuite un détecteur, choisissez **Correspondance dictionnaire**, sélectionnez le dictionnaire puis le texte exact, les variantes Unicode ou la correspondance approximative. Plusieurs détecteurs peuvent réutiliser un dictionnaire. Les correspondances exactes et Unicode permettent le masquage ; l’approximatif sert à détecter, sans masquage précis. Modifiez les références avant de supprimer un objet utilisé. Détecteurs et dictionnaires agissent uniquement lorsqu’une règle les utilise.

### Exiger plusieurs expressions différentes

Dans un détecteur, choisissez **Contexte du dictionnaire**, sélectionnez le dictionnaire et réglez **Minimum d’expressions différentes** (de 1 à 200). Le détecteur compte les expressions de la liste présentes littéralement dans un même texte, sans tenir compte de la casse. Les répétitions et les textes séparés ne s’additionnent pas. Avec `alpha` et `beta` et un minimum de 2, `alpha alpha` ne correspond pas ; `ALPHA beta` correspond. C’est un indice de vocabulaire, pas un diagnostic ni une analyse sémantique.

Dans Enterprise, **Terminologie médicale** est un dictionnaire modifiable dans **Dictionnaires**. Le détecteur **Contexte du vocabulaire médical** l’utilise avec un minimum initial de 2 expressions différentes. Modifiez les termes dans le dictionnaire et le seuil dans le détecteur, puis testez la règle dans le laboratoire. Une correspondance contextuelle permet de journaliser, avertir ou bloquer, mais pas de masquer précisément. Community permet de créer ce type de détecteur avec ses propres dictionnaires, sans liste médicale prédéfinie.

Les règles médicales existantes conservent leur identité, leur mode et leur périmètre. Les anciennes règles de masquage gardent leur ancien détecteur, nommé **Terminologie médicale (ancien détecteur)**. Modifier le nouveau dictionnaire ne change ni ces règles ni les décisions passées. Révisez ces règles séparément pour les faire utiliser le dictionnaire modifiable.

Avant d’activer une règle utilisant un contexte personnalisé, mettez à jour les agents ciblés et consultez Déploiement. Le vocabulaire médical d’origine et son seuil restent compatibles avec les anciens agents. Si un agent perd ensuite la prise en charge d’un contexte personnalisé, la protection active concernée bloque dans son périmètre existant et demande une mise à jour ; la simulation ou la journalisation non prise en charge n’invente pas de correspondance.

## Choisir une conséquence

- **Journaliser la correspondance** autorise l’envoi et consigne la règle correspondante si la journalisation DLP est activée. Aucun message ni confirmation. Cette action permet de suivre une condition particulière sans traiter chaque envoi ordinaire autorisé comme une alerte.
- **Avertir et demander confirmation** affiche votre message et attend une confirmation avant l’envoi. Annuler n’autorise aucune transmission. Un autre texte ou une autre politique exige un nouveau contrôle. Cette option demande un périmètre limité aux navigateurs web pris en charge, ainsi qu’un agent et une extension à jour.
- **Bloquer** refuse l’envoi. Le message peut en expliquer la raison.
- **Masquer** remplace les correspondances précises d’un détecteur exigé par la condition par le libellé choisi. Cela ne masque pas une fenêtre et ne modifie pas le contenu des fichiers. Les dictionnaires approximatifs et les heuristiques générales de code source ou de terminologie médicale ne permettent pas un masquage précis.
- **Remplacer** propose les termes littéraux exigés par la condition, avec les mêmes critères de casse et de mot entier. Saisissez le texte de remplacement. Une condition portant seulement sur un fichier joint ne désigne aucun texte à remplacer.

Avec ET, une correspondance positive obligatoire peut fournir une cible de transformation. OU et XOR ne proposent que les cibles requises dans chaque alternative ; NON ne désigne pas de texte à transformer. Le langage applique les mêmes vérifications. Les anciennes règles avancées restent visibles pour révision.

Toutes les règles correspondantes s’exécutent. Une confirmation ne contourne jamais un blocage. Une règle de journalisation dont le contexte manque reste non bloquante ; une protection active dont le contexte requis manque bloque.

## Règles parentales obligatoires · Enterprise

Pour une règle appliquée à toute l’organisation, cochez **Appliquer dans les organisations filles** depuis son organisation d’origine. Elle s’applique à toute la descendance actuelle et future, même avec une politique locale d’organisation, de groupe ou de poste. Seule l’organisation d’origine peut modifier, désactiver ou supprimer cette contribution. Une règle ciblant des groupes ou des postes ne peut pas être propagée ainsi.

Les règles obligatoires héritées figurent séparément avec leur organisation d’origine et s’ouvrent en lecture seule. La règle ordinaire reste modifiable dans son organisation d’origine. Un blocage parental l’emporte sur une confirmation ou une transformation. Le masquage reste prioritaire sur les remplacements qui recouvrent le même texte ; les autres remplacements suivent d’abord l’autorité des ancêtres, puis la priorité dans une même organisation. Une règle locale ne peut pas inverser la transformation parentale par sa priorité.

La publication vérifie les politiques combinées, les capacités des cibles et l’autorisation d’inspection native. Un dépassement des limites du moteur refuse toute la modification. Le contrôle est borné à 1 024 organisations et 4 096 périmètres par modification ; au-delà, la modification est refusée sans application partielle. L’inspection native n’est jamais activée silencieusement dans un périmètre qui l’avait refusée : activez-la explicitement ou limitez la règle parentale aux navigateurs. Changer un poste de groupe ne retire pas la contribution. Un contrôle incompatible reste fermé et se distingue d’une protection appliquée.

Le laboratoire Enterprise évalue votre brouillon enregistré avec les règles obligatoires, ou la politique en vigueur s'il n'y a pas de brouillon. Enregistrez vos modifications avant de tester. Un brouillon qui fait passer ce périmètre en héritage, ou qui dépasse 128 règles une fois combiné aux règles obligatoires, ne peut pas être testé avant publication.

## Exécuter toutes les règles

Chaque règle activée évalue le texte d’origine. Une correspondance n’arrête pas les autres règles. La simulation consigne le résultat sans modifier le texte. Le blocage l’emporte ; le masquage l’emporte sur un remplacement qui recouvre le même texte. Le plus petit nombre de priorité départage les autres transformations qui se chevauchent ; l’identifiant stable départage les égalités. Des transformations indépendantes peuvent s’appliquer ensemble. Une seule passe est suivie d’une vérification finale : les remplacements ne déclenchent pas de cascade. Une protection active pertinente dont le contexte requis manque échoue en bloquant.

## Tester et déployer

Le laboratoire s’exécute dans le navigateur sans envoyer l’exemple à Milvago. Renseignez le service et le navigateur, ou l’application locale, ainsi que les identifiants de cible pour tester une règle de groupe/poste. Comparez la décision réelle à l’aperçu des règles simulées comme actives. Changer le texte ou le contexte efface le résultat précédent.

Inspection, remontée des décisions et conservation du texte sont indépendantes. **Inspecter le contenu des applications natives** exige une activation explicite en Enterprise. La migration ne demande pas de texte natif auparavant interdit. Les réglages de collecte et droits de lecture continuent d’encadrer les prompts conservés.

Le déploiement distingue le moteur du contrôle effectif de transmission. Enregistré, en attente, appliqué, mise à jour requise et indisponible désignent des états différents. Un moteur appliqué ne prouve pas qu’un envoi peut être arrêté. Une règle active visant un composant natif incompatible ou non qualifié est refusée ; gardez-la en simulation jusque-là. Les anciens agents conservent les protections migrées compatibles ou ferment le service concerné s’ils ne peuvent pas appliquer une politique active modifiée.

Les observations de transcriptions ou de télémétrie après envoi portent **Détecté après transmission** : elles ne peuvent pas empêcher l’envoi initial. La protection Antigravity nécessite un [déploiement Windows App ou CLI pris en charge](antigravity.md), avec un contrôle de transmission à jour. Découvrir une installation ne prouve ni capture ni protection. L’inspection couvre les surfaces textuelles prises en charge ; les octets des fichiers, images, OCR et extraction documentaire restent hors de cette inspection.

Quand une politique DLP dédiée s’applique, un collage doit tenir dans une inspection locale complète de 32 Kio en UTF-8. Au-delà, il est refusé pour ne pas manquer une condition répartie entre fragments. Une route de téléversement opaque sans autorisation vérifiable propre au transfert est bloquée ; confirmer le choix d’un fichier ne qualifie pas tous ses transports ultérieurs.

Avec la DLP contextuelle, la requête finale doit exposer un groupe de texte complet correspondant exactement à l’envoi autorisé. Les changements d’espaces, les fragments, les blocs collés autorisés séparément, les prompts compressés ou illisibles et les collages convertis en pièce jointe sans contenu et contexte de téléversement vérifiés sont refusés. Un service pris en charge ne signifie pas que tous ses formats de transfert sont qualifiés. En vue agrégée de Déploiement, un compteur de statut ne s’affiche que s’il couvre le nombre minimal configuré de postes distincts.

## Retrouver la règle responsable

[Conversations](../monitoring/conversations.md) et [Codage agentique](../monitoring/agentic-coding.md) affichent les nom, identifiant et révision enregistrés de la règle, son mode, sa conséquence et son résultat. Préparation, transmission observée, annulation, blocage et détection après transmission restent distincts. Un envoi bloqué peut ne pas avoir d’identifiant de conversation. Renommer ou supprimer une règle ne réécrit pas l’historique ; un ancien événement sans preuve reste non attribué.

Les filtres par règle, mode, conséquence et résultat suivent les vues enregistrées et les exports JSON/CSV. Les métadonnées suivent les purges d’événements/d’identité et la rétention, au maximum 30 jours pour les événements des postes et jamais au-delà d’une durée organisationnelle plus courte. Elles ne donnent pas accès au texte des prompts.

## Intégration REST et MCP

Les clés API utilisent les mêmes droits que la console :

| Opération | REST |
| --- | --- |
| Lire la politique d’organisation en vigueur | `GET /api/dlp/settings` |
| Lire une politique de groupe ou de poste en vigueur | `GET /api/groups/{id}/dlp` ou `GET /api/devices/{id}/dlp` |
| Lire/enregistrer un brouillon | `GET` / `PUT /api/dlp/draft`, `/api/groups/{id}/dlp/draft` ou `/api/devices/{id}/dlp/draft` |
| Publier un brouillon | `POST` sur la même adresse de brouillon suivie de `/publish`, avec sa `version` |
| Enregistrer et publier en un seul appel | `PUT` sur l’adresse de la politique |
| Compiler/évaluer | `POST /api/dlp/compile`, `POST /api/dlp/evaluate` |
| Déploiement/décisions | `GET /api/dlp/status`, `GET /api/dlp/decisions` |

La lecture exige `dlp.read`. Enregistrer un brouillon, compiler et évaluer exigent `dlp.manage`. Publier, y compris par un `PUT` direct sur l’adresse de la politique, exige `dlp.publish`. Les brouillons portent une `version` et la politique une `revision` : une valeur périmée renvoie HTTP 409. Les décisions exigent `dlp.decisions.read` et une visibilité individuelle. Le domaine de politique est `endpoint`.

Enterprise expose `dlp_settings`, `dlp_group_policy`, `dlp_device_policy`, `dlp_status`, `dlp_decisions`, `dlp_compile` et `dlp_evaluate` via MCP. Ces outils lisent ou calculent sans enregistrer ni activer une politique. Une évaluation API/MCP transmet l’exemple au serveur Milvago. L’intégration administre la protection des postes ; elle ne filtre pas les réponses REST Milvago ni les autres résultats MCP. Isolation des organisations et droits sur le contenu et l’identité restent applicables. Voir [Clés API et MCP](../mon-profil/cles-api.md).

L’archive immuable est limitée à 10 000 versions par organisation. Lorsqu’elle est pleine, les nouvelles révisions sont refusées et la politique existante reste utilisable. La rétention supprime les versions expirées sans référence.

Pour une règle obligatoire, Monitoring présente aussi son organisation d’origine, l’identifiant initial de la règle et sa révision figée. Une modification parentale ultérieure ne change pas cette origine.

En Enterprise, l’enregistrement d’organisation accepte `descendant_rules`, une liste d’identifiants de règles locales appliquées à toute l’organisation. Une liste vide retire leur propagation. La lecture distingue la `policy` modifiable de l’`effective_policy` en lecture seule et des contributions `mandatory`. Ne renvoyez pas les contributions héritées comme des règles locales.
