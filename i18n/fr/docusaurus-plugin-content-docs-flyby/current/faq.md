---
sidebar_position: 6
title: Questions fréquentes
description: Réponses courtes pour les administrateurs et les partenaires
---

# Questions fréquentes

## Flyby bloque-t-il les services d’IA ?

Non. Il ne fait qu’observer. Pour appliquer des règles d’usage, utilisez [Milvago AI](/docs/).

## Peut-il voir ce que les employés saisissent ?

Non. Il ne voit jamais le contenu d’une connexion. Il compte les résolutions, les connexions et le volume.

## Peut-il nommer les personnes ou les machines concernées ?

Non. Il compte les machines avec des empreintes à clé et n’affiche jamais d’adresse interne. Il ne connaît pas les noms d’utilisateur.

## Envoie-t-il des données à Milvago ?

Non. Ses seules connexions sortantes vont vers les résolveurs DNS que vous déclarez. Il n’y a aucune télémétrie.

## L’export de flux est-il nécessaire ?

Non. Le DNS seul montre quels services sont résolus. Les flux ajoutent le volume, les connexions et un nombre de machines.

## Pourquoi ChatGPT n’a-t-il pas de volume alors que Claude en a un ?

Certains services utilisent des adresses qui leur sont réservées : leur trafic peut être mesuré. D’autres partagent leurs adresses avec de nombreux sites. Leur volume n’apparaît que si votre pare-feu [nomme l’application ou l’hôte](flow-export/index.md#application-and-host-names).

## Combien de temps faut-il le laisser tourner ?

Assez longtemps pour couvrir une activité normale, par exemple quelques semaines de travail complètes. La sonde garde 30 jours au plus.

## Une sonde peut-elle couvrir plusieurs sites ?

Oui, si leurs serveurs DNS et leurs exporteurs peuvent la joindre. Le rapport ne sépare pas les sites. Utilisez une sonde par site pour les comparer.

## Une sonde peut-elle servir à plusieurs clients ?

Non. Une sonde contient un seul diagnostic. Utilisez un nouveau conteneur et un nouveau volume pour chaque organisation.

## Que se passe-t-il si la sonde s’arrête ?

La résolution de noms continue par votre résolveur habituel. Le diagnostic présente un trou pour cette période. Consultez [Si la sonde s’arrête](dns.md#if-the-probe-stops).

## Puis-je ajouter un service d’IA au catalogue ?

Non. Le catalogue fait partie de l’image et il est signé. Vous pouvez [transmettre les adresses inconnues](administration.md#help-improve-the-catalog) à Milvago.

## Voit-il le personnel en télétravail ?

Seulement si son DNS ou son trafic passe par votre réseau, par exemple avec un VPN qui utilise vos serveurs DNS.
