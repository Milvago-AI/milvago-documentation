---
sidebar_position: 2
title: Services détectés
description: Services d’IA et domaines du catalogue intégré
---

# Services détectés

Flyby reconnaît les 29 services ci-dessous. Le catalogue fait partie de l’image et il est signé. La révision utilisée est affichée dans la vue d’ensemble, sous **Ce diagnostic**.

Cette liste correspond à la révision 3 du catalogue. Une image ultérieure peut ajouter des services ou des domaines.

| Service | Catégorie | Domaines |
| --- | --- | --- |
| ChatGPT | Assistant | `chatgpt.com`, `chat.openai.com`, `oaistatic.com`, `oaiusercontent.com` |
| OpenAI API | API | `api.openai.com`, `platform.openai.com` |
| Claude | Assistant | `claude.ai`, `claudeusercontent.com` |
| Claude API | API | `api.anthropic.com`, `platform.claude.com`, `console.anthropic.com`, `claude.googleapis.com` |
| Gemini | Assistant | `gemini.google.com`, `bard.google.com` |
| Gemini API | API | `generativelanguage.googleapis.com`, `aistudio.google.com` |
| Gemini Notebook (NotebookLM) | Assistant | `notebooklm.google.com`, `notebooklm.google` |
| Microsoft Copilot | Assistant | `copilot.microsoft.com`, `copilot.cloud.microsoft` |
| GitHub Copilot | Code | `githubcopilot.com`, `copilot-proxy.githubusercontent.com` |
| Vibe (Le Chat) | Assistant | `chat.mistral.ai` |
| Mistral API | API | `api.mistral.ai`, `console.mistral.ai` |
| Perplexity | Recherche | `perplexity.ai`, `pplx.ai` |
| DeepSeek | Assistant | `deepseek.com` |
| Grok | Assistant | `grok.com`, `api.x.ai` |
| Meta AI | Assistant | `meta.ai` |
| Poe | Assistant | `poe.com` |
| Character.AI | Assistant | `character.ai` |
| Qwen Chat | Assistant | `chat.qwen.ai` |
| Kimi | Assistant | `kimi.com`, `kimi.moonshot.cn` |
| You.com | Recherche | `you.com` |
| Cursor | Code | `cursor.sh`, `cursor.com`, `cursorvm.com` |
| v0 | Code | `v0.dev`, `v0.app` |
| Lovable | Code | `lovable.dev` |
| Bolt | Code | `bolt.new` |
| Midjourney | Image | `midjourney.com` |
| DeepL | Traduction | `deepl.com` |
| ElevenLabs | Audio | `elevenlabs.io` |
| Suno | Audio | `suno.com` |
| Runway | Vidéo | `runwayml.com` |

Les sous-domaines sont inclus. Un service absent de cette liste n’est pas détecté.

## Résolveurs DNS chiffrés

La sonde compte aussi les connexions vers les résolveurs publics DNS over HTTPS : Cloudflare, Google Public DNS, Quad9, AdGuard DNS, OpenDNS. Les connexions vers le port 853 (DNS over TLS ou QUIC) sont comptées pour tous les résolveurs.

## Domaine de test

`flyby-test.milvago.ai` sert à vérifier la [configuration DNS](dns.md#check-that-it-works). Il ne compte jamais comme un usage d’IA.
