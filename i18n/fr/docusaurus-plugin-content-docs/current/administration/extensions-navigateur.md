---
sidebar_position: 9
title: Bloquer les extensions IA du navigateur
tags: [Enterprise]
---

# Bloquer les extensions IA du navigateur

Dans **Administration → Shadow AI → Extensions navigateur**, les cartes **Extensions à bloquer** permet de désactiver les extensions officielles Claude et ChatGPT ciblées. La permission `policy.manage` est nécessaire.

1. Activer **Bloquer Claude in Chrome**, **Bloquer ChatGPT dans le navigateur**, ou les deux.
2. Cliquer sur **Enregistrer les changements**.
3. Attendre la synchronisation du poste approuvé et l’actualisation des politiques machine par le navigateur. Redémarrer le navigateur si nécessaire.
4. Consulter **Suivi des postes**. Examiner les rapports absents, anciens ou en erreur avant de considérer le poste protégé.

Les deux réglages sont désactivés par défaut. Le blocage vise aussi une extension installée **avant Milvago Enterprise** : elle doit devenir inutilisable, et une nouvelle installation doit être refusée après prise en compte de la politique. Le contrôle ne dépend pas du chargement de l’extension Milvago.

## Comprendre le suivi des postes

Le tableau présente l’extension et le navigateur, l’état et la **Marche à suivre**. **Agent à vérifier** signifie que sa prise en charge n’a pas été signalée ; cela ne prouve aucun blocage dans le navigateur. Reconstruire l’application web ne met pas à jour l’agent du poste. Installez ou réparez l’agent Enterprise à jour avec le service **Milvago Native Collector**.

Les **Détails techniques** contiennent la révision signalée, la révision attendue et le code de diagnostic. Sans rapport, la révision apparaît **Non signalé**, au lieu de zéro. Il s’agit des révisions de configuration, pas des versions d’extension. Le suivi s’actualise toutes les 30 secondes et porte uniquement sur les règles enregistrées. En mode agrégé, seuls des comptes sont affichés, sans noms de postes ni détails techniques.

Le retour des postes est paginé : utilisez **Suivant** et **Précédent** pour consulter les autres postes de l’organisation, du groupe ou du poste sélectionné. Les compteurs agrégés couvrent tout le périmètre sélectionné, au-delà de la page affichée.

## Cibles exactes et navigateurs

| Réglage | Extension officielle | Identifiant Chromium |
| --- | --- | --- |
| Claude | Claude in Chrome | `fcoeoabgfenejglbffodgkkbkcdhcgfn` |
| ChatGPT | ChatGPT, publiée par OpenAI | `hehggadaopoacecdllhhajmbjkdcmajg` |

La cible ChatGPT est l’extension de contrôle du navigateur. ChatGPT search et les extensions tierces homonymes sont hors catalogue.

Les politiques machine couvrent Chrome, Edge, Chromium, Brave, Vivaldi et Arc sur leurs plateformes Windows/Linux disponibles. Arc n’est pas pris en charge sous Linux. La qualification dépend du navigateur et de ses sources de politiques ; **Politique écrite** ne prouve pas le blocage dans le navigateur.

Firefox signale **Non applicable — aucune cible officielle**. Aucun équivalent Firefox officiel des deux cibles n’a été vérifié. Son panneau d’IA intégré reste hors périmètre. Le moteur de fusion des politiques Firefox est conservé pour de futures cibles vérifiées.

## Organisation, groupe et poste

Utiliser la même rubrique **Extensions navigateur** dans **Parc → Groupes** ou dans la politique du poste. La priorité est **poste > groupe > organisation**, avec héritage éventuel depuis l’organisation parente.

La section **Extensions navigateur** est héritée entièrement. Décocher son héritage pour définir les deux réglages localement ; le recocher pour suivre le niveau supérieur. Une dérogation de poste peut donc autoriser une extension bloquée par son groupe. Voir [Héritage de configuration](../introduction/heritage-configuration.md).

## États, déblocage et diagnostic

- **Politique écrite** : réglages machine écrits puis relus ; cela ne confirme pas que chaque profil les a pris en compte.
- **En attente** : le rapport porte une ancienne révision effective.
- **Agent à vérifier** : le poste n’a pas signalé la prise en charge du nouveau composant.
- **Indisponible** : écriture en échec, conflit ou rapport récent absent. Consulter le motif et la page des politiques du navigateur.
- **Non applicable** : blocage désactivé, aucune cible officielle ou plateforme non prise en charge.

Le service privilégié **Milvago Native Collector** applique une politique signée liée au poste. L’agent conserve ses privilèges actuels. Une panne réseau ne lève pas automatiquement un blocage adopté. Désactiver la collecte ne désactive pas ce contrôle.

Pour débloquer, désactiver le réglage concerné et enregistrer au niveau effectif. Milvago restaure ses anciennes entrées sans écraser les modifications administratives ultérieures. Une restriction GPO, MDM ou cloud du navigateur peut subsister. Sous Linux, plusieurs documents `ExtensionSettings` concurrents entraînent un signalement de conflit.

Pour retirer le collecteur natif Enterprise sous Linux, lancer `sudo python3 uninstall-native.py` depuis le paquet avant d’effacer ses fichiers. Cela arrête aussi la collecte native et restaure les entrées de politiques navigateur du collecteur ; un conflit non résolu empêche un retrait silencieux. Pour modifier uniquement le blocage des extensions, utiliser les interrupteurs. Sous Windows, l’installeur réalise la compensation lors du retrait.

Un administrateur local ou root peut modifier les politiques ou arrêter les services. Le contrôle ne prétend pas couvrir ce cas, les identités d’extensions inconnues ou les distributions de navigateurs non qualifiées.

Le contrôle des extensions est intégré au collecteur natif Enterprise existant : **Milvago Native Collector** sous Windows et **milvago-collector.service** sous Linux. Aucun service de politiques navigateur supplémentaire n’est installé. La mise à jour d’une ancienne installation avec un composant séparé arrête et retire celui-ci, en conservant le journal protégé et les restrictions adoptées.
