---
sidebar_position: 2
title: Serviços detectados
description: Serviços de IA e domínios do catálogo integrado
---

# Serviços detectados

O Flyby reconhece os 29 serviços abaixo. O catálogo faz parte da imagem e é assinado. A revisão em uso é mostrada na visão geral, em **Este diagnóstico**.

Esta lista corresponde à revisão 3 do catálogo. Uma imagem posterior pode adicionar serviços ou domínios.

| Serviço | Categoria | Domínios |
| --- | --- | --- |
| ChatGPT | Assistente | `chatgpt.com`, `chat.openai.com`, `oaistatic.com`, `oaiusercontent.com` |
| OpenAI API | API | `api.openai.com`, `platform.openai.com` |
| Claude | Assistente | `claude.ai`, `claudeusercontent.com` |
| Claude API | API | `api.anthropic.com`, `platform.claude.com`, `console.anthropic.com`, `claude.googleapis.com` |
| Gemini | Assistente | `gemini.google.com`, `bard.google.com` |
| Gemini API | API | `generativelanguage.googleapis.com`, `aistudio.google.com` |
| Gemini Notebook (NotebookLM) | Assistente | `notebooklm.google.com`, `notebooklm.google` |
| Microsoft Copilot | Assistente | `copilot.microsoft.com`, `copilot.cloud.microsoft` |
| GitHub Copilot | Programação | `githubcopilot.com`, `copilot-proxy.githubusercontent.com` |
| Vibe (Le Chat) | Assistente | `chat.mistral.ai` |
| Mistral API | API | `api.mistral.ai`, `console.mistral.ai` |
| Perplexity | Busca | `perplexity.ai`, `pplx.ai` |
| DeepSeek | Assistente | `deepseek.com` |
| Grok | Assistente | `grok.com`, `api.x.ai` |
| Meta AI | Assistente | `meta.ai` |
| Poe | Assistente | `poe.com` |
| Character.AI | Assistente | `character.ai` |
| Qwen Chat | Assistente | `chat.qwen.ai` |
| Kimi | Assistente | `kimi.com`, `kimi.moonshot.cn` |
| You.com | Busca | `you.com` |
| Cursor | Programação | `cursor.sh`, `cursor.com`, `cursorvm.com` |
| v0 | Programação | `v0.dev`, `v0.app` |
| Lovable | Programação | `lovable.dev` |
| Bolt | Programação | `bolt.new` |
| Midjourney | Imagem | `midjourney.com` |
| DeepL | Tradução | `deepl.com` |
| ElevenLabs | Áudio | `elevenlabs.io` |
| Suno | Áudio | `suno.com` |
| Runway | Vídeo | `runwayml.com` |

Os subdomínios estão incluídos. Um serviço que não está nesta lista não é detectado.

## Resolvedores DNS criptografados

A sonda também conta as conexões com resolvedores públicos de DNS over HTTPS: Cloudflare, Google Public DNS, Quad9, AdGuard DNS, OpenDNS. As conexões com a porta 853 (DNS over TLS ou QUIC) são contadas para qualquer resolvedor.

## Domínio de teste

`flyby-test.milvago.ai` verifica a [configuração DNS](dns.md#check-that-it-works). Ele nunca conta como uso de IA.
