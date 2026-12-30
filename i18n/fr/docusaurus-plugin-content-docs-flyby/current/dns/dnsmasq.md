---
sidebar_position: 5
title: dnsmasq
description: Rediriger les domaines d’IA vers la sonde avec dnsmasq
---

# dnsmasq

## Installer

1. Téléchargez `flyby-dnsmasq.conf` depuis la page **Configuration DNS** et copiez-le dans `/etc/dnsmasq.d/`.
2. Vérifiez que `dnsmasq.conf` lit ce dossier, avec une ligne `conf-dir`.
3. Vérifiez la configuration, puis redémarrez le service. Un rechargement ne suffit pas.

   ```bash
   sudo dnsmasq --test
   sudo systemctl restart dnsmasq
   ```

Le fichier contient deux lignes par domaine d’IA :

```
server=/claude.ai/192.0.2.10
server=/claude.ai/192.0.2.53
```

## Vérifier

```bash
dig @localhost flyby-test.milvago.ai
```

dnsmasq choisit entre les deux adresses selon le temps de réponse. Si la vue d’ensemble n’affiche pas le test, attendez que la réponse sorte du cache, puis réessayez.

## Si la sonde s’arrête {/* #if-the-probe-stops */}

dnsmasq peut continuer d’envoyer les domaines d’IA à la sonde pendant environ 20 secondes avant d’utiliser le résolveur habituel. Pendant ce temps, les services d’IA peuvent ne pas s’ouvrir.

L’option `all-servers` l’évite en interrogeant tous les serveurs à la fois. Elle s’applique à tous les domaines de ce serveur : le fichier ne la définit donc pas.

## Retirer {/* #remove */}

Supprimez le fichier de `/etc/dnsmasq.d/`, puis redémarrez le service.
