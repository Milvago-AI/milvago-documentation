---
sidebar_position: 3
title: BIND
description: Rediriger les domaines d’IA vers la sonde avec BIND
---

# BIND

## Installer

1. Téléchargez `flyby-bind.conf` depuis la page **Configuration DNS** et copiez-le sur le serveur, par exemple dans `/etc/bind/`.
2. Incluez-le à la fin de `named.conf`, ou du fichier de configuration locale de votre distribution :

   ```
   include "/etc/bind/flyby-bind.conf";
   ```

   Si vous utilisez des vues, incluez-le dans la vue qui sert les postes.

3. Vérifiez la configuration, puis rechargez-la :

   ```bash
   sudo named-checkconf
   sudo rndc reconfig
   ```

Le fichier contient une zone de redirection par domaine d’IA :

```
zone "claude.ai" {
	type forward;
	forward only;
	forwarders { 192.0.2.10; 192.0.2.53; };
};
```

## Vérifier

```bash
dig @localhost flyby-test.milvago.ai
```

BIND choisit entre les deux adresses selon le temps de réponse. Si la vue d’ensemble n’affiche pas le test, attendez que la réponse sorte du cache, puis réessayez.

## Retirer {/* #remove */}

Supprimez la ligne `include`, exécutez `named-checkconf`, puis `rndc reconfig`. Vous pouvez ensuite supprimer le fichier.
