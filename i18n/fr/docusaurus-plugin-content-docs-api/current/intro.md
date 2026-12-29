---
title: API Milvago
---

# API Milvago

Lisez votre parc, les usages de l’IA et l’inventaire IA depuis un script ou un autre outil. Cette référence couvre les opérations de lecture les plus utiles, au format standard OpenAPI. Les pages des opérations sont en anglais.

## Créer une clé

Ouvrez [Mon profil > Clés API](/docs/mon-profil/cles-api) et donnez à la clé uniquement les permissions nécessaires. Chaque opération indique la permission qu’elle exige. Une clé n’a jamais plus de droits que la personne qui l’a créée.

## Envoyer une requête

Utilisez l’adresse de votre propre console :

```bash
curl -H "Authorization: Bearer $MILVAGO_API_KEY" \
  "https://milvago.example.com/api/devices?status=approved&limit=100"
```

Remplacez `milvago.example.com` par votre adresse. Gardez la clé hors de vos scripts, par exemple dans une variable d’environnement.

## Lire une longue liste

Si la réponse contient `next_cursor`, renvoyez cette valeur dans `cursor` pour lire la page suivante. Une valeur vide indique la dernière page. Les listes qui acceptent `offset` donnent aussi le `total`.

## Noms et données personnelles

Les réponses suivent les réglages de confidentialité de votre organisation. Sans `devices.read`, un poste apparaît sous un alias. Ajoutez `identity=aliases` pour toujours recevoir des alias de postes.

## Utiliser la description dans vos outils

Téléchargez le [fichier OpenAPI](pathname:///openapi.yaml) et ouvrez-le dans Postman, Swagger UI ou un générateur de clients. Les autres routes de la console n’y figurent pas et peuvent changer sans préavis.
