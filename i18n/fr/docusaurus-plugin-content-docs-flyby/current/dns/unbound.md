---
sidebar_position: 4
title: Unbound
description: Rediriger les domaines d’IA vers la sonde avec Unbound
---

# Unbound

## Installer

1. Téléchargez `flyby-unbound.conf` depuis la page **Configuration DNS** et copiez-le sur le serveur, par exemple dans `/etc/unbound/`.
2. Incluez-le à la fin de `unbound.conf` :

   ```
   include: "/etc/unbound/flyby-unbound.conf"
   ```

3. Vérifiez la configuration, puis redémarrez le service :

   ```bash
   sudo unbound-checkconf
   sudo systemctl restart unbound
   ```

Le fichier contient une zone de redirection par domaine d’IA :

```
forward-zone:
	name: "claude.ai"
	forward-addr: 192.0.2.10
	forward-addr: 192.0.2.53
```

## Vérifier

```bash
dig @localhost flyby-test.milvago.ai
```

Unbound choisit entre les deux adresses selon le temps de réponse. Si la vue d’ensemble n’affiche pas le test, attendez que la réponse sorte du cache, puis réessayez.

## Retirer {/* #remove */}

Supprimez la ligne `include`, exécutez `unbound-checkconf`, puis redémarrez le service. Vous pouvez ensuite supprimer le fichier.
