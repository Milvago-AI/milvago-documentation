---
sidebar_position: 9
title: Bloquear extensões de IA do navegador
tags: [Enterprise]
---

# Bloquear extensões de IA do navegador

Em **Administração → Shadow AI → Extensões do navegador**, o bloco **Extensões do navegador** permite ao administrador desativar as extensões oficiais do Claude e do ChatGPT cobertas por este controle. O acesso exige `policy.manage`.

1. Ative **Bloquear Claude in Chrome**, **Bloquear ChatGPT no navegador**, ou ambos.
2. Selecione **Salvar as alterações**.
3. Aguarde a sincronização do dispositivo aprovado e, depois, a atualização das políticas da máquina pelo navegador. Reinicie o navegador se necessário.
4. Consulte **Acompanhamento dos dispositivos**. Um relatório com falha ou desatualizado deve ser investigado antes de considerar o dispositivo protegido.

Os dois controles vêm desativados. O bloqueio também atinge extensões instaladas **antes do Milvago Enterprise**: a extensão existente deve ficar inutilizável e uma nova instalação deve ser recusada depois que o navegador aplicar a política. O bloqueio não depende de a extensão Milvago estar carregada.

## Entender o acompanhamento dos dispositivos

A tabela mostra a extensão e o navegador, o estado e **O que fazer**. **Verificar o agente** significa que a compatibilidade não foi informada; não comprova se o navegador está bloqueando algo. Atualizar somente a aplicação web não atualiza o agente do dispositivo. Instale ou repare o agente Enterprise atualizado com o serviço **Milvago Native Collector**.

Os **Detalhes técnicos** contêm a revisão informada, a revisão esperada e o código de diagnóstico. A falta de relatório aparece como **Não informado**, e não como revisão zero. São revisões de configuração, não versões de extensão. O acompanhamento é atualizado a cada 30 segundos e trata apenas de configurações salvas. Os relatórios agregados mostram contagens sem nomes de dispositivos nem detalhes técnicos.

O acompanhamento dos dispositivos é paginado: use **Avançar** e **Anterior** para examinar outros dispositivos da organização, grupo ou dispositivo selecionado. As contagens agregadas abrangem todo o escopo selecionado, e não apenas a página exibida.

## Alvos exatos e navegadores cobertos

| Controle | Extensão oficial | Identificador Chromium |
| --- | --- | --- |
| Claude | Claude in Chrome | `fcoeoabgfenejglbffodgkkbkcdhcgfn` |
| ChatGPT | ChatGPT, publicada pela OpenAI | `hehggadaopoacecdllhhajmbjkdcmajg` |

O alvo ChatGPT é a extensão de controle do navegador, não o ChatGPT search. Extensões de terceiros com nomes parecidos ficam fora deste catálogo.

As políticas da máquina cobrem Chrome, Edge, Chromium, Brave, Vivaldi e Arc nas plataformas Windows/Linux disponíveis. O Arc não é compatível com Linux. A qualificação depende da versão do navegador e das fontes de políticas dele; **Política gravada** não comprova que o navegador aplique o bloqueio.

O Firefox informa **Não aplicável**: nenhum equivalente oficial das duas extensões foi verificado para o Firefox. O painel de IA integrado dele fica fora destes controles. O mecanismo de mesclagem de políticas do Firefox é mantido para futuros alvos verificados.

## Organização, grupo e dispositivo

Use o mesmo tópico **Extensões do navegador** em **Parque → Grupos** ou no editor de política do dispositivo. A prioridade é **dispositivo > grupo > organização**, com herança opcional da organização pai.

A seção **Extensões do navegador** é herdada por inteiro. Desmarque a caixa de herança para definir os dois controles localmente; marque-a novamente para seguir o nível superior. Uma exceção do dispositivo pode, portanto, permitir uma extensão bloqueada pelo grupo. Veja [Herança da configuração](../introduction/heritage-configuration.md).

## Estados, remoção e solução de problemas

- **Política gravada**: as configurações da máquina foram gravadas e relidas. Isso não confirma que todos os perfis do navegador as aplicaram.
- **Pendente**: o relatório pertence a uma revisão efetiva antiga.
- **Verificar o agente**: este dispositivo não informou compatibilidade com o novo componente.
- **Indisponível**: falta uma gravação, há um conflito de política ou falta um relatório recente. Confira o motivo e a página de políticas do navegador.
- **Não aplicável**: o bloqueio está desativado, não há alvo oficial ou a plataforma não é compatível.

O serviço privilegiado **Milvago Native Collector** aplica a política assinada e vinculada à máquina. O agente mantém seus privilégios atuais. Uma falha de rede não remove automaticamente um bloqueio adotado. Desativar a coleta não desativa estes controles.

Para desbloquear, desative o controle correspondente e salve no escopo efetivo. O Milvago restaura as entradas anteriores sem sobrescrever alterações posteriores do administrador. Uma restrição externa por GPO, MDM ou nuvem do navegador pode continuar valendo. No Linux, documentos `ExtensionSettings` conflitantes são informados em vez de substituídos silenciosamente.

Para remover o coletor nativo Enterprise no Linux, execute `sudo python3 uninstall-native.py` a partir do pacote antes de remover os arquivos. Isso também interrompe a coleta nativa e restaura as entradas de política do navegador do coletor; conflitos não resolvidos impedem a remoção silenciosa. Para alterar apenas o bloqueio de extensões, use os controles. No Windows, o instalador faz essa restauração durante a remoção.

Uma conta de administrador ou root pode alterar políticas da máquina ou parar serviços. Estes controles não garantem proteção contra uma conta dessas, identidades de extensão desconhecidas ou distribuições de navegador não qualificadas.

O controle de extensões do navegador é integrado ao coletor nativo Enterprise existente: **Milvago Native Collector** no Windows e **milvago-collector.service** no Linux. Não há serviço adicional de políticas do navegador. Ao atualizar uma instalação anterior com um componente separado, ele é parado e removido, preservando o registro protegido das políticas e as restrições adotadas.
