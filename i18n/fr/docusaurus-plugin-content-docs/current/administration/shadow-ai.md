---
sidebar_position: 3
title: Shadow AI
---

# Shadow AI

**Données et protection** regroupe collecte, inscription et gestion avant **Accès aux outils IA**. Changer de rubrique conserve le brouillon en cours.

## Accéder à l’écran

Ouvrez **Administration → Shadow AI** avec `policy.read` ; les modifications exigent `policy.manage`. Choisissez une rubrique, modifiez les champs puis cliquez sur **Enregistrer les changements**. Changer de rubrique conserve le brouillon ; l’enregistrement applique toutes ses modifications. La découverte des plateformes possède son propre enregistrement.

Cet écran gère l’enrôlement, la collecte et l’accès aux services IA. Les expressions protégées, fichiers, masquages, remplacements se configurent dans [Data Loss Prevention](data-loss-prevention.md).

Les politiques enregistrées sont signées et révisées. Les installations reçoivent la nouvelle révision à la synchronisation ; configuration enregistrée et disponibilité effective des composants restent distinctes.

## Les sections

| Groupe | Rubrique | Rôle |
| --- | --- | --- |
| **Données et protection** | **Enrôlement & collecte** | Quels postes peuvent transmettre, et ce qui est collecté |
| | **Sensibilité des usages** (Enterprise) | Quelles données détectées rendent un usage sensible |
| | **Plateformes IA** | Plateformes nommées dans Découverte et, en Enterprise, blocage de plateformes |
| | **Gouvernance IA** | [Autorisations par poste](ai-governance.md) ; exige `governance.read` |
| **Accès aux outils IA** | **Sites web** | Observer, bloquer ou rediriger les services couverts |
| | **Applications installées** (Enterprise) | Observer ou filtrer les applications IA natives |
| | **Extensions navigateur** (Enterprise) | [Bloquer les extensions IA du navigateur](extensions-navigateur.md) |
| | **Contrôle des modèles** (Enterprise) | Autoriser ou interdire des modèles |

Pour choisir entre ces contrôles, voir [Contrôler l'accès à l'IA](controle-acces-ia.md).

## Enrôlement & collecte

### Approbation des postes

« Choisissez comment une nouvelle installation obtient le droit de transmettre. » Trois modes :

- **Approbation manuelle** — chaque poste installé apparaît en attente et ne transmet rien avant approbation dans Postes.
- **Approbation automatique** — le poste transmet dès son inscription.
- **Selon le réseau et le domaine** — une liste de règles, jusqu'à 50 (**Ajouter une règle** / **Supprimer la règle**). Chaque règle porte un **Réseau (CIDR)** obligatoire et un **Domaine de la machine (facultatif)**. Un poste est approuvé automatiquement quand son adresse de connexion, telle que le serveur la constate, se trouve dans le réseau d'une règle et, si la règle nomme un domaine, que la machine a déclaré ce domaine à l'inscription.

  Une requête reçue derrière un mandataire inverse, une Ingress ou une Gateway — reconnaissable à un en-tête `Forwarded`, `X-Forwarded-For` ou `X-Real-IP` — n'est jamais approuvée par le réseau : le poste attend une approbation manuelle dans Postes. Derrière un tel intermédiaire, utilisez plutôt l'approbation manuelle ou l'approbation automatique.

  Les domaines déclarés : domaine DNS Active Directory (Windows joint à un AD), identifiant de tenant Entra ID (Windows joint à Entra) et royaume Kerberos Linux (`realm join`, `default_realm` de `/etc/krb5.conf`). La comparaison est exacte et insensible à la casse, sans correspondance partielle ni de suffixe.

  Un domaine n'approuve jamais seul : une règle exige toujours un CIDR, car le domaine est déclaré par la machine elle-même et le serveur ne peut pas le vérifier — quelqu'un disposant de l'installateur de l'organisation sur une machine hors du parc pourrait déclarer n'importe quel domaine. Les règles écrites avant cette version (simple liste de réseaux) continuent de fonctionner comme des règles sans domaine. Les agents antérieurs à la version 0.5.45 ne déclarent aucun domaine : seules les règles sans domaine peuvent les approuver.

Cette section n'existe qu'au niveau de l'organisation : ni un groupe, ni un poste ne redéfinit l'enrôlement.

### Collecte navigateur

