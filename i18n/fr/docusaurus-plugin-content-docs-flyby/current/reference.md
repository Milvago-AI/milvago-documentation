---
sidebar_position: 1
title: Référence
description: Ports, options du conteneur, variables, limites et commandes
---

# Référence

## Ports

| Port | Protocole | Usage |
| --- | --- | --- |
| 53 | UDP et TCP | Relais DNS |
| 2055 | UDP | NetFlow v9 |
| 4739 | UDP | IPFIX |
| 8443 | TCP | Interface web (HTTPS) |

## Options du conteneur {/* #container-options */}

| Option | Pourquoi |
| --- | --- |
| `--read-only` | La sonde n’écrit que dans son volume de données |
| `--cap-drop ALL --cap-add NET_BIND_SERVICE` | Le port 53 sans root. La sonde ne démarre pas sans cette capacité. |
| `--security-opt no-new-privileges` | Aucun processus ne peut obtenir de droits supplémentaires |
| `--memory 4g` | Limite de mémoire. La sonde s’y adapte. |
| `-v flyby-data:/data` | Toutes les données de la sonde. Une sonde par volume. |
| `--restart unless-stopped` | Redémarrage avec l’hôte |

Le conteneur s’exécute sous l’utilisateur `65532`. L’image ne contient aucun interpréteur de commandes.

## Variables d’environnement {/* #environment-variables */}

Les valeurs par défaut conviennent à la plupart des réseaux. Une valeur erronée empêche la sonde de démarrer, et le journal indique laquelle.

| Variable | Valeur par défaut | Usage |
| --- | --- | --- |
| `FLYBY_HTTPS_ADDR` | `:8443` | Adresse d’écoute de l’interface |
| `FLYBY_DNS_ADDR` | `:53` | Adresse d’écoute du relais DNS |
| `FLYBY_NETFLOW_ADDR` | `:2055` | Adresse d’écoute pour NetFlow v9 |
| `FLYBY_IPFIX_ADDR` | `:4739` | Adresse d’écoute pour IPFIX |
| `FLYBY_EVIDENCE_MIN_DAYS` | `2` | Jours nécessaires pour **Confirmé par résolution DNS** (1 à 30) |
| `FLYBY_EVIDENCE_MIN_RESOLUTIONS` | `3` | Résolutions nécessaires pour ce même niveau (1 à 1000) |
| `FLYBY_CORR_TOLERANCE` | `5m` | Temps admis entre une réponse DNS et un flux (jusqu’à `1h`) |
| `FLYBY_MAP_GRACE` | `6h` | Durée pendant laquelle une adresse est retenue après l’expiration de sa réponse DNS (jusqu’à `168h`) |
| `FLYBY_SELF_RESOLVE_EVERY` | `15m` | Fréquence à laquelle la sonde résout elle-même les domaines du catalogue (`0` désactive, sinon de `1m` à `24h`) |
| `FLYBY_DATA_DIR` | `/data` | Répertoire des données |

La modification des seuils de preuve change les rapports. Leur annexe technique indique les valeurs utilisées.

## Commandes

Lancez-les avec `docker exec flyby flyby-cli <command>`.

| Commande | Usage |
| --- | --- |
| `version` | Affiche la version |
| `health` | Vérifie que la sonde répond. Le code de sortie est différent de 0 en cas d’échec. |
| `reset-password` | Définit un nouveau mot de passe administrateur. Nécessite `docker exec -it`. Met fin à toutes les sessions et lève un verrouillage. |
| `reset-ui-access` | Autorise de nouveau tous les réseaux à accéder à l’interface |
| `export-unknown` | Affiche les adresses de services de type inconnu, en CSV |

## Limites

| Élément | Limite |
| --- | --- |
| Historique | 30 jours |
| Comptes administrateur | 1 |
| Mot de passe | De 12 à 128 caractères |
| Nom de l’organisation | 200 caractères |
| Nom du partenaire | 100 caractères |
| Coordonnées du partenaire | 200 caractères |
| Logo du partenaire | PNG ou JPEG, 512 Ko, 2000 × 2000 pixels |
| Rapports conservés | 50 fichiers ou 64 Mio |
| Session | 30 minutes sans activité, 12 heures au total |
| Connexions échouées | Délais à partir de la 5e, verrouillage de 15 minutes à la 10e |
| Espace libre avant alerte | 256 Mio |
| Certificat de l’interface | 825 jours, renouvelé au démarrage pendant les 30 derniers |
| Formats de flux | NetFlow v9 et IPFIX |
| Trafic rattaché aux services d’IA | TCP et UDP, port 443 |
