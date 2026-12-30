---
sidebar_position: 4
title: Instance de démonstration
---

# Instance de démonstration

La démonstration Enterprise permet d’explorer une activité fictive et d’essayer les réglages sans les enregistrer. Son parc synthétique est actualisé toutes les cinq minutes.

![Milvago - Instance de démonstration](/img/docs/fr/avance-demo-instance-01.png)

## Essayer la configuration

Changez les interrupteurs, modifiez les champs et explorez les panneaux de configuration. Les changements restent dans le brouillon courant : **Enregistrer** et **Publier** sont désactivés. Les validations et simulations ne sauvegardent rien. Abandonnez le brouillon ou rechargez la page pour retrouver les réglages enregistrés.


## Mettre en service la démonstration

1. Depuis l’hôte d’exploitation Docker, préparez les deux variables de démonstration dans les secrets de déploiement.
2. Démarrez la pile `compose.demo.yaml` dédiée, sans exposer d’autre service que son proxy.
3. Ouvrez l’URL publique et connectez-vous avec le compte de démonstration.
4. Vérifiez qu’une action de modification est refusée et que les données synthétiques sont visibles avant de communiquer l’URL.

## Les deux variables

| Variable | Effet |
| --- | --- |
| `MILVAGO_DEMO_READONLY` | empêche l’enregistrement des configurations et les autres changements persistants de la console, quel que soit le rôle. Les validations et simulations prises en charge restent utilisables sans sauvegarder de brouillon. |
| `MILVAGO_DEMO_MCP_KEY` | clé MCP de démonstration affichée sur la page de profil — **et nulle part ailleurs**, et seulement si l'instance est en lecture seule : une instance qui accepte des écritures peut se fabriquer ses propres clés, et une instance client ne doit jamais afficher un credential qu'elle n'a pas créé |

L'**ingestion des postes** (`/v1`, `/v2`, `/v3`) reste volontairement hors périmètre du drapeau : c'est par là que les données arrivent, et elle exige un credential d'appareil qu'aucun visiteur ne détient.

## La pile

`compose.demo.yaml` est une pile autonome, distincte du compose principal : aucun port publié sauf ceux du **proxy**, pas d'instance Community, et tout ce qui n'est pas le proxy est coupé d'Internet. Quatre couches font respecter la lecture seule :

1. **Le proxy** : la navigation, la déconnexion, le changement d’organisation et les validations ou simulations de brouillon explicitement prises en charge sont autorisés. L’enregistrement des configurations reste refusé. L’ingestion des postes, les métriques, les extensions et les installateurs ne sont pas exposés publiquement. Le point d’accès MCP en lecture seule reste protégé séparément.
2. **Le serveur** : `MILVAGO_DEMO_READONLY`.
3. **Le rôle** : le compte de démonstration peut consulter l’activité, les contenus fictifs conservés, l’inventaire, la couverture et la gouvernance. Il possède aussi les permissions nécessaires pour ouvrir les configurations et catalogues. Ces permissions ne contournent pas le refus d’enregistrement du serveur de démonstration.
4. **L'identité** : changement de mot de passe et inscription désactivés — sinon un visiteur change le mot de passe partagé et verrouille les suivants.

![Milvago - La pile](/img/docs/fr/avance-demo-instance-02.png)

## Aucun agent téléchargeable

La démonstration ne distribue ni agent ni clé de déploiement. Les pages de configuration permettent d’essayer des brouillons dans le périmètre autorisé ; la configuration partagée n’est jamais modifiée. Les pages d’administration hors des permissions du rôle de démonstration restent masquées.

## Les données de démonstration

Le générateur provisionne ce qu'un credential d'appareil ne peut pas atteindre, puis parle le **protocole agent réel** : rien n'est écrit dans les tables d'événements derrière le dos du serveur — scellement, classification, attribution et rétention passent par le code qu'exerce la flotte d'un client.

- Historique de 30 jours posté une fois, puis une **vague toutes les cinq minutes** : la rétention borne la base, rien n'est effacé en bloc.
- Contenu entièrement inventé (plages de documentation, domaines d'exemple), donc présenté en clair : le visiteur voit l'étendue de ce que le produit peut retenir.
- Une flotte synthétique par défaut de 25 postes, un quart natifs (les deux canaux de collecte côte à cête), sans aucun nom de personne.
- Douze thèmes tournent en une heure — pic de téléversements bloqués, secrets détectés, plateforme non couverte, modèle refusé… — donc un visiteur qui reste voit la **forme** changer, pas seulement les compteurs monter.

![Milvago - Les données de démonstration](/img/docs/fr/avance-demo-instance-03.png)

## Exemples de codage agentique

Dans Enterprise, ouvrez **Supervision → Codage agentique** pour parcourir des sessions fictives de Codex, Claude Code, Claude Desktop (y compris Agent) et Antigravity App, CLI et IDE. La démo propose plusieurs échanges par session, des blocs de code, compteurs de tokens, pièces jointes, requêtes refusées, exemples sans contenu conservé et une longue session pour parcourir les messages précédents. Les contenus suivent la langue du poste : français, anglais, espagnol ou portugais brésilien.

Après mise à jour de la démo, reconstruisez et redémarrez son service **seeder**. Il ajoute les premiers exemples natifs aux flottes de démonstration existantes, sans réinitialiser leur état sauvegardé ni rejouer l’historique web. Les vagues habituelles de cinq minutes continuent ensuite à ajouter des sessions variées.

Ces exemples illustrent l’explorateur de sessions, sans constituer une trace complète d’exécution ni une preuve de prise en charge d’un client natif. Les exemples Codex OTLP comportent demandes et compteurs, sans texte des réponses. Les exemples Antigravity restent fictifs et ne qualifient ni collecte ni protection. Les transcripts n’exécutent aucune commande et ne modifient aucun fichier source.

## Exemples d’inventaire et de gouvernance

Ouvrez **Supervision → Inventaire IA** pour explorer des observations fictives d’OpenClaw et Hermes, Ollama sur un port personnalisé, des conteneurs Docker Desktop et des environnements WSL. Un nom d’image reste un indice ; un processus observé est présenté comme une exécution. Un invité sans visibilité suffisante reste indisponible, et une requête DNS du poste n’est jamais présentée comme une connexion de cet invité. Cliquez sur un événement pour ouvrir son détail dans le panneau latéral.

La démonstration comprend des usages d’IA déclarés, leurs dates de revue et leurs risques, ainsi que des règles autorisant un outil dans l’organisation tout en l’interdisant sur un poste. Les déclarations et autorisations restent distinctes des observations techniques.

Les exemples WSL Enterprise contiennent des demandes et réponses fictives de Claude Code et Codex, le badge WSL et la couverture par client. Ils illustrent le lecteur de fichiers WSL distinct. Les exemples Codex issus d’OTLP ailleurs dans la démonstration conservent des demandes et des compteurs d’usage sans texte de réponse. Tous ces échanges sont fictifs et ne prouvent ni exécution de code ni couverture complète des clients.
