---
sidebar_position: 1
title: Configurer le DNS
description: Rediriger les domaines des services d’IA vers la sonde
---

# Configurer le DNS

Vos serveurs DNS redirigent vers la sonde uniquement les domaines des services d’IA connus. La sonde vient en premier dans la liste et votre résolveur habituel en second. Tous les autres noms conservent leur chemin actuel.

## Télécharger la configuration

1. Dans Flyby, ouvrez **Configuration DNS**.
2. Saisissez l’adresse de la sonde, telle que vos serveurs DNS l’atteignent, et l’adresse de votre résolveur habituel. Les deux doivent être différentes.
3. Choisissez le fichier correspondant à votre serveur DNS, puis sélectionnez **Télécharger**.

![Page Configuration DNS](/img/flyby/fr/dns.png)

Ce que vous saisissez sur cette page n’est pas enregistré.

## L’appliquer

| Serveur DNS | Fichiers | Guide |
| --- | --- | --- |
| Windows Server | `flyby-dns-install.ps1`, `flyby-dns-uninstall.ps1` | [Windows Server](dns/windows-server.md) |
| BIND | `flyby-bind.conf` | [BIND](dns/bind.md) |
| Unbound | `flyby-unbound.conf` | [Unbound](dns/unbound.md) |
| dnsmasq | `flyby-dnsmasq.conf` | [dnsmasq](dns/dnsmasq.md) |

Essayez la configuration sur un serveur DNS avant de l’appliquer aux autres. Chaque serveur doit être déclaré sur la page **Réseau**.

## Comment les serveurs choisissent entre la sonde et votre résolveur

Windows Server interroge la sonde en premier. BIND, Unbound et dnsmasq choisissent selon le temps de réponse : si votre résolveur habituel répond plus vite, la plupart des requêtes peuvent éviter la sonde. Les services sont tout de même détectés avec le temps, mais le nombre de résolutions est inférieur à la réalité.

## Vérifier le fonctionnement {/* #check-that-it-works */}

Depuis un poste, exécutez :

```bash
nslookup flyby-test.milvago.ai
```

La vue d’ensemble indique alors quand le domaine de test a été résolu, sous **Vérification de la configuration**. Le test ne compte jamais comme un usage d’IA.

Avec BIND, Unbound ou dnsmasq, un test unique peut partir vers le résolveur habituel. Attendez que la réponse sorte du cache, puis recommencez.

## Après une mise à jour du catalogue {/* #after-a-catalog-update */}

Une nouvelle image de la sonde peut ajouter des domaines. Quand la vue d’ensemble affiche une alerte sur des domaines ajoutés, téléchargez de nouveau le fichier et appliquez-le sur chaque serveur DNS.

## Si la sonde s’arrête {/* #if-the-probe-stops */}

Votre résolveur habituel répond en second : la résolution de noms continue. Le diagnostic ne voit pas les requêtes traitées pendant ce temps.

Avec dnsmasq, les domaines d’IA peuvent échouer pendant environ 20 secondes avant qu’il n’utilise le résolveur habituel. Consultez [dnsmasq](dns/dnsmasq.md#if-the-probe-stops).

## Retirer la configuration {/* #remove-the-configuration */}

Retirez-la de chaque serveur DNS **avant** d’arrêter définitivement la sonde. Chaque guide donne les étapes. Pour tout retirer, suivez [Désinstaller](uninstall.md).
