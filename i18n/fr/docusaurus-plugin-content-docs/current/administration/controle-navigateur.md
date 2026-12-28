---
sidebar_position: 3.5
title: Dans le navigateur
description: Ce que voit une personne dans le navigateur quand la politique Shadow AI contrôle, masque, refuse ou bloque.
---

# Dans le navigateur

[Shadow AI](shadow-ai.md) contrôle l’accès aux services ; [Data Loss Prevention](data-loss-prevention.md) porte l’inspection du texte et les règles d’envoi de fichiers. L’extension du navigateur et l’agent local appliquent ces politiques sur les surfaces prises en charge. Cette page décrit ce que voit la personne et ce que la console enregistre.

En Community, les envois et les collages sont contrôlés sur **ChatGPT** et **Claude**. Les visites des autres plateformes d'IA connues restent enregistrées.

:::enterprise

Enterprise contrôle les envois et les collages sur les neuf fournisseurs couverts et ajoute le contrôle par modèle.

:::

## Quand un envoi est contrôlé

Lorsqu’une politique DLP active applicable demande une inspection, l’extension retient les envois pris en charge jusqu’au contrôle du texte par l’agent local. La règle définit la conséquence et le message éventuellement présenté à la personne.

- **Aucune correspondance** : l’envoi part tel quel. La simulation signale les correspondances sans modifier ni bloquer le texte.
- **Bloquer** : l’envoi est refusé avec le message de la règle. Si la journalisation des décisions est activée, Monitoring identifie la règle réellement appliquée et sa révision.
- **Masquer ou remplacer** : le texte contrôlé est transformé. Une règle demandant une validation interactive présente le texte transformé avec **Valider et envoyer** et **Annuler** ; seul le texte approuvé part. Les libellés peuvent être numérotés, par exemple `[EMAIL1]` et `[EMAIL2]`.
- **Inspection indisponible** : une protection active applicable refuse le texte qu’elle ne peut pas contrôler, par exemple si l’agent est injoignable, si l’entrée dépasse sa limite ou si la requête diffère du brouillon contrôlé. Monitoring distingue l’indisponibilité du contrôle d’une correspondance de règle.

## Texte collé

Dans les mêmes conditions, et tant que la politique n'est pas arrivée, le texte collé ou déposé dans la zone de saisie est contrôlé **avant d'y être inséré** :

1. L'avis « Collage en cours de contrôle » s'affiche : « Le texte collé est contrôlé localement avant d’être inséré. »
2. Si des éléments sont masqués, l'avis « Informations confidentielles » présente le texte masqué avec **Valider et coller**. **Annuler** n'insère rien.
3. Le texte contrôlé est inséré dans la zone de saisie, puis envoyé comme tout brouillon.

La taille maximale dépend de la politique :

- sans politique [Data Loss Prevention](data-loss-prevention.md) dédiée, un collage peut atteindre 192 Kio ;
- avec une telle politique, le collage entier doit tenir dans une seule inspection de 32 Kio en UTF-8, pour ne pas manquer une règle qui porte sur l'ensemble du texte.

Au-delà de la limite, l'avis « Collage refusé » demande de coller en plusieurs fois. Un presse-papiers sans texte brut est refusé avec la demande de coller le contenu en texte brut. Un seul collage est contrôlé à la fois.

Limite : le texte que la page écrit elle-même par l'API du presse-papiers du navigateur n'est pas intercepté.

## Fichiers

- Avec **Bloquer les envois de fichiers**, un fichier ajouté au composeur est refusé avec l'avis « Fichier refusé ». L'enregistrement est un envoi bloqué au motif « Fichier refusé par la politique », avec le nom du fichier seulement si les noms de fichiers sont conservés.
- Un envoi (Entrée ou bouton) fait pendant le contrôle d'un fichier attend la fin de ce contrôle, puis passe par le contrôle du texte comme d'habitude. Il n'est plus perdu.

## Services bloqués ou redirigés

- **Bloquer** : la page du service est remplacée par l'avis Milvago « Service bloqué » — « Ce service est bloqué par votre organisation. » — avec le domaine du service. Chrome, Edge et Firefox affichent la même page.
- **Rediriger** : la page part vers la **destination de redirection**. La destination doit être une URL HTTPS sans identifiants, port, requête ni fragment. Une destination elle-même bloquée ou redirigée est traitée comme un blocage.
- **Onglets déjà ouverts** sur un service qui devient bloqué ou redirigé : ils passent sur l'avis ou vers la destination au rafraîchissement suivant de la politique, sans être rechargés.
- **Retour à la normale** : quand le service est de nouveau autorisé, ou passe de Bloquer à Rediriger, les onglets qui affichent l'avis reviennent au service ou suivent la redirection. Ce retour n'enregistre pas de nouvelle visite.

:::enterprise

Une [plateforme IA bloquée par son adresse](controle-acces-ia.md#block-an-ai-platform) n'affiche pas l'avis Milvago : Chrome affiche sa propre page d'erreur et Firefox une page blanche.

:::

Chaque visite bloquée ou redirigée est enregistrée comme une navigation au motif « Service bloqué par la politique » ou « Service redirigé par la politique » (voir [Conversations](../monitoring/conversations.md)).

## Avis

- Les avis Milvago utilisent le rouge pour une action bloquée, l’ambre pour un texte masqué et le vert pour un service autorisé. Le message et les actions disponibles expliquent la décision sans dépendre uniquement de la couleur. Les contrôles en cours et les confirmations gardent une apparence neutre.
- Ouvrez l’extension Milvago depuis la barre d’outils du navigateur pour choisir **Apparence → Système, Sombre ou Clair**. Système suit le réglage de votre appareil ; un choix explicite s’applique aussi aux avis dans les pages web. L’aperçu du texte masqué est en lecture seule. **Annuler** conserve le brouillon original et rend le focus à la zone de saisie.

- Les avis suivent la langue de la page, puis celle du navigateur : anglais, français, espagnol ou portugais. Une page en anglais affiche donc des avis en anglais même dans un navigateur en français.
- Après une mise à jour de l'extension, un onglet ouvert avant la mise à jour affiche « Extension mise à jour : rechargez la page pour envoyer. » à chaque tentative, au lieu de perdre l'envoi sans prévenir.
- En Community, les avis sont signés « Sécurisé par Milvago Community ».
