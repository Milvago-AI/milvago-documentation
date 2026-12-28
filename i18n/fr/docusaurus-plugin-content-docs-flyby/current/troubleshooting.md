---
sidebar_position: 5
title: Dépannage
description: Problèmes courants et points à vérifier
---

# Dépannage

## Le conteneur ne démarre pas {/* #the-container-does-not-start */}

Exécutez `docker logs flyby` et cherchez l’un de ces messages :

| Message | Correction |
| --- | --- |
| `exec /usr/local/bin/flyby: operation not permitted` | Ajoutez `--cap-add NET_BIND_SERVICE`. |
| `refusing to run as root` | Retirez l’option `--user`. |
| `another probe is running on this data directory` | Arrêtez l’autre conteneur, ou utilisez un autre volume. |
| `the probe takes no argument` | Retirez ce qui suit le nom de l’image. Les commandes se lancent avec `docker exec`. |
| `must be a duration` ou `must be an integer` | Corrigez la [variable d’environnement](reference.md#environment-variables). |

Si Docker signale que le port 53 est déjà utilisé, un autre service de l’hôte s’en sert. Certaines distributions Linux y font tourner un résolveur local : désactivez-le, ou publiez le port sur une seule adresse, par exemple `-p 192.0.2.10:53:53/udp`.

Le volume doit être sur un disque local et appartenir à l’utilisateur `65532`.

## L’interface ne s’ouvre pas

- Utilisez `https://` et le port 8443.
- Vérifiez que votre réseau est autorisé. Si vous avez perdu l’accès, [réinitialisez l’accès à l’interface](administration.md#recover-access).

## Le jeton d’installation est refusé

Copiez-le de nouveau depuis le journal, sans les guillemets. Il ne sert qu’une fois : si le compte administrateur existe, connectez-vous.

## Le formulaire a expiré

Rechargez la page, puis envoyez de nouveau le formulaire. Cela se produit après une longue pause ou une connexion dans un autre onglet.

## La connexion est refusée

Attendez 15 minutes après 10 tentatives échouées. Si vous avez perdu le mot de passe, [réinitialisez-le](administration.md#recover-access).

## Le domaine de test n’est pas vu

1. Vérifiez que le poste utilise l’un de vos serveurs DNS configurés.
2. Vérifiez que ce serveur est déclaré sur la page **Réseau**.
3. Vérifiez qu’il peut joindre la sonde sur le port 53, en UDP et en TCP.
4. Videz le cache DNS, puis réessayez. Avec BIND, Unbound ou dnsmasq, répétez le test : une requête peut partir vers le résolveur habituel.

## La sonde répond REFUSED

La source n’est pas un serveur DNS déclaré. Ajoutez-la sur la page **Réseau**.

## Un service n’a pas de volume

Le service tourne sur une infrastructure mutualisée, ou aucun flux n’atteint la sonde. Activez les [noms d’application ou d’hôte](flow-export/index.md#application-and-host-names) si votre pare-feu les prend en charge.

## Le nombre de machines est non mesurable

Exportez les flux côté LAN, avant le NAT. Après la modification, le nombre peut s’afficher sous la forme « au moins N » jusqu’à l’expiration des anciennes données, 30 jours au plus.

## Des données de flux sont perdues

Augmentez le [tampon de réception UDP](installation.md#prepare-the-host) et redémarrez le conteneur. Si les pertes continuent, vérifiez le chemin réseau et la charge de l’exporteur. Les volumes et les machines sont des minimums pour les heures concernées.

Après le redémarrage d’un exporteur, l’alerte peut signaler une interruption au lieu d’une perte : la quantité manquante n’est pas mesurable.