- **Activer la collecte** — les usages dans le navigateur. Les postes cessent de collecter dès qu’ils reçoivent la politique mise à jour.
- **Conserver le texte des requêtes et réponses** — « Désactivé par défaut. L'activation exige un second facteur vérifié à l'instant, jamais une clé d'API. La lecture nécessite une autorisation distincte. » La console redirige alors vers la vérification du second facteur et rejoue le changement au retour. La conservation des textes est bornée par « Conservation des textes (jours) », de 1 à 1095. Désactiver le contenu arrête les nouvelles collectes et retire les textes en attente au prochain rafraîchissement de politique ; il ne supprime pas les métadonnées déjà reçues.
- **Conserver les noms des fichiers transmis** — « Les noms seuls, jamais le contenu. » Ils sont relevés là où un fichier entre réellement dans le composeur — sélection, dépôt, collage ; un fichier ajouté par un chemin que la page n'expose pas reste invisible.
- **Valeurs réaffichées dans les réponses IA (heures)** — quand une règle masque une valeur avant l'envoi, l'IA reçoit un libellé comme `[IBAN]`. Une fois sa réponse terminée, la personne revoit sa propre valeur à la place du libellé, surlignée. Au survol, une bulle explique que Milvago a sécurisé l'information et propose **Copier la valeur**. La valeur reste dans la mémoire du navigateur, 24 heures au plus, et disparaît à sa fermeture ; elle n'est jamais envoyée à l'IA ni à Milvago. Réglez une durée plus courte, ou 0 pour désactiver cet affichage. Ce réglage suit l'héritage habituel : organisation, groupe, puis poste. Le bouton de copie du site copie toujours le libellé.

La conservation des textes est calculée depuis la date de l’événement. Un événement reçu en retard peut donc être accepté comme métadonnée alors que son texte a déjà expiré.

Si vous désactivez la collecte navigateur pendant qu’un poste est hors ligne, son premier envoi à la reconnexion peut encore contenir du texte ou des noms de fichiers autorisés par l’ancienne politique. Si la collecte est toujours suspendue, le serveur refuse ce lot. L’agent efface alors le texte et les noms de fichiers de sa file d’attente. À la réactivation de la collecte, il peut transmettre les métadonnées restantes avec le même enrôlement. La reprise de la collecte ne restaure ni le texte ni les noms effacés.

Pour suspendre aussi la transmission des événements DLP, ouvrez **Data Loss Prevention**, décochez **Journaliser les décisions DLP**, puis cliquez sur **Enregistrer la politique**. Les limites de la file sont décrites dans [Configuration de l’agent](../avance/agent-configuration.md).

La description de section porte la limite d'édition : « Community associe l'extension au pont Rust ouvert. Les conversations d'applications locales restent une capacité Enterprise. »

Le bouton **Purge**, à côté de **Conserver le texte des requêtes et réponses**, ouvre une fenêtre pour choisir une date limite et confirmer la suppression définitive des textes conservés avant cette date. Il est accessible avec le droit de purger les contenus (`content.purge`, propriétaire par défaut) et exige un second facteur récemment vérifié. Les métadonnées des événements sont conservées.

## Sites web

« Le catalogue et les domaines autorisés viennent du serveur. Un service activé n'implique pas une couverture exhaustive de son interface. » Chaque service couvert porte :

- une case d'activation ;
- ses domaines, affichés tels que le catalogue les déclare ;
- un **comportement** : Observer, Bloquer, Rediriger ;
- en redirection, une **destination de redirection** obligatoire.

:::enterprise

Le paquet Community ne construit que les adaptateurs ChatGPT et Claude : son catalogue d'usine et son exécution ne nomment jamais les autres services. Enterprise couvre neuf fournisseurs — ChatGPT, Claude, Mistral Vibe, Copilot, Gemini, NotebookLM, DeepSeek, Perplexity, Grok.

### Contrôle des modèles

Dans Enterprise, ouvrez la rubrique dédiée **Contrôle des modèles** dans **Accès aux outils IA**. « Les restrictions de services sont prioritaires. Ces règles précisent les modèles autorisés ou refusés par plateforme. » Chaque plateforme, par canal (Navigateur ou Application locale), porte une règle — « Sans restriction », « Tout autoriser sauf la liste », « Tout interdire sauf la liste » — et, le cas échéant, une liste de 100 identifiants de modèles au maximum, à raison d’un par ligne. « Les modèles Unknown ou Auto non vérifiables sont bloqués tant qu'une restriction est active. »

Avec l’extension Enterprise mise à jour pour Chrome et Firefox administrés, interdire `example-pro` bloque aussi `EXAMPLE-PRO`, `example-pro-latest`, `example-pro-0613` et `example-pro-2026-12-21`. Un suffixe composé de chiffres et de tirets doit contenir au moins un chiffre. Pour bloquer `example-pro-mini`, ajoutez-le séparément. La liste des modèles autorisés exige une correspondance exacte, majuscules et minuscules comprises.

Pour Gemini dans un navigateur Chromium administré ou dans Firefox administré, saisissez exactement `gemini-auto` dans la liste des modèles autorisés pour permettre le choix automatique, ou dans la liste des modèles interdits pour le bloquer. Avec cet identifiant, Gemini choisit le modèle qui répond. Pour imposer un modèle précis, inscrivez uniquement les identifiants approuvés dans la liste des modèles autorisés. Si le choix automatique ne figure pas dans la liste, il est bloqué tant que la restriction est active.

Un tableau « État appliqué par poste » recense, par poste et plateforme, l'état (À mettre à jour, En attente, Appliqué, Indisponible), la révision attendue et la raison éventuelle : « Les règles enregistrées restent distinctes des révisions effectivement appliquées. » Le poste y apparaît sous son nom réel pour qui porte `devices.read` hors consultation agrégée seule ; les autres lecteurs voient l'alias du poste. En consultation agrégée seule, le tableau ne compte que les postes par plateforme, canal et état, sans désigner de poste. L'observation du nom du modèle ayant répondu reste ouverte aux deux éditions ; la décision d'autoriser ou refuser un modèle est Enterprise.

