---
sidebar_position: 2
title: Vue d’ensemble
description: Constats, niveaux de preuve, graphiques, entrées et alertes
---

# Vue d’ensemble

La vue d’ensemble montre ce qui a été trouvé sur 24 heures, 7 jours ou 30 jours. Elle se recharge toutes les 30 secondes.

![Vue d’ensemble, avec le constat, les alertes, les trois chiffres et les services détectés](/img/flyby/fr/overview.png)

Les captures d’écran montrent des données fictives issues d’une sonde qui fonctionne depuis peu.

## Le constat

Le titre donne le nombre de services d’IA non autorisés. La ligne en dessous le répartit par [niveau de preuve](#evidence-levels). Les services absents le premier jour de l’historique y sont aussi nommés.

Choisissez la période en haut à droite. **Générer le rapport** ouvre la page [Rapport](report.md).

## Les trois chiffres

![Volume envoyé, machines et contournement du DNS](/img/flyby/fr/overview-facts.png)

| Chiffre | Signification |
| --- | --- |
| **Envoyé vers les services non autorisés** | Le volume mesuré. La note indique pour combien de services il a pu être mesuré. |
| **Machines** | Le plus grand nombre de machines vues sur un même service. Ce n’est pas un total. |
| **Contournement du DNS** | Les connexions vers des résolveurs DNS chiffrés, qui évitent vos serveurs DNS |

## Services détectés

![Services détectés, avec leur niveau de preuve, leur activité, leur volume et les machines](/img/flyby/fr/overview-services.png)

Les services **À traiter** viennent en premier, puis les services **Autorisés**.

| Colonne | Signification |
| --- | --- |
| **Niveau de preuve** | Le niveau de preuve, sur tout l’historique gardé |
| **Activité** | Une case par heure ou par jour. La teinte est relative au propre pic du service : ne vous en servez pas pour comparer deux services. |
| **Résolutions** | Les résolutions réussies, une par minute au plus, et le nombre de jours |
| **Envoyé** | Le volume envoyé, puis reçu |
| **Machines** | Le nombre de machines, puis les connexions |

Utilisez **Autoriser** ou **Retirer** pour changer le statut d’un service. Consultez [Outils autorisés](tools.md).

### Niveaux de preuve {/* #evidence-levels */}

| Niveau | Signification |
| --- | --- |
| **Confirmé par le trafic** | Des connexions ont été mesurées vers des adresses utilisées uniquement par ce service, ou votre pare-feu a nommé le service dans son export de flux. |
| **Confirmé par résolution DNS** | Le service a été résolu pendant au moins 2 jours, ou au moins 3 fois, sans preuve par le trafic. Aucun volume n’est donné. |
| **Indice isolé** | Moins de résolutions que cela. |

Le niveau de preuve et la première trace portent sur tout l’historique gardé, quelle que soit la période choisie.

### Lire les valeurs

- **« — »** signifie qu’aucun volume n’a pu être attribué. Cela ne veut pas dire zéro.
- **Les résolutions** sont un minimum, car les caches DNS en masquent une partie.
- **Les machines** sont un minimum sur les 30 derniers jours. Le nombre affiché est le plus élevé atteint entre deux redémarrages de la sonde.
- **« au moins N »** signifie que certaines machines n’ont pas pu être comptées.
- **« non mesurable »** signifie que l’export a lieu après le NAT, que trop peu de flux sont arrivés pour le savoir, ou que le service n’a été vu que depuis des adresses IPv4 publiques. Un poste unique qui utilise l’IA peut aussi ressembler à du NAT.
- **Absent le premier jour de l’historique gardé** ne veut pas toujours dire nouveau. Une fois 30 jours gardés, une trace plus ancienne peut avoir été supprimée.

## Graphique d’activité

Choisissez une mesure au-dessus du graphique. L’heure ou le jour en cours est repéré, car il grossit encore.

![Graphique du volume envoyé vers les services d’IA](/img/flyby/fr/overview-chart-sent.png)

| Mesure | Montre |
| --- | --- |
| **Résolutions** | Les résolutions des services d’IA |
| **Volume envoyé** | Le volume mesuré envoyé vers les services d’IA |
| **Contournement** | Les connexions vers des résolveurs DNS chiffrés |
| **Flux** | Tous les flux reçus des exporteurs. Servez-vous-en pour vérifier qu’ils fonctionnent sans interruption. |
| **Hors catalogue** | Les requêtes DNS qui ne devraient pas atteindre la sonde. La valeur normale est zéro. |

## Entrées des dernières 24 heures {/* #inputs */}

Cette section vous indique si la sonde reçoit des données.

![Entrées, avec les compteurs DNS, la vérification de la configuration et une ligne par exporteur](/img/flyby/fr/overview-inputs.png)

| Élément | Signification |
| --- | --- |
| **Dernière requête d’un serveur DNS déclaré** | Si elle reste ancienne, vérifiez la [configuration DNS](dns.md). |
| **Vérification de la configuration** | L’heure du dernier test avec `flyby-test.milvago.ai` |
| **Paquets, Flux** | Ce que l’exporteur a envoyé |
| **Gardés** | Les flux qui concernent un service d’IA ou un contournement |
| **Gabarits** | Doit être au moins égal à 1. Sans gabarit, les flux ne peuvent pas être lus. |
| **Échantillonnage** | **aucun**, ou le taux, par exemple `1:100` |
| **Dernier passage, Derniers flux (heure)** | L’heure du dernier paquet et l’heure des derniers flux |

## Ce diagnostic

La dernière section montre l’organisation, l’identifiant du diagnostic, qui le réalise, la révision du catalogue et les outils autorisés. Le même identifiant figure dans le rapport.

## Alertes {/* #alerts */}

Les alertes apparaissent au-dessus des chiffres. Elles comptent pour le diagnostic : le rapport reprend celles qui affectent les mesures.

| Alerte | Que faire |
| --- | --- |
| Aucune requête DNS depuis plus de 6 heures | Vérifiez la [configuration DNS](dns.md) avec le domaine de test. |
| Requêtes hors catalogue | Vérifiez que vos serveurs DNS ne redirigent que les domaines d’IA. |
| Aucun résolveur amont ne répond | Vérifiez les résolveurs sur la page **Réseau** et le chemin depuis la sonde. |
| Aucun serveur DNS déclaré ou résolveur n’est utilisable | Vous avez saisi l’adresse de la sonde elle-même. Corrigez la page **Réseau**. |
| Aucun flux depuis plus de 6 heures | Vérifiez l’exporteur et le chemin réseau. |
| Export après traduction d’adresses | Déplacez l’export côté LAN, avant le NAT. |
| Enregistrements de flux perdus | Vérifiez le tampon de réception, la charge de l’hôte et le chemin réseau. Les volumes et les machines sont des minimums. |
| Interruptions de la numérotation des flux | Un exporteur a redémarré ou s’est tu. La quantité manquante n’est pas mesurable. |
| Datagrammes non décodés | Normal pendant quelques minutes après un redémarrage. Si cela continue, vérifiez le format et l’intervalle d’envoi des gabarits. |
| Petit tampon de réception | [Augmentez `net.core.rmem_max`](installation.md#prepare-the-host) sur l’hôte, puis redémarrez le conteneur. |
| Catalogue de plus de 30 jours | [Mettez à jour l’image de la sonde](administration.md#update-the-probe). |
| Domaines ajoutés par une mise à jour | Appliquez de nouveau la [configuration DNS](dns.md#after-a-catalog-update). |
| Moins de 256 Mio libres | Libérez de l’espace sur le volume. |
| Limite de machines atteinte | Les décomptes concernés sont des minimums. |
