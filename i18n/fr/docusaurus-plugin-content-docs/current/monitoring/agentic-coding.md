---
sidebar_position: 2.5
title: Codage agentique
tags: [Enterprise]
---

# Codage agentique

## Accéder à l’écran

Dans Milvago Enterprise, ouvrez **Supervision → Codage agentique**. Il faut `events.read` ; la consultation agrégée seule ne donne pas accès aux sessions individuelles. **Conversations** affiche les échanges web. Cette page regroupe les sessions des applications natives : Codex, Claude Code, Claude Desktop (y compris Agent) et Antigravity App, CLI et IDE. Les sessions Claude Desktop peuvent aussi concerner des tâches généralistes.

## Trouver et lire une session

1. Utilisez les mêmes contrôles de recherche, **Période**, **Ajouter un filtre** et **Vues** que dans [Conversations](./conversations.md#recherche-structurée). Par exemple, `app:codex|claude-code device:^LT-COM` filtre les sessions natives par application et nom de poste. Sans préfixe, la recherche couvre toutes les métadonnées interrogeables. Le périmètre natif et d’environnement est conservé à l’effacement des critères.
2. Sélectionnez une session dans la liste de gauche. Le journal affiche les derniers échanges conservés dans l’ordre chronologique. **Charger les messages précédents** remonte l’historique ; **Voir les échanges plus récents** revient vers les derniers échanges d’un long historique. L’ouverture donne accès à l’historique conservé de la session sélectionnée, y compris les échanges hors de la période choisie.
3. Dépliez les longs contenus. Les blocs de code conservent l’indentation et affichent les lignes numérotées verticalement. Un bloc long présente un aperçu compact ; **Voir tout le code** le déplie et **Réduire le code** revient à l’aperçu. Ce texte ne prouve pas qu’une commande a été exécutée ou qu’une modification a été appliquée.
4. Ouvrez **Informations de session** pour consulter personne ou pseudonyme, poste, modèle, dates d’activité et compteurs de tokens disponibles. Le bouton d’information d’une entrée ouvre son détail. La révélation d’identité et la lecture des contenus conservent leurs autorisations et leur audit.

L’adresse permet de retrouver la session et ses filtres. Sur petit écran, **Sessions** revient à la liste. **Actualiser** conserve la session sélectionnée. Les vues enregistrées et exports JSON/CSV respectent le périmètre natif courant ; le rapport de synthèse ouvre ce même périmètre.

## Interpréter les informations absentes

Une installation ne prouve ni collecte ni protection. La collecte dépend de la politique effective et du client pris en charge. Texte non conservé, lecture non autorisée et identité non révélée sont des états distincts. Les compteurs de tokens absents sont inconnus, pas nuls.

Le parcours OpenTelemetry de Codex remonte les demandes et les compteurs disponibles, sans texte des réponses. Son lecteur de conversations WSL distinct peut conserver les demandes et réponses après activation explicite. La disponibilité d’Antigravity dépend de sa variante, version et du système ; sa seule détection ne prouve ni collecte ni protection. Cet écran ne rend pas disponible une intégration non qualifiée.

Le journal présente les demandes et réponses conservées, sans reconstituer une trace complète d’exécution : appels d’outils, commandes, fichiers modifiés, réussite d’une tâche ou raisonnement privé. Les noms des pièces jointes ne sont pas une liste de fichiers modifiés. Ouvrir cet écran n’active aucune collecte supplémentaire.

## Conversations dans WSL

Cette option Enterprise suit les nouveaux échanges de Claude Code et Codex dans WSL 2, avec l’agent Milvago du poste Windows. La découverte des logiciels et la collecte des conversations demandent des autorisations indépendantes.

Utilisez un agent Windows compatible, WSL 2.6.3 et Python 3.9 ou plus dans la distribution. La session de l’utilisateur Windows doit être ouverte et la distribution déjà démarrée. Le lecteur utilise le compte Linux par défaut de la distribution et les fichiers de conversation de ce compte, sur le système de fichiers Linux ext4. L’administrateur peut vérifier ces prérequis sans installer Milvago dans la distribution. Une version plus récente de WSL nécessite une prise en charge explicite par Milvago ; ne rétrogradez pas WSL pour effacer une alerte de collecte.

Dans **Administration → Shadow AI**, activez la collecte et la conservation du texte, puis ouvrez **Applications installées**. Réglez le client concerné en observation, activez **Collecter les nouvelles conversations dans WSL**, sélectionnez Claude Code et/ou Codex et enregistrez. Pour un groupe ou un poste, vérifiez si la section est héritée avant de créer une dérogation. Une option indisponible nécessite un serveur et un agent compatibles. Limitez la sélection aux clients et postes concernés par la politique de collecte de votre organisation.

La collecte commence à la fin des fichiers déjà présents. L’historique antérieur est exclu, y compris après une réactivation ou une interruption qui nécessite un nouveau point de départ. Des messages autour de l’activation ou d’une interruption peuvent être omis. Une fois l’état stabilisé, envoyez une nouvelle demande pour vérifier la collecte. Le lecteur conserve le texte visible des demandes et réponses ; les blocs d’image, résultats d’outils et raisonnements privés sont écartés.

Le détail du poste présente un état WSL par client et la date de sa dernière vérification. **Vérifié** signifie que la dernière vérification est terminée ; **Démarrage à partir de maintenant** établit le point de départ. **Couverture partielle** ou **Limite de collecte atteinte** indique que le journal peut être incomplet. **Aucun fichier de conversation pris en charge** invite à vérifier le compte Linux du client sélectionné et son stockage local. **Indisponible** ou **Aucune vérification récente** invite à vérifier l’agent, la session Windows, la distribution démarrée, Python et la version WSL prise en charge. Un collecteur indisponible ne prouve pas l’absence de logiciel d’IA.

Utilisez **Voir ces événements** pour ouvrir le périmètre du poste, du client et de cette origine WSL. Le badge WSL et le détail d’événement indiquent cette origine dans **Codage agentique**. Le filtre actif reste visible et peut être retiré en conservant les autres filtres. Les autorisations habituelles de lecture des contenus et des identités continuent de s’appliquer.

Désactivez l’option WSL, désélectionnez un client ou retirez l’autorisation de conserver le texte pour arrêter sa collecte. Les messages WSL en attente sont purgés à la réception du changement par l’agent ; les contenus déjà livrés suivent les règles de conservation et de purge de la plateforme. Ces événements proviennent des journaux locaux de conversation. L’utilisateur peut modifier ces fichiers : une demande enregistrée ne prouve pas indépendamment sa livraison au fournisseur. La DLP examine l’activité enregistrée à posteriori et ce lecteur ne peut pas empêcher sa transmission.

La première ligne terminée après un nouveau point de départ peut être écartée pour éviter de reconstituer un message commencé auparavant. Pour vérifier la collecte, créez une nouvelle conversation après activation.

## Si les échanges Claude Desktop sont absents

Ouvrez le détail du poste et vérifiez l’état du collecteur Claude Desktop. Une version non qualifiée nécessite un catalogue de détection actualisé qui prend explicitement en charge la version installée. Un stockage indisponible demande de vérifier l’installation Windows prise en charge et son profil utilisateur ; une erreur de format nécessite une mise à jour de Milvago ou un signalement de compatibilité. N’activez pas la conservation du texte pour effacer une erreur : conserver demandes et réponses exige une autorisation distincte dans la politique.

Après activation ou rétablissement de la collecte, créez une nouvelle conversation Chat pour vérifier une demande et sa réponse. Les conversations antérieures et les périodes d’interruption ne sont pas importées. L’onglet Code utilise une télémétrie distincte et la politique Claude Desktop Agent ; un collecteur Chat fonctionnel ne prouve pas la couverture de Code ou Cowork. Pour les sessions Code locales, Anthropic documente les [paramètres OpenTelemetry administrés](https://code.claude.com/docs/en/monitoring-usage#administrator-configuration). Le paramétrage Cowork dans la console Anthropic s’applique uniquement à Cowork.

Pour le sens de chaque état de collecteur, voir [Postes](../fleet/postes.md#native-collectors).

## Décisions DLP

Un badge DLP compte les événements porteurs d’une preuve de règle. Le détail affiche nom, identifiant et révision figés, mode, conséquence et résultat. Préparation, transmission observée, annulation, blocage et détection après transmission sont distincts. Une tentative bloquée peut rester isolée. Les filtres par règle, mode, conséquence et résultat s’appliquent aux vues et exports. Un ancien événement sans preuve reste sans attribution ; les métadonnées ne donnent pas accès au texte. Voir [Data Loss Prevention](../administration/data-loss-prevention.md).
