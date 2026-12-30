---
sidebar_position: 3.3
title: Contrôler l'accès à l'IA
description: Choisir entre observer, bloquer ou rediriger les sites web, plateformes, applications, extensions et modèles.
---

# Contrôler l'accès à l'IA

Milvago propose plusieurs contrôles d'accès. Chacun arrête une chose différente, et aucun ne remplace les autres.

| Vous voulez | Utilisez | Édition |
| --- | --- | --- |
| Bloquer ou rediriger un service couvert, comme ChatGPT ou Claude, dans le navigateur | [Sites web](#block-or-redirect-a-website) | Community et Enterprise |
| Empêcher toute autre plateforme IA connue de s'ouvrir dans le navigateur | [Plateformes IA](#block-an-ai-platform) | Enterprise |
| Filtrer les communications d'une application installée | [Applications installées](#control-an-installed-application) | Enterprise |
| Empêcher un programme de se lancer | [Blocage des exécutables](ai-governance.md#blocage-des-exécutables-dans-enterprise) | Enterprise |
| Désactiver l'extension navigateur Claude ou ChatGPT | [Extensions navigateur](extensions-navigateur.md) | Enterprise |
| Autoriser seulement certains modèles | [Contrôle des modèles](shadow-ai.md#contrôle-des-modèles) | Enterprise |
| Laisser utiliser un service tout en protégeant les données | [Data Loss Prevention](data-loss-prevention.md) | Community et Enterprise |

Consulter ces réglages exige `policy.read` ; les modifier exige `policy.manage`. Commencez par observer : [Discovery](../monitoring/discovery.md) et la [Cartographie](../monitoring/cartographie.md) montrent ce qu'un blocage affecterait.

## Bloquer ou rediriger un site web {/* #block-or-redirect-a-website */}

1. Ouvrez **Administration → Shadow AI**, puis **Sites web**. Pour un groupe ou un poste, ouvrez sa politique depuis **Parc**.
2. Trouvez le service et choisissez son comportement : **Observer**, **Bloquer** ou **Rediriger**.
3. Pour une redirection, saisissez l'adresse HTTPS vers laquelle les personnes doivent être envoyées.
4. Sélectionnez **Enregistrer les changements**. Les postes appliquent la nouvelle révision à leur prochaine synchronisation.

[Dans le navigateur](controle-navigateur.md#services-bloqués-ou-redirigés) décrit ce que les personnes voient alors.

## Bloquer une plateforme IA {/* #block-an-ai-platform */}

:::enterprise

La liste **Plateformes IA** contient des plateformes connues que Milvago reconnaît sans lire leurs pages. En Enterprise, vous pouvez les bloquer pour toute l'organisation.

1. Ouvrez **Administration → Shadow AI**, puis **Plateformes IA**.
2. Recherchez un nom ou un domaine.
3. Cochez **Bloquer** sur la ligne de la plateforme. Le changement prend effet immédiatement, sans **Enregistrer les changements**, et les postes le reçoivent à leur prochaine synchronisation.
4. Vérifiez le badge **Bloquée** et le compteur au-dessus de la liste.

![Milvago - Les plateformes IA et leur option Bloquer](/img/docs/fr/administration-acces-ia-01.png)

- Chrome affiche sa page d'erreur et Firefox une page blanche. Les onglets déjà ouverts changent à la prochaine actualisation de la politique.
- Chaque tentative apparaît dans Découverte comme une visite bloquée.
- Une plateforme hébergée sous un chemin, comme `github.com/copilot`, n'est bloquée que sous ce chemin.
- Le serveur refuse un blocage qui couperait aussi un service couvert par **Sites web**.
- Décochez **Bloquer** pour rétablir l'accès. Le journal d'audit enregistre `detection.platform.blocked` et `detection.platform.unblocked`.

Le blocage s'applique à l'organisation : un groupe ou un poste ne peut pas avoir d'exception, et une clé API ne peut pas le modifier. La case à gauche du nom fait autre chose : elle masque la plateforme de Découverte sans la bloquer.

:::

## Contrôler une application installée {/* #control-an-installed-application */}

:::enterprise

1. Ouvrez **Administration → Shadow AI**, puis **Applications installées**. Pour un groupe ou un poste, ouvrez sa politique depuis **Parc**.
2. Cochez l'application : Claude Code, Claude Desktop, Claude Desktop (Code), Codex, ou Antigravity App, CLI ou IDE.
3. Choisissez son **Comportement** : **Observer** collecte l'activité autorisée ; **Bloquer** demande le filtrage de ses communications.
4. Sélectionnez **Enregistrer les changements**, puis vérifiez l'état communiqué par le poste.

![Milvago - Applications installées](/img/docs/fr/administration-acces-ia-02.png)

Claude Desktop ne sépare plus Chat et Cowork : toute conversation relève de **Claude Desktop**, y compris quand Claude y exécute du code ou y travaille sur des fichiers. **Claude Desktop (Code)**, anciennement Claude Desktop Agent, couvre seulement l’onglet Code et les sessions Cowork restées séparées. Le désactiver n’exclut pas le travail fait dans une conversation.

**Bloquer** ne fonctionne que lorsque le client et sa version sont qualifiés. Ne supposez pas qu'une application est protégée parce que **Bloquer** est sélectionné : vérifiez la [fiche du poste](../fleet/postes.md#native-collectors). Ce réglage n'empêche pas non plus l'application de se lancer ; utilisez pour cela le [blocage des exécutables](ai-governance.md#blocage-des-exécutables-dans-enterprise).

**Conversations dans WSL** est un choix distinct pour Claude Code et Codex. Il exige la collecte du texte, et le client doit être réglé sur **Observer**. Voir [Codage agentique](../monitoring/agentic-coding.md#conversations-dans-wsl).

:::

## Si l'accès n'est pas bloqué

1. Vérifiez que la politique est enregistrée et que le poste est **Approuvé** et vu récemment.
2. Sur la fiche du poste, vérifiez si la section est héritée ou remplacée par un réglage de groupe ou de poste.
3. Vérifiez que l'extension Milvago est active dans le navigateur utilisé.
4. Pour une application, lisez l'état de son collecteur.

Voir [Dépannage](../avance/depannage.md) pour les autres symptômes.
