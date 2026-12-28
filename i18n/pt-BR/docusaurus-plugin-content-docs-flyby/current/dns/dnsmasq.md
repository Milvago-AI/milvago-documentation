---
sidebar_position: 5
title: dnsmasq
description: Encaminhe os domínios de IA para a sonda com o dnsmasq
---

# dnsmasq

## Instale

1. Baixe `flyby-dnsmasq.conf` na página **Configuração DNS** e copie-o para `/etc/dnsmasq.d/`.
2. Verifique se o `dnsmasq.conf` lê essa pasta, com uma linha `conf-dir`.
3. Verifique a configuração e reinicie o serviço. Uma recarga não basta.

   ```bash
   sudo dnsmasq --test
   sudo systemctl restart dnsmasq
   ```

O arquivo contém duas linhas por domínio de IA:

```
server=/claude.ai/192.0.2.10
server=/claude.ai/192.0.2.53
```

## Verifique

```bash
dig @localhost flyby-test.milvago.ai
```

O dnsmasq escolhe entre os dois endereços pelo tempo de resposta. Se a visão geral não mostrar o teste, espere a resposta sair do cache e tente novamente.

## Se a sonda parar {/* #if-the-probe-stops */}

O dnsmasq pode continuar enviando os domínios de IA para a sonda por cerca de 20 segundos antes de usar o resolvedor habitual. Nesse período, os serviços de IA podem não abrir.

A opção `all-servers` evita isso consultando todos os servidores ao mesmo tempo. Ela vale para todos os domínios desse servidor, por isso o arquivo não a define.

## Remova {/* #remove */}

Apague o arquivo de `/etc/dnsmasq.d/` e reinicie o serviço.
