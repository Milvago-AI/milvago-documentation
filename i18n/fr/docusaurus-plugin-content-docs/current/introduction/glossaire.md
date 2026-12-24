---
sidebar_position: 7
title: Glossaire
description: Les termes utilisés dans la console et la documentation Milvago.
---

# Glossaire

| Terme | Signification |
| --- | --- |
| **Agent** | Programme installé sur un poste. Il reçoit la politique signée, contrôle le texte localement et envoie les événements au serveur. |
| **Rapports agrégés uniquement** | Réglage qui supprime l'accès aux usages individuels et ne garde que des chiffres groupés. |
| **Alias** | Pseudonyme qui relie les événements d'une personne sans afficher son nom. |
| **Approbation** | Décision qui autorise un poste inscrit à transmettre. |
| **Journal d'audit** | Registre des actions d'administration et des lectures sensibles. |
| **Domaine candidat** | Site qui ressemble à un service IA et attend d'être examiné. |
| **Collecteur** | Composant de l'agent qui observe une application native ou son activité. |
| **Conséquence** | Ce que fait une règle DLP quand sa condition correspond : journaliser, avertir, bloquer, masquer ou remplacer. |
| **Service couvert** | Service IA dont Milvago peut analyser l'usage, au-delà d'une simple visite. |
| **Clé de déploiement** | Clé de l'organisation servant à inscrire de nouveaux postes. |
| **Catalogue de détection** | Données signées qui décrivent les services IA et la façon de les reconnaître. |
| **Détecteur** | Définition de ce qu'une règle DLP recherche : texte, expression, dictionnaire ou type prédéfini. |
| **DLP** | Data Loss Prevention : règles qui inspectent le texte et les fichiers avant leur envoi à un service IA. |
| **Brouillon** | Version enregistrée d'une politique que les postes n'appliquent pas encore. |
| **Politique effective** | Politique qu'un poste applique une fois l'héritage résolu. |
| **Droits effectifs** | Ce qu'une personne peut réellement faire dans une organisation, rôle hérité compris. |
| **Enrôlement** | Première inscription d'un poste auprès du serveur. |
| **MFA fraîche** | Second facteur vérifié il y a quelques minutes, exigé pour les actions sensibles. |
| **Lien d'identité** | Association entre une personne et ses événements, conservée pendant une durée limitée. |
| **Levée d'identité** | Affichage temporaire, motivé et audité de la personne derrière un alias. |
| **Héritage** | Règle selon laquelle un groupe ou un poste suit les réglages du niveau supérieur. |
| **k-anonymat** | Nombre minimal de personnes distinctes requis avant d'afficher un chiffre. |
| **Plateforme connue** | Plateforme IA reconnue à son adresse ; Milvago enregistre la visite, pas le contenu. |
| **MCP** | Model Context Protocol, qui permet à un assistant IA d'interroger Milvago en lecture seule (Enterprise). |
| **Application native** | Programme d'IA installé sur le poste, par opposition à un site web. |
| **Organisation mère** | Organisation placée au-dessus d'une autre en Enterprise. |
| **Fichier de provisionnement** | Fichier qui rattache un paquet d'installation à votre organisation. Gardez-le confidentiel. |
| **Conservation** | Durée pendant laquelle les données sont gardées avant suppression. |
| **Révision** | Numéro qui augmente à chaque publication d'une politique. |
| **Révocation** | Retrait définitif du droit d'un poste à transmettre ; son historique est conservé. |
| **Shadow AI** | Usage de services IA à l'insu ou sans l'accord de l'organisation. |
| **Simulation** | Mode dans lequel une règle DLP enregistre ce qu'elle ferait sans rien modifier ni bloquer. |
| **Synchronisation** | Échange régulier au cours duquel le poste reçoit sa politique et envoie ses événements. |
| **Non attribué** | Activité qui n'a pas pu être reliée à une personne. |
