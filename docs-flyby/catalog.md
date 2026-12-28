---
sidebar_position: 2
title: Detected services
description: AI services and domains in the built-in catalog
---

# Detected services

Flyby recognizes the 29 services below. The catalog is part of the image and is signed. The revision in use is shown on the overview, under **This diagnostic**.

This list matches catalog revision 3. A later image can add services or domains.

| Service | Category | Domains |
| --- | --- | --- |
| ChatGPT | Assistant | `chatgpt.com`, `chat.openai.com`, `oaistatic.com`, `oaiusercontent.com` |
| OpenAI API | API | `api.openai.com`, `platform.openai.com` |
| Claude | Assistant | `claude.ai`, `claudeusercontent.com` |
| Claude API | API | `api.anthropic.com`, `platform.claude.com`, `console.anthropic.com`, `claude.googleapis.com` |
| Gemini | Assistant | `gemini.google.com`, `bard.google.com` |
| Gemini API | API | `generativelanguage.googleapis.com`, `aistudio.google.com` |
| Gemini Notebook (NotebookLM) | Assistant | `notebooklm.google.com`, `notebooklm.google` |
| Microsoft Copilot | Assistant | `copilot.microsoft.com`, `copilot.cloud.microsoft` |
| GitHub Copilot | Coding | `githubcopilot.com`, `copilot-proxy.githubusercontent.com` |
| Vibe (Le Chat) | Assistant | `chat.mistral.ai` |
| Mistral API | API | `api.mistral.ai`, `console.mistral.ai` |
| Perplexity | Search | `perplexity.ai`, `pplx.ai` |
| DeepSeek | Assistant | `deepseek.com` |
| Grok | Assistant | `grok.com`, `api.x.ai` |
| Meta AI | Assistant | `meta.ai` |
| Poe | Assistant | `poe.com` |
| Character.AI | Assistant | `character.ai` |
| Qwen Chat | Assistant | `chat.qwen.ai` |
| Kimi | Assistant | `kimi.com`, `kimi.moonshot.cn` |
| You.com | Search | `you.com` |
| Cursor | Coding | `cursor.sh`, `cursor.com`, `cursorvm.com` |
| v0 | Coding | `v0.dev`, `v0.app` |
| Lovable | Coding | `lovable.dev` |
| Bolt | Coding | `bolt.new` |
| Midjourney | Image | `midjourney.com` |
| DeepL | Translation | `deepl.com` |
| ElevenLabs | Audio | `elevenlabs.io` |
| Suno | Audio | `suno.com` |
| Runway | Video | `runwayml.com` |

Subdomains are included. A service that is not in this list is not detected.

## Encrypted DNS resolvers

The probe also counts connections to public DNS over HTTPS resolvers: Cloudflare, Google Public DNS, Quad9, AdGuard DNS, OpenDNS. Connections to port 853 (DNS over TLS or QUIC) are counted for any resolver.

## Test domain

`flyby-test.milvago.ai` checks the [DNS configuration](dns.md#check-that-it-works). It never counts as AI use.
