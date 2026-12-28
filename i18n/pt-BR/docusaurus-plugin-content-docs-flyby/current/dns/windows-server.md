---
sidebar_position: 2
title: Windows Server
description: Crie encaminhadores condicionais para a sonda com o PowerShell
---

# Windows Server

O script cria um encaminhador condicional por domínio de IA. Ele usa o módulo `DnsServer` do PowerShell, instalado com a função Servidor DNS.

:::caution

Este procedimento segue o script e os comandos documentados pela Microsoft. Ele ainda não foi testado em um servidor Windows Server real. Execute primeiro a simulação.

:::

## O que o script faz {/* #what-the-script-does */}

`flyby-dns-install.ps1` é um arquivo de texto: você pode lê-lo antes de executá-lo. A sonda grava nele seus dois endereços e a lista de domínios no momento do download. O script:

1. carrega o módulo `DnsServer` e para se ele não estiver instalado;
2. lê as zonas que já existem no servidor;
3. cria o registro de zonas, se ele não existir;
4. para cada domínio de IA, e para o domínio de teste, cria um encaminhador condicional primeiro para a sonda e depois para o seu resolvedor habitual;
5. anota cada zona criada no registro e mostra quantas criou.

Para cada domínio, ele executa o equivalente a:

```powershell
Add-DnsServerConditionalForwarderZone -Name 'claude.ai' -MasterServers @('192.0.2.10', '192.0.2.53')
```

Ele para no primeiro erro. As zonas já criadas permanecem no servidor e no registro: corrija a causa e execute-o novamente para criar as que faltam.

**O que ele não faz.** Ele não altera nem exclui nenhuma zona existente, nem os encaminhadores gerais do servidor, nem as configurações de rede, nem o firewall. Ele não instala nada, não cria nenhuma tarefa agendada e não abre nenhuma conexão com a Internet.

**Depois de uma atualização do catálogo,** o novo arquivo adiciona somente os domínios que faltam. **Se o endereço da sonda ou do resolvedor mudar,** [remova](#remove) primeiro as zonas com o script de remoção anterior: o script de instalação deixa inalteradas as zonas existentes.

## Instale

1. Baixe `flyby-dns-install.ps1` na página **Configuração DNS** e copie-o para o servidor DNS.
2. Abra o PowerShell como administrador, na pasta que contém o script.
3. Execute a simulação. Ela lista as zonas sem criá-las:

   ```powershell
   .\flyby-dns-install.ps1 -WhatIf
   ```

4. Crie as zonas:

   ```powershell
   .\flyby-dns-install.ps1
   ```

Se o Windows se recusar a executar um script baixado, leia-o e depois libere-o com `Unblock-File .\flyby-dns-install.ps1`. Sua política de execução também pode precisar de uma alteração feita pelo seu administrador.

### Opções

| Opção | Uso |
| --- | --- |
| `-WhatIf` | Simulação: nada muda |
| `-ReplicationScope` | `None` (padrão) cria as zonas somente neste servidor. `Domain`, `Forest` e `Legacy` as replicam no Active Directory. |
| `-LogPath` | Local do registro de zonas. Por padrão, `flyby-dns-zones.log` ao lado do script. |

Com replicação, execute o script em um único servidor. Declare no Flyby todos os servidores DNS que recebem as zonas.

**Guarde o registro.** O script de remoção precisa dele. Uma zona que já existe fica inalterada e não é registrada.

## Verifique

```powershell
Get-DnsServerZone | Where-Object ZoneType -eq 'Forwarder'
Resolve-DnsName flyby-test.milvago.ai -Server localhost
```

A visão geral mostra então o teste em **Verificação da configuração**.

## Remova {/* #remove */}

Baixe `flyby-dns-uninstall.ps1` com o mesmo endereço da sonda, coloque-o ao lado do registro e execute:

```powershell
.\flyby-dns-uninstall.ps1 -WhatIf
.\flyby-dns-uninstall.ps1
```

O script de remoção lê o registro e recusa um arquivo que não seja um registro do Flyby. Para cada zona registrada, ele verifica se ela ainda é um encaminhador condicional para a sonda e depois a exclui. Ele deixa todas as outras zonas inalteradas e mostra um aviso se uma zona registrada foi modificada. Ele não exclui o registro.
