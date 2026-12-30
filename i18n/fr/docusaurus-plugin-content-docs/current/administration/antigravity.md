---
sidebar_position: 3.2
title: Antigravity sous Windows
tags: [Enterprise]
---

# Antigravity sous Windows

Milvago Enterprise prend en charge les lancements gérés d’**Antigravity App 2.24.0**, d’**Antigravity CLI 1.4.0** et d’**Antigravity IDE 2.5.5** sous Windows avec un compte Google personnel. Déployez un paquet d’agent Enterprise contenant les catalogues de ces versions. La seule détection d’Antigravity dans l’inventaire n’active pas cette intégration.

Le confinement Linux et les configurations Business, notamment WIF, les endpoints régionaux et le TLS mutuel, ne sont pas qualifiés pour ce déploiement. Ne vous appuyez pas sur cette intégration pour protéger ces configurations.

## Préparer un poste

1. Installez le client Antigravity pris en charge à son emplacement Windows habituel, puis le paquet d’agent Enterprise contenant son catalogue.
2. Dans **Shadow AI**, activez le service natif et les réglages de collecte souhaités. Dans **Data Loss Prevention**, vérifiez l’inspection du contenu natif et commencez les nouvelles règles en simulation.
3. Dans **Déploiement**, vérifiez le moteur d’inspection native et le contrôle de transmission de l’application concernée. Un moteur appliqué ne suffit pas. Résolvez les états **Indisponible**, **En attente** ou **Mise à jour requise** avant de vous fier à la protection.
4. Lancez l’App ou l’IDE avec son raccourci habituel ou exécutez `agy` dans votre terminal. Effectuez vous-même la connexion Google si elle est demandée. L’App, le CLI et l’IDE ont des profils gérés distincts ; une première connexion peut être nécessaire dans chacun.
5. Envoyez un message de test anodin et vérifiez sa session dans [Codage agentique](../monitoring/agentic-coding.md).

Milvago redirige les lancements enregistrés dans un AppContainer Windows, avec une copie protégée du client pris en charge. Il ne modifie pas l’exécutable du fournisseur et ne nécessite pas de pilote noyau Milvago. Le CLI conserve les entrées, sorties, répertoire de travail et code de sortie du terminal.

Si Antigravity est installé après Milvago, réparez ou redéployez le paquet d’agent correspondant pour l’enregistrer. Une nouvelle version du fournisseur nécessite un catalogue adapté ; une copie protégée existante ne qualifie pas automatiquement cette mise à jour.

## Collecte et protection

L’inspection native et la conservation du texte sont deux choix distincts. L’inspection peut appliquer les [règles DLP](data-loss-prevention.md) au texte sortant pris en charge sans conserver les conversations. Leur contenu n’est accessible que si la collecte, la conservation et les permissions du lecteur l’autorisent. Activer la conservation n’importe pas le texte antérieur.

L’attribution du modèle identifie le modèle demandé sur le réseau lorsqu’il peut être établi pour cet échange. L’alias affiché reste distinct ; une preuve absente ou ambiguë reste inconnue. Les compteurs de tokens apparaissent lorsque le client les fournit. Ces données ne constituent pas une trace complète des commandes ou modifications de fichiers.

Les formats et routes non pris en charge sont refusés lorsqu’ils ne peuvent pas être inspectés correctement. Les octets des images, l’OCR et l’extraction générale de documents ne relèvent pas de l’inspection textuelle. N’autorisez pas tous les domaines des API Google pour résoudre un échec de connexion : cela ne prouverait pas l’inspection de la nouvelle route.

Retirer une règle modifie les décisions suivantes, sans annuler le contenu déjà envoyé. Après un échange CLI bloqué, le client peut conserver un statut d’erreur alors que les réponses suivantes réussissent. Si l’erreur persiste après déploiement de la politique, ouvrez une nouvelle conversation.

## Couverture et diagnostic

La couverture concerne les chemins de lancement enregistrés. Les copies inconnues, exécutables renommés ailleurs et clients modifiés peuvent s’exécuter en dehors de ce périmètre. Les organisations qui souhaitent des restrictions supplémentaires doivent déployer et vérifier leur propre politique de contrôle des applications Windows. Les règles par empreinte ne couvrent que les binaires identifiés ; ne fusionnez pas un modèle permissif avec une politique restrictive existante sans examiner le résultat.

Pour un échec de démarrage ou de transmission, relevez l’heure, la version du client et l’état du déploiement Milvago. Le service filtre écrit les catégories de diagnostic dans `%ProgramData%\Milvago\ModelFilter\logs\agent.log`, accessible aux administrateurs. Ces diagnostics excluent les identifiants de connexion et le texte des conversations. Ne transmettez jamais de mot de passe, d’URL de connexion ou de jeton au support.
