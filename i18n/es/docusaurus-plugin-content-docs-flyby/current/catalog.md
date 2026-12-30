---
sidebar_position: 2
title: Servicios detectados
description: Servicios de IA y dominios del catálogo integrado
---

# Servicios detectados

Flyby reconoce los 29 servicios siguientes. El catálogo forma parte de la imagen y está firmado. La revisión en uso se muestra en la vista general, en **Este diagnóstico**.

Esta lista corresponde a la revisión 3 del catálogo. Una imagen posterior puede añadir servicios o dominios.

| Servicio | Categoría | Dominios |
| --- | --- | --- |
| ChatGPT | Asistente | `chatgpt.com`, `chat.openai.com`, `oaistatic.com`, `oaiusercontent.com` |
| OpenAI API | API | `api.openai.com`, `platform.openai.com` |
| Claude | Asistente | `claude.ai`, `claudeusercontent.com` |
| Claude API | API | `api.anthropic.com`, `platform.claude.com`, `console.anthropic.com`, `claude.googleapis.com` |
| Gemini | Asistente | `gemini.google.com`, `bard.google.com` |
| Gemini API | API | `generativelanguage.googleapis.com`, `aistudio.google.com` |
| Gemini Notebook (NotebookLM) | Asistente | `notebooklm.google.com`, `notebooklm.google` |
| Microsoft Copilot | Asistente | `copilot.microsoft.com`, `copilot.cloud.microsoft` |
| GitHub Copilot | Programación | `githubcopilot.com`, `copilot-proxy.githubusercontent.com` |
| Vibe (Le Chat) | Asistente | `chat.mistral.ai` |
| Mistral API | API | `api.mistral.ai`, `console.mistral.ai` |
| Perplexity | Búsqueda | `perplexity.ai`, `pplx.ai` |
| DeepSeek | Asistente | `deepseek.com` |
| Grok | Asistente | `grok.com`, `api.x.ai` |
| Meta AI | Asistente | `meta.ai` |
| Poe | Asistente | `poe.com` |
| Character.AI | Asistente | `character.ai` |
| Qwen Chat | Asistente | `chat.qwen.ai` |
| Kimi | Asistente | `kimi.com`, `kimi.moonshot.cn` |
| You.com | Búsqueda | `you.com` |
| Cursor | Programación | `cursor.sh`, `cursor.com`, `cursorvm.com` |
| v0 | Programación | `v0.dev`, `v0.app` |
| Lovable | Programación | `lovable.dev` |
| Bolt | Programación | `bolt.new` |
| Midjourney | Imagen | `midjourney.com` |
| DeepL | Traducción | `deepl.com` |
| ElevenLabs | Audio | `elevenlabs.io` |
| Suno | Audio | `suno.com` |
| Runway | Vídeo | `runwayml.com` |

Los subdominios están incluidos. Un servicio que no esté en esta lista no se detecta.

## Resolvedores DNS cifrados

La sonda también cuenta las conexiones a resolvedores públicos de DNS sobre HTTPS: Cloudflare, Google Public DNS, Quad9, AdGuard DNS, OpenDNS. Las conexiones al puerto 853 (DNS sobre TLS o QUIC) se cuentan para cualquier resolvedor.

## Dominio de prueba

`flyby-test.milvago.ai` comprueba la [configuración DNS](dns.md#check-that-it-works). Nunca cuenta como uso de IA.
