---
sidebar_position: 1
title: Sujets avancés
---

# Sujets avancés

Cette section rassemble ce qui concerne les opérateurs et l'intégration, après la découverte des écrans courants.

## Contenu

- [Catalogue de détection](catalogue-editeur.md) — l'éditeur derrière `MILVAGO_DEBUG`, la publication sous révision, la santé des détecteurs.
- [Instance de démonstration](demo-instance.md) — `MILVAGO_DEMO_READONLY` et `MILVAGO_DEMO_MCP_KEY`, la pile, les quatre couches de lecture seule.
- [Connexion au service éditeur](service-editeur.md) — variables `MILVAGO_PUBLISHER_*` et choix disponibles dans la console.
- [Configuration de l'agent](agent-configuration.md) — le fichier `milvago.toml` sous Windows et Linux, paramètre par paramètre.
- [Vérifier la connexion hybride de l’agent](connexion-hybride.md) — enrôlement, TLS mutuel et diagnostic.
- [SSO (Google / Microsoft Entra ID)](sso.md) — courtage d'identité Keycloak, domaines vérifiés, rattachement au premier login, restriction au domaine ou au tenant.
- [Dimensionner PostgreSQL et l'autoscaling](dimensionnement-postgresql-hpa.md) — connexions à la base et capacité.
- [API et MCP Discovery](discovery-api.md) — interroger l'inventaire et les autorisations depuis un script ou un assistant.
- [Dépannage](depannage.md) — partez du symptôme que vous observez.

![Milvago - Contenu](/img/docs/fr/avance-index-01.png)

:::note
Ces sujets n’ont pas tous le même point de réglage : le serveur se configure par l’environnement, l’agent par son fichier TOML, tandis que le catalogue et les choix de partage se règlent dans la console. Voir [Variables d'environnement](../installation/variables-environnement.md).
:::
