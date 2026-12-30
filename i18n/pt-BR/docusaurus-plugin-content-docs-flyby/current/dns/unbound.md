---
sidebar_position: 4
title: Unbound
description: Encaminhe os domínios de IA para a sonda com o Unbound
---

# Unbound

## Instale

1. Baixe `flyby-unbound.conf` na página **Configuração DNS** e copie-o para o servidor, por exemplo para `/etc/unbound/`.
2. Inclua-o no final do `unbound.conf`:

   ```
   include: "/etc/unbound/flyby-unbound.conf"
   ```

3. Verifique a configuração e reinicie o serviço:

   ```bash
   sudo unbound-checkconf
   sudo systemctl restart unbound
   ```

O arquivo contém uma zona de encaminhamento por domínio de IA:

```
forward-zone:
	name: "claude.ai"
	forward-addr: 192.0.2.10
	forward-addr: 192.0.2.53
```

## Verifique

```bash
dig @localhost flyby-test.milvago.ai
```

O Unbound escolhe entre os dois endereços pelo tempo de resposta. Se a visão geral não mostrar o teste, espere a resposta sair do cache e tente novamente.

## Remova {/* #remove */}

Apague a linha `include`, execute `unbound-checkconf` e reinicie o serviço. Em seguida, você pode apagar o arquivo.
