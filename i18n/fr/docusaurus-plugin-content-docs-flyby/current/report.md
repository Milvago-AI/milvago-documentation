---
sidebar_position: 4
title: Rapport
description: Prévisualiser, télécharger, conserver et présenter le rapport de diagnostic
---

# Rapport

Le rapport couvre l’historique gardé, 30 jours au plus, jusqu’au moment où vous le générez. La sonde le crée localement, sans connexion Internet.

![Page Rapport, avec la langue et le format](/img/flyby/fr/report.png)

## Générer

1. Ouvrez **Rapport**.
2. Choisissez la langue et le format, HTML ou PDF.
3. Sélectionnez **Aperçu** pour l’ouvrir dans le navigateur, ou **Télécharger**.

La version HTML tient en un seul fichier que vous pouvez ouvrir hors connexion. Pour en conserver une copie sur la sonde, utilisez [Conserver un rapport](lifecycle.md#keep-a-report).

## Contenu du rapport

![Première page d’un rapport réalisé par un partenaire](/img/flyby/fr/report-cover.png)

| Section | Contenu |
| --- | --- |
| Page de garde | Organisation, auteur du diagnostic, période et identifiant. Le logo d’un partenaire apparaît en haut. |
| 1. Synthèse | Nombre de services par niveau de preuve, volume, machines et contournement |
| 2. Services non autorisés détectés | Preuves, jours, résolutions, volume et machines pour chaque service |
| 3. Services autorisés observés | Les mêmes informations pour les services autorisés |
| 4. Nouveaux services apparus pendant la période | Les services vus pour la première fois après le premier jour de la période |
| 5. Contournement du DNS d’entreprise | Les résolveurs DNS chiffrés contactés |
| 6. Méthodologie et niveaux de preuve | Comment les niveaux de preuve sont décidés |
| 7. Ce que ce diagnostic ne voit pas | Les limites à énoncer quand vous présentez les résultats |
| 8. Prochaines étapes | Le contact pour échanger sur les résultats |
| 9. Annexes techniques | Seuils, révision du catalogue, exporteurs, alertes et empreinte |

Le rapport ne contient aucune adresse interne : les exporteurs apparaissent sous « Exporteur 1 », « Exporteur 2 ».

L’empreinte est une valeur SHA-256 du contenu. Les versions HTML et PDF des mêmes données, dans la même langue, ont la même.

## Présenter les résultats

- Dites quels services ont été **confirmés par le trafic** et lesquels uniquement par le **DNS**.
- Présentez les nombres de machines et les résolutions comme des minimums.
- Signalez toute alerte qui a affecté les mesures.
- Précisez ce que le [diagnostic ne montre pas](index.md#what-it-does-not-show). Le réseau ne permet pas de distinguer un compte professionnel d’un compte personnel.
- Ne présentez pas l’absence d’un service comme la preuve qu’il n’est pas utilisé.
