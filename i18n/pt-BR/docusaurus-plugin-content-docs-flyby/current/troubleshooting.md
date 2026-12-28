---
sidebar_position: 5
title: Solução de problemas
description: Problemas comuns e o que verificar
---

# Solução de problemas

## O contêiner não inicia {/* #the-container-does-not-start */}

Execute `docker logs flyby` e procure uma destas mensagens:

| Mensagem | Correção |
| --- | --- |
| `exec /usr/local/bin/flyby: operation not permitted` | Adicione `--cap-add NET_BIND_SERVICE`. |
| `refusing to run as root` | Remova a opção `--user`. |
| `another probe is running on this data directory` | Pare o outro contêiner ou use outro volume. |
| `the probe takes no argument` | Remova o que vem depois do nome da imagem. Os comandos são executados com `docker exec`. |
| `must be a duration` ou `must be an integer` | Corrija a [variável de ambiente](reference.md#environment-variables). |

Se o Docker informar que a porta 53 já está em uso, outro serviço no host a utiliza. Algumas distribuições Linux executam um resolvedor local nela: desative-o, ou publique a porta em um único endereço, por exemplo `-p 192.0.2.10:53:53/udp`.

O volume precisa estar em um disco local e pertencer ao usuário `65532`.

## A interface não abre

- Use `https://` e a porta 8443.
- Verifique se sua rede está autorizada. Se você perdeu o próprio acesso, [redefina o acesso à interface](administration.md#recover-access).

## O token de instalação é recusado

Copie-o novamente do log, sem as aspas. Ele funciona uma única vez: se a conta de administrador já existe, faça login.

## O formulário expirou

Recarregue a página e envie o formulário novamente. Isso acontece após uma longa pausa ou um login em outra aba.

## O login é recusado

Aguarde 15 minutos após 10 tentativas sem sucesso. Se você perdeu a senha, [redefina-a](administration.md#recover-access).

## O domínio de teste não é visto

1. Verifique se a estação de trabalho usa um dos seus servidores DNS configurados.
2. Verifique se esse servidor está declarado na página **Rede**.
3. Verifique se ele consegue alcançar a sonda na porta 53, UDP e TCP.
4. Limpe o cache DNS e tente novamente. Com BIND, Unbound ou dnsmasq, repita o teste: uma consulta pode ir para o resolvedor habitual.

## A sonda responde REFUSED

A origem não é um servidor DNS declarado. Adicione-a na página **Rede**.

## Um serviço não tem volume

O serviço roda em infraestrutura compartilhada, ou nenhum fluxo chega à sonda. Ative os [nomes de aplicação ou de host](flow-export/index.md#application-and-host-names) se seu firewall oferecer suporte.

## O número de máquinas não é mensurável

Exporte os fluxos no lado da LAN, antes do NAT. Depois da mudança, a contagem pode mostrar "pelo menos N" até os dados antigos expirarem, no máximo 30 dias.

## Dados de fluxo são perdidos

Aumente o [buffer de recepção UDP](installation.md#prepare-the-host) e reinicie o contêiner. Se a perda continuar, verifique o caminho de rede e a carga no exportador. Volumes e máquinas são mínimos para as horas afetadas.

Depois que um exportador reinicia, o alerta pode informar uma interrupção em vez de uma perda: a quantidade que falta não pode ser medida.
