---
sidebar_position: 3
title: Desinstale
description: Remova a sonda sem interromper a resolução de nomes
---

# Desinstale

Siga esta ordem. Parar a sonda primeiro pode deixar os domínios de IA lentos na sua rede.

1. **Salve os relatórios.** Baixe aqueles de que precisa. Os relatórios mantidos são apagados junto com o volume.
2. **Remova a configuração DNS** de cada servidor: [Windows Server](dns/windows-server.md#remove), [BIND](dns/bind.md#remove), [Unbound](dns/unbound.md#remove) ou [dnsmasq](dns/dnsmasq.md#remove).
3. **Verifique** se um domínio de IA ainda é resolvido a partir de uma estação de trabalho. Na visão geral, **Última consulta de um servidor DNS declarado** precisa parar de mudar.
4. **Desative as exportações de fluxo** para a sonda em cada firewall ou roteador.
5. **Expurgue os dados** se a sua política exigir, pela [página Ciclo de vida](lifecycle.md#purge).
6. **Remova o contêiner e o volume dele.** Isso apaga todos os dados restantes, inclusive os relatórios mantidos:

   ```bash
   docker stop flyby
   docker rm flyby
   docker volume rm flyby-data
   ```

7. **Limpe o host**: apague `/etc/sysctl.d/90-flyby.conf`, as regras de firewall abertas para a sonda e, se não precisar mais dela, a imagem.
