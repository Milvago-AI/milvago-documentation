---
sidebar_position: 3
title: Installer la sonde
description: Prérequis, téléchargement et vérification de l’image, démarrage du conteneur
---

# Installer la sonde

## Prérequis

- Un hôte Linux, amd64 ou arm64, avec Docker ou un moteur compatible.
- 2 vCPU, 4 Go de RAM et 20 Go de disque.
- Un disque local pour le volume de données. N’utilisez ni NFS, ni SMB, ni un autre système de fichiers réseau.
- Un compte GitHub auquel Milvago a donné accès à l’image, et un [jeton d’accès personnel classique](https://docs.github.com/fr/packages/working-with-a-github-packages-registry/working-with-the-container-registry#authenticating-with-a-personal-access-token-classic) limité à `read:packages`.
- Un accès HTTPS depuis l’hôte vers `ghcr.io` et `pkg-containers.githubusercontent.com`, pour télécharger l’image.
- [cosign](https://docs.sigstore.dev/cosign/system_config/installation/), pour vérifier l’image.

### Ports

| Port | Protocole | Usage | À autoriser depuis |
| --- | --- | --- | --- |
| 53 | UDP et TCP | Relais DNS | Vos serveurs DNS déclarés |
| 2055 | UDP | NetFlow v9 | Vos exporteurs déclarés |
| 4739 | UDP | IPFIX | Vos exporteurs déclarés |
| 8443 | TCP | Interface web (HTTPS) | Réseaux d’administration uniquement |

La sonde doit pouvoir joindre les résolveurs DNS que vous déclarez. Elle n’a besoin d’aucun autre accès sortant.

Placez la sonde sur un segment d’administration. Le DNS et les exports de flux sur UDP ne sont pas authentifiés : filtrez les adresses sources usurpées entre les postes, les exporteurs et la sonde. N’exposez jamais l’interface sur Internet.

## Préparer l’hôte {/* #prepare-the-host */}

Si vous prévoyez d’exporter des flux, autorisez un tampon de réception UDP plus grand. La valeur par défaut de Linux peut perdre des données à fort débit.

```bash
echo 'net.core.rmem_max=33554432' | sudo tee /etc/sysctl.d/90-flyby.conf
sudo sysctl --system
```

Configurez la rotation des journaux et une limite de taille dans votre moteur de conteneurs.

## Télécharger l’image {/* #download-the-image */}

L’image est privée. Demandez l’accès à Milvago : il est accordé à un compte GitHub. La version actuelle est `1.0.0`, pour amd64 et arm64.

En téléchargeant l’image, vous acceptez la [licence](license.md). Elle permet un usage gratuit dans votre organisation et pour vos clients.

Connectez-vous au registre. Saisissez le jeton quand Docker demande le mot de passe :

```bash
docker login ghcr.io -u <compte-github>
```

Téléchargez ensuite l’image :

```bash
docker pull ghcr.io/milvago-ai/milvago-flyby:1.0.0
```

Conservez le numéro de version dans toutes les commandes. Il n’existe pas d’étiquette `latest` : vous choisissez quand changer de version.

## Vérifier l’image {/* #verify-the-image */}

Téléchargez la clé publique de signature de Milvago depuis ce site, puis contrôlez la signature :

```bash
curl -fsSLO https://docs.milvago.ai/flyby-cosign.pub
cosign verify --key flyby-cosign.pub --private-infrastructure \
  ghcr.io/milvago-ai/milvago-flyby:1.0.0
```

Le résultat doit contenir cette empreinte, qui identifie la version `1.0.0` :

```text
sha256:8894ac82d4168394b81c86d38f15d69eb6c3cf20aefd46e374de98fdb93787ab
```

Le SHA-256 du fichier de clé est `9f8d3b934e9362320c8a5bdfd13037927352fd16ced43fc6abe00057da923894`.

`--private-infrastructure` est nécessaire, car la signature n’est pas inscrite dans le journal public Sigstore. Ne démarrez pas l’image si la vérification échoue.

## Démarrer le conteneur

```bash
docker volume create flyby-data
docker run -d --name flyby --restart unless-stopped \
  --read-only --cap-drop ALL --cap-add NET_BIND_SERVICE \
  --security-opt no-new-privileges --memory 4g \
  -v flyby-data:/data \
  -p 53:53/udp -p 53:53/tcp \
  -p 2055:2055/udp -p 4739:4739/udp -p 8443:8443/tcp \
  ghcr.io/milvago-ai/milvago-flyby:1.0.0
docker logs flyby
```

Conservez ces options : la [référence](reference.md#container-options) explique chacune d’elles. La sonde refuse de s’exécuter en root et ne peut pas démarrer sans `NET_BIND_SERVICE`. Utilisez une seule sonde par volume de données.

La sonde est prête au bout de quelques secondes. Le journal affiche alors deux valeurs dont vous aurez besoin ensuite :

```json
{"level":"INFO","msg":"interface certificate","sha256":"<fingerprint>"}
{"level":"INFO","msg":"setup token for the first-start assistant","token":"<token>"}
```

Le jeton ne sert qu’une fois. Tant que vous ne l’avez pas utilisé, limitez les personnes qui peuvent lire le journal du conteneur.

## Ouvrir l’interface

1. Ouvrez `https://<probe-address>:8443` depuis un réseau d’administration.
2. Le navigateur vous avertit à propos du certificat auto-signé. Comparez son empreinte SHA-256 avec celle du journal avant de l’accepter.
3. Passez à l’[assistant de premier démarrage](first-start.md).

Si le conteneur ne démarre pas, consultez [Dépannage](troubleshooting.md#the-container-does-not-start).
