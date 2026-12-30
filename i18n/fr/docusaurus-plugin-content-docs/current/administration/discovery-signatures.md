---
sidebar_position: 17
title: Catalogue de reconnaissance
---

# Catalogue de reconnaissance

Utilisez ce guide lorsqu’une application manque à la reconnaissance ou présente une interface publique différente. Ajoutez ou modifiez une signature, vérifiez-la dans le simulateur, puis examinez le changement avant publication. La publication concerne les observations futures.

Pour comprendre les résultats, revenez à [Inventaire IA](../monitoring/ai-applications.md).

## Étendre le catalogue de reconnaissance

Avec `discovery.catalog.manage`, ouvrez **Catalogue de reconnaissance**. Recherchez ou créez une signature dans son panneau. Utilisez l’éditeur visuel, YAML ou les deux ; validez et simulez avant d’enregistrer. Examinez les ajouts, modifications et suppressions de signatures, destinations de fournisseurs et ports candidats des VM avant publication. Celle-ci exige un motif et une MFA récente dans une session interactive.

L’exemple autonome ci-dessous sert à la simulation. Ajoutez une signature au catalogue existant pour conserver ses autres définitions. `http_ports` fournit des candidats pour les VM ; sur le poste, la reconnaissance utilise toujours les ports réellement observés, y compris les ports personnalisés.

```yaml
version: 1
revision: 1
http_ports: [11434, 18789, 8642, 32145]
http_paths: [/, /health, /v1/health]
providers:
  - id: openai
    hosts: [api.openai.com]
signatures:
  - id: example.worker
    application_id: example-worker
    name: Example worker
    revision: 1
    sources: [host_process, guest_process, container_process]
    state: executed
    condition:
      op: eq
      field: executable
      value: example-worker
    provenance: Internal catalogue
```

Le champ **Chemins de sondage HTTP** accepte un chemin par ligne, avec au plus 32 chemins de 256 caractères. Utilisez des routes publiques de santé ou d’identification. `http_paths` dans le YAML configure la même liste ; sans ce champ, seule la racine `/` est demandée. Les paramètres de requête, fragments, chemins encodés, traversées de répertoires et URL complètes sont refusés. Les sondes envoient des GET sans identifiants, ne suivent aucune redirection et partagent un budget borné de requêtes et de temps entre chemins et ports.

La signature d’interface Hermes intégrée utilise les réponses de santé JSON sur `/health` et `/v1/health` ; son port candidat est 8642, mais les ports personnalisés observés restent éligibles. Une page de connexion ou une réponse de santé protégée reste non identifiée si aucune autre source n’apporte de preuve. Une empreinte HTTP établit une interface reconnue, pas une attestation du logiciel.

Le catalogue intégré reconnaît OpenClaw, Hermes et Ollama, ainsi que des empreintes HTTP révisées pour Open WebUI, LibreChat, Langflow, RAGFlow, SillyTavern, LobeHub, Dify, Aphrodite Engine, LM Studio, Onyx et Jan. Ces empreintes utilisent des pages publiques d’identification, de santé, de manifeste ou de description d’API. Il s’agit d’une sélection adaptée de Julius, pas de toutes ses sondes. Une interface protégée, une présentation modifiée, une route indisponible ou une réponse tronquée peut empêcher la reconnaissance.

Choisissez **Toutes les réponses HTTP** dans l’éditeur visuel si l’identification exige plusieurs routes. En YAML, `all_http_responses` doit être la condition racine, avec 2 à 8 groupes de réponses `all`. Chaque groupe doit contenir exactement un `eq` direct sur `http_path`, avec un chemin littéral distinct. Ajoutez tous ces chemins à `http_paths`. Tous les groupes doivent correspondre au même endpoint dans une collecte, avec des observations datant de 60 secondes au maximum ; les réponses d’endpoints différents ou de collectes précédentes ne sont jamais réunies. L’exemple ci-dessous montre seulement la condition ; ajoutez la source HTTP et l’état d’interface reconnue à sa signature.

```yaml
op: all_http_responses
args:
  - op: all
    args:
      - {op: eq, field: http_path, value: /}
      - {op: eq, field: http_status, value: "200"}
      - {op: contains, field: http_body, value: "<title>Example</title>"}
  - op: all
    args:
      - {op: eq, field: http_path, value: /health}
      - {op: eq, field: http_status, value: "200"}
      - {op: contains, field: http_body, value: "example-worker"}
```

Le budget global des sondes reste borné quand vous ajoutez des chemins. Tous les endpoints ne sont donc pas nécessairement interrogés à chaque collecte : une réponse manquante signifie que les preuves sont insuffisantes, pas que l’application est absente. Modifier le catalogue intégré ne remplace pas un catalogue personnalisé déjà publié : fusionnez et publiez explicitement les signatures et chemins souhaités.

Tout chemin HTTP exact utilisé par une signature doit aussi figurer dans `http_paths`. La validation refuse une signature dont une route requise ne serait jamais interrogée. Le catalogue prédéfini utilise 16 routes. Le plafond de 32 routes laisse de la place aux signatures personnalisées. Mettez les agents à jour avant d’appliquer un plan étendu. Chaque collecte reste limitée à 128 requêtes ; ajouter des routes peut réduire le nombre d’endpoints examinés en un passage.
