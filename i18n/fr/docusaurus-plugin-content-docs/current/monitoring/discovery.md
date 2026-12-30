---
sidebar_position: 5
title: Discovery
---

# Découverte web

Ouvrez **Surveillance > Inventaire IA**. Dans **Ajouter un filtre > Type**, saisissez `web`, ou appliquez `type:web` dans la barre de recherche. Les observations web nécessitent `policy.manage`. [Inventaire IA](./ai-applications.md) décrit la même syntaxe pour les logiciels et services.

La découverte web présente les plateformes connues atteintes et les domaines candidats au-delà des fournisseurs déjà couverts par votre édition. Les plateformes masquées et domaines couverts restent exclus. Une présence web établit qu’un hôte a été atteint ; elle ne signifie pas que Milvago a collecté ses prompts, réponses ou conversations.

## Rechercher dans la liste

Utilisez `service:gemini` pour une correspondance partielle du domaine, `service:gemini|gpt` pour des alternatives, ou `source:presence` / `source:candidate` pour choisir la source. Avec `devices.read`, `device:^LT-COM` recherche les vrais noms des postes. Sans préfixe, la recherche couvre toutes les métadonnées disponibles de l’inventaire. **Entrée** applique ; effacer applique immédiatement.

Le filtrage et le total exact sont calculés avant la pagination serveur. **Suivant** conserve la requête. Cette liste recherchable n’est plus tronquée à 500 domaines ou 256 plateformes. Les limites des fenêtres de détail restent distinctes.

La colonne **Preuves** distingue présence web et classement d’un candidat. Dépliez le nombre d’observations pour consulter les détails web. Les plateformes connues conservent leur nombre de comptes OS et, dans Enterprise, de tentatives bloquées. Il s’agit de compteurs agrégés, pas des identités des comptes.

## Examiner un candidat

Sur une instance modifiable, **Marquer le candidat publié comme promu** n’est proposé que pour un domaine présent dans le catalogue publié. La publication reste obligatoire avant la promotion. **Ignorer** et **Réexaminer** actualisent le classement et la liste. `state:ignored` retrouve les candidats ignorés. La démo en lecture seule n’affiche aucun bouton de modification.

Le classement d’un candidat est une décision de revue. Il n’active ni collecte des conversations ni règle de blocage.

Pour collecter de futurs candidats, ouvrez **Administration > Shadow AI > Plateformes IA**, activez **Découvrir les domaines candidats**, indiquez un motif d’au moins huit caractères, puis enregistrez avec une MFA récente. `privacy.manage` est aussi nécessaire. Un résultat vide ne prouve pas que la découverte est désactivée : le lien de l’état vide indique le réglage enregistré et ouvre cette configuration sans la modifier.

## Postes derrière un service

La liste des postes demande `devices.read` en plus de `policy.manage` ; sans ce droit, les compteurs restent visibles et les lignes sont du simple texte. Sélectionnez une plateforme connue pour ouvrir ses postes dans les deux éditions. Sélectionnez un domaine candidat dans Enterprise pour ouvrir ses postes attribués. Les compteurs candidats Community n’ont pas d’attribution aux postes : leurs lignes restent du texte et ne correspondent pas à un filtre sur le nom du poste.

La fenêtre présente les noms des postes, nombres d’observations et dates, avec recherche et pagination. Une plateforme connue utilise la durée de conservation des événements de l’organisation. L’attribution d’un candidat repose sur les relevés du détecteur conservés au maximum 30 jours. Les anciens compteurs candidats Enterprise peuvent rester visibles sans poste attribué ; la recherche ne leur invente pas de machine.

Ouvrez le nom d’un poste pour consulter sa fiche. Une présence, une observation ancienne ou une attribution manquante ne prouve ni exécution actuelle, ni collecte des conversations, ni protection effective.
