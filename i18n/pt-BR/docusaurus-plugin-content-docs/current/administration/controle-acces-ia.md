---
sidebar_position: 3.3
title: Controlar o acesso à IA
description: Escolha entre observar, bloquear ou redirecionar sites, plataformas, aplicativos, extensões e modelos.
---

# Controlar o acesso à IA

O Milvago oferece vários controles de acesso. Cada um interrompe algo diferente, e nenhum substitui os outros.

| Você quer | Use | Edição |
| --- | --- | --- |
| Bloquear ou redirecionar no navegador um serviço coberto, como ChatGPT ou Claude | [Sites](#block-or-redirect-a-website) | Community e Enterprise |
| Impedir que qualquer outra plataforma de IA conhecida abra no navegador | [Plataformas de IA](#block-an-ai-platform) | Enterprise |
| Filtrar as comunicações de um aplicativo instalado | [Aplicativos instalados](#control-an-installed-application) | Enterprise |
| Impedir que um programa seja iniciado | [Bloqueio de executáveis](ai-governance.md#bloqueio-de-executáveis-no-enterprise) | Enterprise |
| Desativar a extensão de navegador do Claude ou do ChatGPT | [Extensões do navegador](extensions-navigateur.md) | Enterprise |
| Permitir apenas alguns modelos | [Controles de modelos](shadow-ai.md#controles-de-modelos) | Enterprise |
| Permitir o uso de um serviço, mas proteger os dados | [Data Loss Prevention](data-loss-prevention.md) | Community e Enterprise |

Ver estas configurações exige `policy.read`; alterá-las exige `policy.manage`. Comece observando: [Discovery](../monitoring/discovery.md) e [Cartografia](../monitoring/cartographie.md) mostram o que um bloqueio afetaria.

## Bloquear ou redirecionar um site {/* #block-or-redirect-a-website */}

1. Abra **Administração → Shadow AI** e depois **Sites**. Para um grupo ou um dispositivo, abra a política dele em **Parque**.
2. Encontre o serviço e escolha o comportamento: **Observar**, **Bloquear** ou **Redirecionar**.
3. Para um redirecionamento, informe o endereço HTTPS para onde as pessoas devem ir.
4. Selecione **Salvar as alterações**. Os dispositivos aplicam a nova revisão na próxima sincronização.

[No navegador](controle-navigateur.md#serviços-bloqueados-ou-redirecionados) descreve o que as pessoas veem em seguida.

## Bloquear uma plataforma de IA {/* #block-an-ai-platform */}

:::enterprise

A lista **Plataformas de IA** contém plataformas conhecidas que o Milvago reconhece sem ler suas páginas. Na Enterprise, você pode bloqueá-las para toda a organização.

1. Abra **Administração → Shadow AI** e depois **Plataformas de IA**.
2. Pesquise por um nome ou um domínio.
3. Marque **Bloquear** na linha da plataforma. A alteração vale imediatamente, sem **Salvar as alterações**, e os dispositivos a recebem na próxima sincronização.
4. Confira o selo **Bloqueada** e o contador acima da lista.

![Milvago - Plataformas de IA e a opção Bloquear](/img/docs/pt-BR/administration-acces-ia-01.png)

- O Chrome mostra sua página de erro e o Firefox, uma página em branco. Abas já abertas mudam na próxima atualização da política.
- Cada tentativa aparece no Discovery como uma visita bloqueada.
- Uma plataforma hospedada sob um caminho, como `github.com/copilot`, é bloqueada somente sob esse caminho.
- O servidor recusa um bloqueio que também cortaria um serviço coberto por **Sites**.
- Desmarque **Bloquear** para restaurar o acesso. O log de auditoria registra `detection.platform.blocked` e `detection.platform.unblocked`.

O bloqueio vale para a organização: um grupo ou um dispositivo não pode ter exceção, e uma chave de API não pode alterá-lo. A caixa à esquerda do nome faz outra coisa: oculta a plataforma do Discovery sem bloqueá-la.

:::

## Controlar um aplicativo instalado {/* #control-an-installed-application */}

:::enterprise

1. Abra **Administração → Shadow AI** e depois **Aplicativos instalados**. Para um grupo ou um dispositivo, abra a política dele em **Parque**.
2. Marque o aplicativo: Claude Code, Claude Desktop, Claude Desktop (Code), Codex ou Antigravity App, CLI ou IDE.
3. Escolha o **Comportamento**: **Observar** coleta a atividade autorizada; **Bloquear** solicita a filtragem das comunicações.
4. Selecione **Salvar as alterações** e confira o estado informado pelo dispositivo.

![Milvago - Aplicativos instalados](/img/docs/pt-BR/administration-acces-ia-02.png)

O Claude Desktop não separa mais Chat e Cowork: toda conversa pertence ao **Claude Desktop**, inclusive quando o Claude executa código ou trabalha com arquivos nela. **Claude Desktop (Code)**, antes Claude Desktop Agent, cobre somente a aba Code e as sessões Cowork que continuam separadas. Desativá-lo não exclui o trabalho feito em uma conversa.

**Bloquear** funciona somente quando o cliente e a versão dele estão qualificados. Não presuma que um aplicativo está protegido porque **Bloquear** está selecionado: confira a [página do dispositivo](../fleet/postes.md#native-collectors). Ele também não impede o aplicativo de iniciar; para isso, use o [bloqueio de executáveis](ai-governance.md#bloqueio-de-executáveis-no-enterprise).

**Conversas no WSL** é uma escolha separada para Claude Code e Codex. Exige a coleta de texto, e o cliente deve estar em **Observar**. Veja [Codificação agêntica](../monitoring/agentic-coding.md#conversas-no-wsl).

:::

## Se o acesso não for bloqueado

1. Confira se a política foi salva e se o dispositivo está **Aprovado** e foi visto recentemente.
2. Na página do dispositivo, confira se a seção é herdada ou substituída por uma configuração de grupo ou de dispositivo.
3. Confira se a extensão Milvago está ativa no navegador usado.
4. Para um aplicativo, leia o estado do coletor.

Veja [Solução de problemas](../avance/depannage.md) para outros sintomas.
