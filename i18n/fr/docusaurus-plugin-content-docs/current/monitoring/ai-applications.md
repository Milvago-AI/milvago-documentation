---
sidebar_position: 4
title: Inventaire IA
---

# Inventaire IA

Les compteurs de présence web et leur détail par poste couvrent les **31 derniers jours au maximum**, ou la rétention des événements de l'organisation si elle est plus courte. L'écran affiche cette fenêtre séparément de la durée de conservation. Les logiciels locaux décrivent l'état courant. Cela ne réduit pas la rétention et ne supprime aucune observation ancienne.

Pour sélectionner une période d'observation ou consulter des données anciennes conservées, choisissez **Nouvelle demande historique**. Le formulaire s'ouvre sans soumettre de tâche ; sélectionnez la période et préparez explicitement les résultats. La disponibilité dépend de vos droits et de la configuration des demandes historiques de l'instance. Les listes interactives d'événements et de conversations acceptent des périodes de 31 jours au maximum ; au-delà, elles renvoient `async_required`. Les détails identifiés restent accessibles selon leur rétention et vos droits.

Cet écran recense les logiciels et services d’IA présents sur vos postes : outils d’orchestration d’agents (harnais), applications et moteurs d’inférence. Consultez les preuves et leur date, puis décidez si le logiciel ou le service est autorisé dans votre organisation.

Ouvrez **Supervision > Inventaire IA**. La découverte locale est disponible en Community et Enterprise avec `discovery.read`. Les emplacements, environnements et preuves par poste exigent aussi `devices.read` et une politique de confidentialité permettant la consultation individuelle.

## Recherche et filtres

Les détails des environnements et les destinations de fournisseur locales demandent aussi `devices.read`. Sans ce droit, la recherche globale les ignore et le filtre d’environnement est indisponible ; les services web conservent leur droit distinct `policy.manage`. Avec `identity=aliases`, les détails d’environnement et destinations locales sont exclus de la recherche afin de ne pas retrouver indirectement le vrai nom d’un poste.

Les logiciels et services web partagent une liste et la même barre de recherche que Conversations et Codage agentique. **Entrée** applique la requête. **Ajouter un filtre**, à droite, actualise aussi cette requête. Effacer la recherche l’applique immédiatement.

Sans préfixe, Milvago recherche dans toutes les métadonnées disponibles de l’inventaire : noms et identifiants des applications, domaines des services, éditeur, type, environnement, source, état de l’observation et revue technique. Les noms des postes sont inclus avec `devices.read`. Les contenus des conversations et les preuves brutes ne sont pas recherchés.

| Préfixe | Recherche |
| --- | --- |
| `app:` | Nom ou identifiant de l’application ; nom ou domaine du service web. |
| `service:` | Domaine observé ou destination fournisseur attribuable. |
| `device:` | Vrai nom du poste, avec `devices.read`. |
| `vendor:` | Éditeur renseigné dans les métadonnées du catalogue disponible. |
| `type:` | `software` ou `web`. |
| `environment:` | Périmètre de l’observation, nom, type ou image de l’environnement disponible ; `browser` pour le web. |
| `source:` | Source de reconnaissance, identifiant de signature ou méthode d’inventaire natif ; `presence` ou `candidate` pour le web. |
| `state:` | État de l’observation, classement du candidat ou revue technique de l’application locale. |

Tous les champs acceptent les expressions régulières sans distinction de casse. Une valeur partielle suffit : `service:gemini` trouve un domaine contenant « gemini ». Utilisez `service:gemini|gpt` pour des alternatives, `device:^LT-COM` pour un début de nom de poste ou `app:(claude|cursor) environment:host|wsl` pour combiner des champs. Les valeurs répétées d’un champ sont des alternatives ; les champs différents doivent correspondre à la même observation.

Le filtrage et le total sont calculés avant la pagination serveur, sur toutes les sources autorisées. **Suivant** conserve la requête ; la modifier ramène à la première page. Aucune période automatique de 24 heures ne restreint la recherche d’inventaire.

Une métadonnée manquante reste inconnue : `vendor:` ne peut pas retrouver un éditeur absent. Dans Community, les compteurs de domaines candidats n’ont pas d’attribution à un poste et ne correspondent donc pas à `device:`. Enterprise peut rechercher dans les relevés candidats conservés 30 jours ; les anciens compteurs restent non attribués. Les plateformes connues permettent l’attribution aux postes dans les deux éditions. Les domaines masqués et les services déjà couverts par l’édition restent exclus de la découverte web.

Les expressions sont limitées. Les anticipations, références arrière, caractères de contrôle et répétitions excessives sont refusés. Une requête trop coûteuse renvoie une erreur plutôt qu’un résultat partiel. Précisez la recherche et réessayez.

## Lire les observations

