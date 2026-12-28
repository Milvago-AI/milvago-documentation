---
sidebar_position: 2
title: Démarrage rapide
description: D’un hôte vide au premier service détecté
---

# Démarrage rapide

Cette page vous mène d’un hôte Linux vide au premier service d’IA détecté. Elle utilise le DNS seul. Vous pourrez ajouter les flux réseau plus tard.

Il vous faut un hôte Linux avec Docker, la référence de l’image fournie par Milvago et un accès administrateur à un serveur DNS.

Dans les exemples, la sonde est `192.0.2.10`, votre serveur DNS est `192.0.2.21` et votre résolveur habituel est `192.0.2.53`.

## 1. Démarrer la sonde

[Vérifiez l’image](installation.md#verify-the-image), puis démarrez-la :

```bash
docker volume create flyby-data
docker run -d --name flyby --restart unless-stopped \
  --read-only --cap-drop ALL --cap-add NET_BIND_SERVICE \
  --security-opt no-new-privileges --memory 4g \
  -v flyby-data:/data \
  -p 53:53/udp -p 53:53/tcp \
  -p 2055:2055/udp -p 4739:4739/udp -p 8443:8443/tcp \
  <image>@sha256:<digest>
docker logs flyby
```

La sonde est prête au bout de quelques secondes. Le journal affiche alors l’empreinte du certificat et le jeton d’installation.

## 2. Suivre l’assistant

Ouvrez `https://192.0.2.10:8443`, vérifiez l’empreinte du certificat, puis suivez les [six étapes](first-start.md).

![Première étape de l’assistant, avec le jeton d’installation et le compte administrateur](/img/flyby/fr/setup-administrator.png)

À l’étape **Réseau**, saisissez `192.0.2.21` comme serveur DNS et `192.0.2.53` comme résolveur amont.

## 3. Configurer votre serveur DNS

Ouvrez **Configuration DNS**, saisissez l’adresse de la sonde et votre résolveur habituel, puis téléchargez le fichier correspondant à votre serveur. Appliquez-le avec le guide pour [Windows Server](dns/windows-server.md), [BIND](dns/bind.md), [Unbound](dns/unbound.md) ou [dnsmasq](dns/dnsmasq.md).

![Page Configuration DNS, avec l’adresse de la sonde, le résolveur habituel et le fichier à télécharger](/img/flyby/fr/dns.png)

## 4. Vérifier le chemin

Depuis un poste qui utilise ce serveur DNS :

```bash
nslookup flyby-test.milvago.ai
```

Dans la vue d’ensemble, **Vérification de la configuration** indique l’heure du test.

## 5. Voir les premiers services

Ouvrez un service d’IA depuis le même poste, puis rechargez la vue d’ensemble. Le service apparaît comme **Indice isolé**, puis comme **Confirmé par résolution DNS** une fois qu’il a été résolu assez souvent.

![Vue d’ensemble d’une sonde qui vient de démarrer, avec les services détectés](/img/flyby/fr/overview.png)

## Ensuite

- [Exportez les flux réseau](flow-export/index.md) pour mesurer le volume et compter les machines.
- [Lisez la vue d’ensemble](overview.md) pour interpréter les chiffres.
- [Générez le rapport](report.md).
