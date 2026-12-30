---
sidebar_position: 3
title: BIND
description: Encaminhe os domínios de IA para a sonda com o BIND
---

# BIND

## Instale

1. Baixe `flyby-bind.conf` na página **Configuração DNS** e copie-o para o servidor, por exemplo para `/etc/bind/`.
2. Inclua-o no final do `named.conf`, ou do arquivo de configuração local da sua distribuição:

   ```
   include "/etc/bind/flyby-bind.conf";
   ```

   Se você usa views, inclua-o na view que atende as estações de trabalho.

3. Verifique a configuração e recarregue-a:

   ```bash
   sudo named-checkconf
   sudo rndc reconfig
   ```

O arquivo contém uma zona de encaminhamento por domínio de IA:

```
zone "claude.ai" {
	type forward;
	forward only;
	forwarders { 192.0.2.10; 192.0.2.53; };
};
```

## Verifique

```bash
dig @localhost flyby-test.milvago.ai
```

O BIND escolhe entre os dois endereços pelo tempo de resposta. Se a visão geral não mostrar o teste, espere a resposta sair do cache e tente novamente.

## Remova {/* #remove */}

Apague a linha `include`, execute `named-checkconf` e depois `rndc reconfig`. Em seguida, você pode apagar o arquivo.