Un rapport peut ne couvrir qu’une partie de l’inventaire. Quand le serveur accepte un rapport, il retire de l’inventaire de ce poste les observations de plus de 48 heures. Une application récemment désinstallée peut donc rester visible. Si le poste est hors ligne, vérifiez la date de son dernier rapport avant d’interpréter la liste.

Sur une instance importante, la liste peut d’abord afficher **Préparation de l’inventaire**. Laissez l’écran ouvert : les résultats apparaissent automatiquement à la fin de la préparation. Cet état ne signifie ni absence d’observations ni découverte désactivée.

Recherchez une application, puis ouvrez son panneau latéral. La preuve et le statut de gouvernance répondent à des questions différentes :

| Observation | Ce qu’elle établit |
| --- | --- |
| Indice de présence | Un nom, une image ou une autre métadonnée correspond à une signature. |
| Installé | Une entrée d’installation correspond au catalogue. |
| Exécution observée | Un processus correspondant à une signature a été observé à la date indiquée. |
| Interface reconnue | Une interface HTTP accessible correspond à une signature. |
| Connexion à un fournisseur observée | Des métadonnées réseau indiquent une destination de fournisseur connue, dans la portée affichée. |
| Domaine fournisseur recherché | Le poste a demandé un domaine de fournisseur du catalogue. Cela ne prouve ni une réponse DNS réussie, ni une connexion, ni une application invitée. |

Un nom d’image ne prouve pas une exécution. Une connexion à OpenAI ne permet pas d’identifier OpenClaw ou Hermes. Une signature peut être imitée ou produire un faux positif : examinez la source et la date avant d’agir. **À examiner**, **Autorisé**, **Non autorisé** et **Faux positif** sont vos décisions de revue, pas des règles de blocage automatique.

L’onglet **Environnements** regroupe postes, VM, distributions WSL, moteurs de conteneurs, conteneurs et endpoints. Les noms et adresses des endpoints apparaissent lorsqu’ils sont disponibles. Ouvrez un environnement pour consulter ses relations ; **Suivant** affiche les relations supplémentaires. **Activité** présente les changements et observations de fournisseurs. **Visibilité** indique les sources disponibles et les refus d’accès. Une observation absente, partielle ou ancienne ne prouve jamais une absence.

Dans **Activité**, sélectionnez un événement pour ouvrir son détail dans le panneau de droite tout en gardant la liste visible. Le panneau rappelle le poste, la portée de l’observation et la date de l’événement au-dessus des preuves disponibles.

Appliquez `type:web` dans la même liste pour consulter la [découverte web](./discovery.md), avec `policy.manage`. Les conversations détaillées gardent leurs propres écrans.

Dans Enterprise, les relevés d’inventaire existants alimentent cette même liste si vous avez aussi `events.read`. Un logiciel présent sur un poste est compté une seule fois, même si plusieurs sources le voient. Les méthodes de reconnaissance, la première observation, l’éditeur et le classement de risque du catalogue restent accessibles dans le panneau latéral. Ces indices de présence complètent les preuves plus précises sans les remplacer. Le suivi des outils natifs et leurs conversations restent disponibles.

Dans le panneau d’un environnement, **Demander une collecte** demande une collecte limitée aux sources déjà approuvées. Le poste doit récupérer sa politique avant de démarrer. Suivez la demande dans **Visibilité > Demandes de collecte** ; avec `discovery.run`, utilisez **Annuler la collecte** lorsqu’elle est en attente ou en cours. L’annulation ne supprime pas les preuves déjà reçues. Une demande expirée signifie que le poste n’a pas terminé dans le délai prévu, pas qu’aucune IA n’est présente.

Lorsqu’une source devient indisponible, des observations précédentes peuvent rester affichées. Vérifiez leur date et l’état de la source avant de les considérer comme une activité actuelle.

Ouvrez une VM, une distribution WSL, un moteur de conteneurs ou un conteneur dans **Environnements**, puis choisissez **Vérifier la visibilité du poste** ou l’onglet **Visibilité du poste**. Les états des sources sont chargés pour ce poste uniquement ; **Suivant** affiche les autres sources. Ces états décrivent le poste et ne certifient pas une visibilité complète dans chaque invité. Un canal invité indisponible peut laisser les logiciels inconnus même si la VM est bien répertoriée.

## Exemples de résultats

| Situation | Comment lire le résultat |
| --- | --- |
| Ollama utilise un autre port sur un poste | Milvago peut exploiter les processus et les ports réellement en écoute. Le port par défaut n’est pas son seul moyen de reconnaître le service. |
| Un conteneur arrêté utilise une image OpenClaw | L’image peut établir un indice de présence. Elle ne prouve pas qu’OpenClaw a été exécuté. |
| Une VM expose une interface reconnaissable | Une interface accessible peut être reconnue si l’identification HTTP est activée. Son rattachement à une VM précise demande une confirmation distincte. |
| Une VM n’expose aucune interface et contacte OpenAI | Une source réseau disponible peut révéler la destination fournisseur. Cette observation seule ne permet pas de nommer OpenClaw, Hermes ou une autre application dans la VM. |

