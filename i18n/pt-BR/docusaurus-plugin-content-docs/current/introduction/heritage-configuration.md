---
sidebar_position: 5
title: Herança da configuração
---

# Herança da configuração

A configuração Shadow AI do Milvago lê-se em três andares: **organização → grupo de dispositivos → dispositivo**. Cada andar define apenas o que quer mudar; uma seção ausente é herdada do andar superior, e a derrogação mais próxima do dispositivo prevalece.

![Milvago - Herança da configuração](/img/docs/en/introduction-heritage-configuration-01.png)

## O princípio: seções, não blocos

A configuração não é um bloco único, mas uma **lista de seções**: inscrição, coleta, sites e, na Enterprise, aplicativos instalados, conversas no WSL, extensões do navegador e controles de modelos. A herança é definida **seção por seção**:

- uma seção **definida** em um nível aplica-se a tudo o que está abaixo;
- uma seção **deixada em herança** segue o andar superior;
- um andar inferior pode reescrever uma seção precisa sem copiar as outras.

Um grupo que quer mudar apenas **Sites** define, portanto, unicamente essa seção: a coleta e o resto continuam seguindo a organização.

A [Data Loss Prevention](../administration/data-loss-prevention.md) segue outra regra: um grupo ou um dispositivo herda a política DLP **inteira** ou a substitui. As regras obrigatórias definidas por uma organização pai na Enterprise continuam em vigor nos dois casos.

## O que cada nível pode definir

| Nível | Seções possíveis | Tela de edição |
| --- | --- | --- |
| **Organização** | todas, incluindo Inscrição | Administração → Shadow AI |
| **Grupo de dispositivos** | coleta, sites; na Enterprise, aplicativos instalados, conversas no WSL, extensões do navegador, controles de modelos | Parque → Grupos |
| **Dispositivo** | as mesmas seções de uso do grupo | ficha do dispositivo → Política do dispositivo |

Estes ajustes permanecem por natureza na organização: **Inscrição** (quem pode se juntar, a partir de qual rede), **Plataformas de IA** (nomes mostrados na Descoberta e bloqueio de plataformas) e atualizações assinadas do agente. Um grupo ou um dispositivo não pode nem sobrescrevê-los nem enfraquecê-los — são decisões de parque, não de uso.

Um dispositivo pertence a um único grupo por vez: não há prioridade a arbitrar entre vários grupos. Retirá-lo de um grupo o faz voltar à política da organização.

## Quem vê a procedência

O editor exibe o escopo corrente ("Política da organização", "Exceção do grupo", "Exceção do dispositivo") e, para cada seção herdada, uma caixa "**Herdar · nome da seção**" que nomeia a tela de onde a seção vem — o grupo na ficha de um dispositivo, a organização na ficha de um grupo. A procedência segue o **último escritor**: uma seção herdada pela organização pai e depois recoberta pelo grupo é atribuída ao grupo.

![Milvago - Quem vê a procedência](/img/docs/en/introduction-heritage-configuration-02.png)

## As revisões, na ordem

Cada gravação produz uma **revisão** mais recente, e a política efetiva de um dispositivo soma as revisões de seus andares. Um dispositivo nunca aplica uma revisão mais antiga do que a que detém: mover um dispositivo de um grupo para outro, e depois voltar, apenas faz crescer. Essa regra de **não-retrocesso** garante que nenhuma manipulação de afetação possa fazer um dispositivo voltar a uma política ultrapassada — por exemplo, reimpor um bloqueio retirado.

Reaffectar a um dispositivo o grupo que ele já porta não reescreve nada: a revisão não se move e o agente não vê nenhuma mudança.

## A cadeia completa na Enterprise

:::enterprise

Na Enterprise, a cadeia conta com um andar a mais **acima** da organização: a **organização pai**. Uma organização filha pode marcar seções como "Herdar" e recebê-las de sua pai — veja [Organizações pai e filha](organisations-mere-fille.md). A cadeia efetiva de um dispositivo torna-se: organização pai → organização → grupo → dispositivo, sempre seção por seção, e a procedência nomeia a tela de origem.

Duas regras completam o conjunto:

- o login único, o diretório LDAP e os domínios de e-mail verificados não são herdados: cada organização configura os seus;
- a profundidade da árvore de organizações é delimitada: uma ascendência profunda demais é recusada em vez de lida indefinidamente.

:::

## Quem pode escrever o quê

| Política | Direito exigido |
| --- | --- |
| Política da organização | `policy.manage` |
| Política de um grupo | `policy.manage` |
| Política de um dispositivo | `policy.manage` |
| Política DLP, em qualquer nível | `dlp.manage` para preparar um rascunho, `dlp.publish` para publicá-lo |

O direito por si só nem sempre basta: as configurações que expõem conteúdo — ativar a coleta de texto, relaxar uma proteção de privacidade — exigem uma **autenticação MFA recente**, qualquer que seja o nível de onde a modificação parte.

Veja também: [Shadow AI](../administration/shadow-ai.md), [Grupos de dispositivos](../fleet/groupes.md), [Dispositivos](../fleet/postes.md).

:::enterprise

[Bloqueio de extensões do navegador (Enterprise)](../administration/extensions-navigateur.md).

:::
