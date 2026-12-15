---
sidebar_position: 9
title: Bloquear extensões IA do navegador
tags: [Enterprise]
---

# Bloquear extensões IA do navegador

Em **Administração → Shadow AI → Extensões do navegador**. É necessária a permissão `policy.manage`.

1. Ativar **Bloquear Claude in Chrome**, **Bloquear ChatGPT no navegador**, ou ambos.
2. Salvar as alterações.
3. Aguardar a sincronização do dispositivo aprovado e a atualização das políticas do navegador; reiniciá-lo se necessário.
4. Consultar **Acompanhamento dos dispositivos** e resolver erros antes de considerar o dispositivo protegido.

Os dois controles vêm desativados. Eles também afetam extensões instaladas **antes do Milvago Enterprise**: elas devem ficar inutilizáveis e novas instalações devem ser recusadas após a aplicação da política. O controle não depende de a extensão Milvago estar carregada.

## Entender o acompanhamento dos dispositivos

A tabela mostra a extensão e o navegador, o estado e **O que fazer**. **Verificar o agente** indica que ele não informou compatibilidade; não confirma nenhum bloqueio no navegador. Reconstruir a aplicação web não atualiza o agente. Instale ou repare o agente Enterprise atualizado com o serviço **Milvago Native Collector**.

Os **Detalhes técnicos** contêm as revisões informada e esperada e o código de diagnóstico. Sem relatório, zero não é apresentado como revisão aplicada. São revisões de configuração, não versões de extensão. A tabela é atualizada a cada 30 segundos e descreve apenas regras salvas. Os relatórios agregados mostram contagens sem nomes de dispositivos nem detalhes técnicos.

O retorno dos dispositivos é paginado: use **Próximo** e **Anterior** para consultar outros dispositivos da organização, grupo ou dispositivo selecionado. As contagens agregadas abrangem todo o escopo selecionado, além da página exibida.

## Extensões e navegadores

| Controle | Extensão oficial | Identificador Chromium |
| --- | --- | --- |
| Claude | Claude in Chrome | `fcoeoabgfenejglbffodgkkbkcdhcgfn` |
| ChatGPT | ChatGPT, publicada pela OpenAI | `hehggadaopoacecdllhhajmbjkdcmajg` |

ChatGPT é a extensão de controle do navegador. ChatGPT search e extensões de terceiros ficam fora do catálogo.

São usadas políticas da máquina para Chrome, Edge, Chromium, Brave, Vivaldi e Arc nas plataformas Windows/Linux disponíveis; Arc não está disponível no Linux. O comportamento depende da versão e das fontes de políticas do navegador.

Firefox informa **Não aplicável: sem extensão oficial identificada**. Nenhum equivalente oficial das duas extensões foi verificado. Seu painel de IA integrado fica fora do controle; o mecanismo de mesclagem de políticas Firefox fica preparado para futuras extensões verificadas.

## Herança e estados

Grupos e dispositivos têm a mesma seção **Extensões do navegador**. Prioridade: **dispositivo > grupo > organização**, com herança opcional da organização superior. A seção é herdada por inteiro: desmarcar a herança permite definir ambos os controles; marcá-la restaura os valores superiores. Uma exceção do dispositivo pode permitir o que seu grupo bloqueia. Ver [Herança](../introduction/heritage-configuration.md).

**Política gravada** confirma a gravação e releitura das configurações, sem confirmar a aplicação por cada perfil do navegador. **Pendente** indica revisão antiga; **Verificar o agente**, ausência de relatórios do componente; **Indisponível**, erro, conflito ou relatório desatualizado; **Não aplicável**, bloqueio desativado ou ausência de extensão oficial ou plataforma compatível.

O serviço privilegiado **Milvago Native Collector** aplica uma política assinada e vinculada ao dispositivo. O agente mantém seus privilégios. Uma falha de rede não remove um bloqueio adotado; desativar a coleta também não o remove.

Para desbloquear, desativar o controle e salvar no escopo efetivo. As entradas anteriores são restauradas sem sobrescrever alterações administrativas posteriores. Restrições GPO, MDM ou cloud podem continuar. No Linux, fontes `ExtensionSettings` concorrentes geram um conflito explícito.

Para remover o coletor nativo Enterprise no Linux, executar `sudo python3 uninstall-native.py` no pacote antes de apagar arquivos. Isso também interrompe a coleta nativa e restaura as políticas do navegador do coletor. Para alterar apenas o bloqueio de extensões, usar os controles. No Windows, o instalador realiza a restauração. Conflitos pendentes impedem uma remoção silenciosa.

Um administrador local ou root pode alterar políticas ou parar serviços. Não se garante cobertura contra esse acesso, extensões desconhecidas ou distribuições de navegador não qualificadas.

O controle de extensões está integrado ao coletor nativo Enterprise existente: **Milvago Native Collector** no Windows e **milvago-collector.service** no Linux. Nenhum serviço adicional de políticas do navegador é instalado. Ao atualizar uma instalação anterior com um componente separado, ele é parado e removido, preservando o registro protegido e as restrições adotadas.