Les méthodes de découverte prises en charge ne nécessitent pas d’installer un agent Milvago dans la VM. Il faut néanmoins une interface utilisable, un accès autorisé aux outils invités ou des observations réseau attribuables. Si aucun de ces accès n’est disponible, l’application dans la VM reste inconnue.

## Activer les sources

Avec `discovery.manage`, ouvrez **Sources de découverte**. Les sources sont désactivées au départ. Choisissez les sources et l’intervalle, indiquez un motif, puis enregistrez avec une MFA récente. La politique de collecte effective peut encore interdire la collecte. L’activation concerne les observations futures.

| Source | Ce que vous pouvez en attendre |
| --- | --- |
| Poste | Entrées d’installation accessibles, processus et services en écoute. Les applications portables peuvent rester invisibles dans l’inventaire des installations. |
| Conteneurs | Noms, images et services publiés ; applications en cours d’exécution lorsque leurs processus peuvent être vérifiés. Cela inclut Docker Desktop et les moteurs compatibles lorsque leur API locale est accessible. |
| VM / WSL | Environnements visibles par le logiciel de virtualisation installé. Répertorier un environnement ne révèle pas ses applications. La lecture WSL dépend d’un collecteur Windows compatible, d’une distribution déjà active, de son propriétaire connecté et des accès invités autorisés ; consultez le guide de configuration locale. |
| Outils invités | Observations supplémentaires grâce aux outils déjà disponibles dans les VM prises en charge, avec un accès autorisé configuré séparément. |
| Identification HTTP | Reconnaissance de l’interface publique d’une application accessible. Une interface protégée ou modifiée peut rester non identifiée. |
| Destinations réseau | Observations de fournisseurs lorsque la source est disponible. Sous Windows, Milvago peut observer une recherche du domaine d’un fournisseur connu. Cela ne prouve pas une connexion et n’identifie pas une application dans une VM. Aucun pilote supplémentaire n’est installé. Sous Windows, cette observation de domaine concerne le poste ; elle ne permet pas de désigner une VM précise. |

La vue DNS du poste ne couvre pas toute l’activité DNS des conteneurs Docker Desktop. Vérifiez séparément la disponibilité de la source conteneurs ; une vue DNS du poste vide ne prouve pas que les conteneurs sont inactifs.

## Configurer ou étendre la découverte

Pour les prérequis sur les postes, l’accès aux conteneurs et les outils invités, consultez [Configurer la découverte locale](../administration/discovery-setup.md). L’accès dépend du compte utilisé par le service Milvago : une VM ou un conteneur présent sur le même poste n’est pas automatiquement accessible.

Utilisez **Catalogue de reconnaissance** pour adapter la reconnaissance d’une application, valider une signature et simuler son résultat avant publication. Le guide [Catalogue de reconnaissance](../administration/discovery-signatures.md) explique l’éditeur visuel et propose des exemples YAML.

Pour automatiser la consultation, consultez [API et MCP de la découverte](../avance/discovery-api.md). Le MCP Enterprise permet la lecture et la simulation ; il n’active pas les sources et ne change pas les décisions de revue.

## Ce que la découverte transmet

Les rapports contiennent l’application, l’environnement, la date d’observation et les preuves associées. Ils ne contiennent ni prompts ou réponses de conversations, ni lignes de commande complètes, ni contenu des pages HTTP reconnues. La collecte des conversations et le blocage ont leurs propres réglages ; marquer une application non autorisée ici ne les active pas.

Lorsqu’une collecte ou une évaluation atteint sa limite, les résultats sont partiels. Milvago conserve les observations positives qu’il peut transmettre et ne considère pas la partie non examinée comme une absence. Sur un poste comprenant de nombreux paquets Debian, les collectes successives examinent différentes parties de la liste, dans une limite fixe. Consultez **Visibilité** et les dates d’observation avant de décider.

## Si rien n’apparaît

Vérifiez l’activation, la version de l’agent et ses accès, puis **Visibilité** et la date de dernière observation. Contrôlez l’accès aux API de conteneurs et aux canaux de l’hyperviseur. Un invité sans outils accessibles, interface exposée ou observation réseau attribuable reste inconnu. Les rapports transmettent des métadonnées et références de preuves, sans corps HTTP, arguments métier ni contenu des conversations. La reconnaissance n’apporte pas à elle seule de capture des conversations ou de blocage.

Pour les autorisations par poste, les dates de réexamen et les exceptions, consultez [Autorisations IA et NIST](../administration/ai-governance.md). **Emplacements** regroupe les observations par poste ; **Preuves** explique leur reconnaissance et se filtre par emplacement sélectionné.