Utilisez **Suivant** et **Précédent** pour consulter les autres postes. Une page sans restriction de modèle ne décrit que les postes de cette page. En consultation agrégée seule, les compteurs portent sur toute la flotte avant l’application du seuil de confidentialité.

Le confinement au niveau système (WFP sous Windows, SELinux sous Linux) ne couvre que les exécutables enregistrés, à leur emplacement d'installation. Une copie de l'exécutable placée ailleurs n'est pas confinée.

:::


## Sensibilité des usages {/* #usage-sensitivity */}

:::enterprise

Choisissez les catégories détectées qui rendent un événement sensible dans Conversations, la Cartographie et les exports.

1. Sous **Sensibilité des usages navigateur**, cochez les catégories pour les sites d'IA.
2. Sous **Sensibilité des applications locales**, cochez celles pour les applications installées.
3. Pour utiliser **Données médicales**, saisissez vos mots sous **Termes médicaux** : un terme par ligne, 100 au maximum, 60 caractères chacun. Une liste vide ne détecte rien.
4. Sélectionnez **Enregistrer les changements**.

![Milvago - Sensibilité des usages](/img/docs/fr/administration-shadow-ai-07.png)

Ce réglage ne fait que classer : il ne bloque et ne masque rien. Pour protéger les données, utilisez la [Data Loss Prevention](data-loss-prevention.md). Le changement vaut pour les événements reçus ensuite ; les événements antérieurs gardent leur classement. Un groupe ou un poste peut avoir son propre choix.

:::

## Plateformes IA

En Community, un court message sous l’explication de la détection de présence indique : “Avec Milvago Enterprise, vous pouvez bloquer l’accès aux URL de ces plateformes IA.”

Cette section se règle **au niveau de l'organisation** : Découverte se lit là, les plateformes qu'elle a le droit de nommer s'y choisissent. Elle porte ces réglages distincts :

- **Découvrir les domaines candidats** — « Une fois activée, la découverte inspecte localement les corps des requêtes en mémoire pour reconnaître leur structure, sans les conserver. » L'interrupteur écrit dans les réglages de confidentialité : il exige `privacy.manage`, une MFA fraîche et un motif écrit d'au moins 8 caractères, conservé au journal d'audit. Désactivée par défaut, l'écran Découverte reste vide avec l'avis qui renvoie ici.
- **La liste des plateformes connues** — regroupées par catégorie (Assistants généralistes, Assistants de programmation, Agrégateurs multi-modèles…), avec recherche et compte « Plateformes : N · masquées de Découverte : N ». Décocher une plateforme la **masque de Découverte** : « Présence seule : ces plateformes sont signalées comme atteintes, rien n'est lu dans leurs pages. Masquer une plateforme continue d'enregistrer ses visites et la retire de Découverte ; l'afficher de nouveau restitue son historique. » Le masquage ne traverse pas le catalogue signé : c'est un choix de lecture, pas un changement de détection, et il ne produit pas de nouvelle révision de politique.
- **Bloquer** (Enterprise) — empêche une plateforme listée de s'ouvrir dans les navigateurs des postes de l'organisation. Le changement prend effet sans **Enregistrer les changements**. Voir [Bloquer une plateforme IA](controle-acces-ia.md#block-an-ai-platform).

Une plateforme que l'édition capture déjà n'apparaît jamais dans la liste : le serveur n'envoie que ce que cette édition ne capture pas en entier, et une plateforme capturée ne peut pas atteindre Découverte.


## Exploitation

Sous drapeau de diagnostic de l'instance, la section « Mises à jour et parc pilote » règle les **mises à jour signées** : activation, part du parc pilote, identifiants des postes pilotes, versions suspendues. Sans chaîne de livraison signée annoncée, la case est inerte avec l'avis « Aucune chaîne de mise à jour signée n'est annoncée comme opérationnelle. » La désactivation porte son propre avertissement : « Les agents restent sur leur version installée, y compris en cas de correctif de sécurité. »

Un bloc « État constaté par le serveur » affiche l'état annoncé et les versions signées disponibles.

## Héritage et dérogations

La politique se lit en cascade : **organisation → groupe de postes → poste**. Au niveau organisation, chaque section peut être **imposée** aux descendants qui héritent ; un groupe ou un poste peut déroger section par section, la dérogation la plus proche du poste gagnant. Voir [Héritage de la configuration](../introduction/heritage-configuration.md), [Groupes de postes](../fleet/groupes.md) et [Postes](../fleet/postes.md).

:::enterprise

[Blocage des extensions navigateur (Enterprise)](extensions-navigateur.md).

:::

Pour les autorisations par poste, les dates de réexamen et les exceptions, consultez [Autorisations IA et NIST](../administration/ai-governance.md). **Emplacements** regroupe les observations par poste ; **Preuves** explique leur reconnaissance et se filtre par emplacement sélectionné.
