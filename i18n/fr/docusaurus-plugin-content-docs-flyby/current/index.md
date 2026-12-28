---
sidebar_position: 1
slug: /
title: Milvago Flyby
description: Diagnostic réseau du Shadow AI, sans agent
---

# Milvago Flyby

Milvago Flyby est une sonde réseau gratuite qui montre quels services d’IA sont utilisés sur un réseau sans l’accord de l’organisation. Elle n’a besoin d’aucun agent sur les postes. Un partenaire informatique peut la déployer pour un client, ou l’organisation peut l’exploiter elle-même.

La sonde collecte aussi longtemps que vous la laissez tourner et conserve les 30 derniers jours d’historique. Vous pouvez générer un rapport à tout moment, en HTML ou en PDF, en anglais, en français, en espagnol ou en portugais du Brésil.

![Vue d’ensemble de Milvago Flyby](/img/flyby/fr/overview.png)

## Fonctionnement

La sonde lit deux sources :

| Source | Ce que vous configurez | Ce qu’elle montre |
| --- | --- | --- |
| **DNS** | Vos serveurs DNS redirigent vers la sonde uniquement les domaines des services d’IA connus | Quels services sont résolus |
| **Flux réseau** | Vos pare-feu ou routeurs exportent du NetFlow v9 ou de l’IPFIX vers la sonde | Le volume mesuré, les connexions et les machines, quand ils peuvent être attribués à un service |

La sonde renvoie les réponses DNS sans les modifier. Elle ne bloque rien et ne redirige rien. Ses seules connexions sortantes vont vers les résolveurs DNS que vous déclarez.

Vous pouvez commencer avec le DNS seul. Ajoutez l’export de flux pour mesurer le trafic.

## Ce qu’elle ne montre pas {/* #what-it-does-not-show */}

- qui a utilisé un service, ni ce qui a été envoyé ;
- si un compte est professionnel ou personnel ;
- le personnel hors du réseau, ou dont le DNS ne passe pas par vos serveurs ;
- les services absents du [catalogue](catalog.md) ;
- le volume envoyé aux services sur infrastructure mutualisée, sauf si votre pare-feu nomme l’application ou l’hôte.

Un service détecté n’est pas une preuve d’usage. Un service non détecté peut tout de même être utilisé.

## Flyby ou Milvago AI

| | Milvago Flyby | Milvago AI |
| --- | --- | --- |
| Objectif | Diagnostiquer l’usage de l’IA depuis le réseau | Surveiller et encadrer l’usage de l’IA |
| Installation | Un conteneur et une configuration réseau | Un serveur, avec un agent et une extension de navigateur sur les appareils |
| Niveau de détail | Services, preuves, volume et nombre minimal de machines | Appareils, utilisateurs, applications et conversations, selon vos réglages de confidentialité et votre édition |
| Contrôle | Aucun | Règles d’usage signées, appliquées sur les appareils |

Après un diagnostic, utilisez [Milvago AI](/docs/) pour agir sur ce que vous avez trouvé.

## Étapes

Pour un premier essai, suivez le [démarrage rapide](quick-start.md). Pour un déploiement complet :

1. [Installez la sonde](installation.md).
2. [Suivez l’assistant de premier démarrage](first-start.md).
3. [Redirigez les domaines d’IA depuis vos serveurs DNS](dns.md).
4. [Exportez les flux réseau](flow-export/index.md), si vous voulez mesurer le trafic.
5. [Lisez la vue d’ensemble](overview.md), puis [générez le rapport](report.md).
6. [Désinstallez](uninstall.md) à la fin du diagnostic.

Avant de commencer, lisez la [page sur la confidentialité](privacy.md) et informez le personnel comme le droit local l’exige.
