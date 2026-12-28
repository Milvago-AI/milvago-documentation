---
sidebar_position: 3
title: Désinstaller
description: Retirer la sonde sans interrompre la résolution de noms
---

# Désinstaller

Suivez cet ordre. Arrêter la sonde en premier peut ralentir les domaines d’IA sur votre réseau.

1. **Enregistrez les rapports.** Téléchargez ceux dont vous avez besoin. Les rapports conservés sont supprimés avec le volume.
2. **Retirez la configuration DNS** de chaque serveur : [Windows Server](dns/windows-server.md#remove), [BIND](dns/bind.md#remove), [Unbound](dns/unbound.md#remove) ou [dnsmasq](dns/dnsmasq.md#remove).
3. **Vérifiez** qu’un domaine d’IA se résout toujours depuis un poste. Dans la vue d’ensemble, **Dernière requête d’un serveur DNS déclaré** doit cesser de changer.
4. **Désactivez les exports de flux** vers la sonde sur chaque pare-feu ou routeur.
5. **Purgez les données** si votre politique l’exige, depuis la [page Cycle de vie](lifecycle.md#purge).
6. **Supprimez le conteneur et son volume.** Cela efface toutes les données restantes, y compris les rapports conservés :

   ```bash
   docker stop flyby
   docker rm flyby
   docker volume rm flyby-data
   ```

7. **Nettoyez l’hôte** : supprimez `/etc/sysctl.d/90-flyby.conf`, les règles de pare-feu ouvertes pour la sonde et, si vous n’en avez plus besoin, l’image.
