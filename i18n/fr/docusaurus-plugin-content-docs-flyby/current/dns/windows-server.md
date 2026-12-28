---
sidebar_position: 2
title: Windows Server
description: Créer des redirecteurs conditionnels vers la sonde avec PowerShell
---

# Windows Server

Le script crée un redirecteur conditionnel par domaine d’IA. Il utilise le module PowerShell `DnsServer`, installé avec le rôle Serveur DNS.

:::caution

Cette procédure suit le script et les commandes documentées par Microsoft. Elle n’a pas encore été testée sur un vrai serveur Windows Server. Lancez d’abord la simulation.

:::

## Ce que fait le script {/* #what-the-script-does */}

`flyby-dns-install.ps1` est un fichier texte : vous pouvez le lire avant de l’exécuter. La sonde y inscrit vos deux adresses et la liste des domaines au moment du téléchargement. Le script :

1. charge le module `DnsServer` et s’arrête s’il est absent ;
2. lit les zones qui existent déjà sur le serveur ;
3. crée le journal des zones, s’il n’existe pas ;
4. pour chaque domaine d’IA, et pour le domaine de test, crée un redirecteur conditionnel vers la sonde d’abord, puis vers votre résolveur habituel ;
5. inscrit chaque zone créée au journal, puis affiche le nombre de zones créées.

Pour chaque domaine, il exécute l’équivalent de :

```powershell
Add-DnsServerConditionalForwarderZone -Name 'claude.ai' -MasterServers @('192.0.2.10', '192.0.2.53')
```

Il s’arrête à la première erreur. Les zones déjà créées restent en place et dans le journal : corrigez la cause, puis relancez-le pour créer celles qui manquent.

**Ce qu’il ne fait pas.** Il ne modifie et ne supprime aucune zone existante, ni les redirecteurs généraux du serveur, ni les réglages réseau, ni le pare-feu. Il n’installe rien, ne crée aucune tâche planifiée et n’ouvre aucune connexion Internet.

**Après une mise à jour du catalogue,** le nouveau fichier ajoute seulement les domaines manquants. **Si l’adresse de la sonde ou du résolveur change,** [retirez](#remove) d’abord les zones avec l’ancien script de désinstallation : le script d’installation laisse les zones existantes inchangées.

## Installer

1. Téléchargez `flyby-dns-install.ps1` depuis la page **Configuration DNS** et copiez-le sur le serveur DNS.
2. Ouvrez PowerShell en tant qu’administrateur, dans le dossier qui contient le script.
3. Lancez la simulation. Elle liste les zones sans les créer :

   ```powershell
   .\flyby-dns-install.ps1 -WhatIf
   ```

4. Créez les zones :

   ```powershell
   .\flyby-dns-install.ps1
   ```

Si Windows refuse d’exécuter un script téléchargé, lisez-le, puis autorisez-le avec `Unblock-File .\flyby-dns-install.ps1`. Votre administrateur devra peut-être aussi modifier votre stratégie d’exécution.

### Options

| Option | Usage |
| --- | --- |
| `-WhatIf` | Simulation : rien ne change |
| `-ReplicationScope` | `None` (par défaut) crée les zones sur ce serveur uniquement. `Domain`, `Forest` et `Legacy` les répliquent dans Active Directory. |
| `-LogPath` | Emplacement du journal des zones. Par défaut, `flyby-dns-zones.log` à côté du script. |

Avec la réplication, lancez le script sur un seul serveur. Déclarez dans Flyby chaque serveur DNS qui reçoit les zones.

**Conservez le journal.** Le script de désinstallation en a besoin. Une zone qui existe déjà reste inchangée et n’est pas inscrite au journal.

## Vérifier

```powershell
Get-DnsServerZone | Where-Object ZoneType -eq 'Forwarder'
Resolve-DnsName flyby-test.milvago.ai -Server localhost
```

La vue d’ensemble affiche alors le test sous **Vérification de la configuration**.

## Retirer {/* #remove */}

Téléchargez `flyby-dns-uninstall.ps1` avec la même adresse de sonde, placez-le à côté du journal, puis exécutez :

```powershell
.\flyby-dns-uninstall.ps1 -WhatIf
.\flyby-dns-uninstall.ps1
```

Le script de désinstallation lit le journal et refuse un fichier qui n’est pas un journal Flyby. Pour chaque zone inscrite, il vérifie qu’elle est toujours un redirecteur conditionnel vers la sonde, puis la supprime. Il laisse toutes les autres zones inchangées et affiche un avertissement pour une zone inscrite qui a été modifiée. Il ne supprime pas le journal.
