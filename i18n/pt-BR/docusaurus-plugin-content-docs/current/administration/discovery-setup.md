---
sidebar_position: 16
title: Configurar a descoberta local
---

# Configurar a descoberta local

Este guia se destina ao administrador que prepara um dispositivo para a descoberta. Ative primeiro as fontes desejadas em **Monitoramento > Inventário de IA** e depois verifique os acessos abaixo. Ativar uma fonte na console não concede permissões adicionais no dispositivo.

Uma VM deve estar visível para a conta do serviço e em execução antes de uma tentativa de acesso convidado. O Milvago não inicia uma VM parada. As ferramentas convidadas são opcionais: use um acesso autorizado existente para examinar os aplicativos da VM. Não coloque credenciais convidadas nas assinaturas de reconhecimento.

Para interpretar os resultados, volte a [Inventário de IA](../monitoring/ai-applications.md).

Nomes e imagens de contêineres continuam sendo indícios de presença. A execução só é exibida quando o canal disponível permite verificação suficiente. No Linux, um mecanismo de contêineres de um usuário também exige informações de processos correspondentes fornecidas pelo sistema. No Windows, as observações da API de contêineres fornecem atualmente indícios de presença; não comprovam execução dentro da VM Linux do mecanismo.

Com Podman rootless, um contêiner pode aparecer no inventário sem ter a execução confirmada se o sistema não conseguir vincular o processo a esse contêiner, por exemplo quando o acompanhamento por grupos de controle (cgroups) estiver desativado. Consulte **Visibilidade** e verifique a configuração do mecanismo e os acessos da conta de serviço antes de interpretar uma execução não confirmada como ausência de IA.

Para containerd sem privilégios no Linux, incluindo um ambiente isolado pelo RootlessKit, o coletor precisa acessar o socket da API local e verificar os processos a partir do sistema hospedeiro. Um caminho padrão é `/run/user/<uid>/containerd-rootless/containerd.sock`. O proprietário do processo e seu grupo de controle devem corresponder às informações do mecanismo para confirmar a execução. Se um namespace, permissões ou socket personalizado impedir a verificação, consulte **Visibilidade**: o nome ou a imagem continuam sendo indícios de presença. Isso não torna acessível um socket oculto dentro de uma VM Desktop.

Para K3s no Linux, o Milvago também verifica o socket containerd local `/run/k3s/containerd/containerd.sock`. Ative a fonte de contêineres para o dispositivo e consulte **Visibilidade**. Confirmar a execução exige acesso à API do mecanismo e informações de processos correspondentes no sistema operacional. Se o K3s estiver em uma VM Desktop, esse socket não fica automaticamente acessível pelo hospedeiro.

## Acessar os contêineres

Docker Desktop e alternativas são visíveis pelas APIs compatíveis acessíveis à conta do serviço. Um mecanismo oculto dentro da VM não se torna acessível automaticamente. Uma VM sem interface exposta pode gerar uma observação de provedor por uma fonte de rede disponível; isso não identifica sua aplicação convidada.

No Windows, os canais API locais compatíveis são `\\.\pipe\docker_engine`, `\\.\pipe\dockerDesktopLinuxEngine` e `\\.\pipe\podman-machine-default`. O canal próprio do Podman permite a descoberta quando o Docker já utiliza seu canal padrão. Nomes personalizados de pipe Podman exigem configuração local por um administrador. O Rancher Desktop exige uma API compatível com Docker ou um socket containerd acessível ao coletor; um mecanismo oculto dentro da VM permanece fora dessa visibilidade. No Linux, links simbólicos para o mesmo socket são coletados como um único ambiente. Sockets distintos e pipes Windows continuam separados mesmo quando informam o mesmo identificador de mecanismo; um mecanismo exposto por canais distintos ainda pode aparecer mais de uma vez.

Para uma API local compatível com Docker em um canal personalizado, crie `config/discovery-runtime-channels.json` no diretório privado do agente. Informe `version: 1`, o `device_id` registrado e uma matriz `channels` de caminhos absolutos de sockets Unix ou pipes Windows locais, por exemplo `\\.\pipe\podman-custom` (escape as barras invertidas no JSON). O arquivo é limitado a 16 KiB e 32 canais. No Linux, o arquivo e todos os diretórios pais devem pertencer a root e estar protegidos contra gravação de usuários; o arquivo deve usar o modo `0600`. No Windows, restrinja o acesso aos administradores e ao serviço do agente. URLs de rede, pipes remotos e comandos são recusados. A descoberta de contêineres também precisa estar autorizada no Milvago. A fonte “Canais de mecanismos configurados” indica se a configuração local foi aceita; a visibilidade dos contêineres informa o acesso efetivo às APIs. Essa configuração não inicia mecanismos nem VMs. A descoberta automática de canais personalizados arbitrários continua indisponível.

```json
{"version":1,"device_id":"<enrolled-device-id>","channels":["/run/custom/podman.sock"]}
```

Nomes de contêineres, referências de imagens e portas publicadas são declarações da API do mecanismo. Ajudam na investigação, mas não atestam o software. Uma interface reconhecida em uma porta publicada do computador não comprova, sozinha, a execução no contêiner declarado.

## Configurar o acesso às máquinas virtuais

No Windows, agentes com inventário de VMs por usuário podem complementar o inventário da conta do serviço com os registros do VirtualBox e as VMs do VMware Workstation em execução de uma conta sem privilégios de administrador com sessão iniciada. Isso não concede acesso ao interior dessas VMs nem comprova a execução de um aplicativo de IA. Contas desconectadas e locais de configuração VirtualBox personalizados podem ficar fora dessa visibilidade. Consulte **Visibilidade** antes de interpretar um resultado vazio.

Configure acessos convidados em `config/discovery-guests.json`, no diretório privado de dados do agente, vinculado ao `device_id` inscrito. Autorize apenas UUIDs conhecidos de VM. O Hyper-V também exige uma credencial protegida em `config/discovery-secrets/<nome>.xml`, criada para a identidade do serviço agente. Não coloque segredos no YAML nem em solicitações API. Somente VMs observadas em execução são consultadas. Após uma recusa de autenticação confirmada, corrija a configuração ou credencial local antes de tentar novamente. Erros temporários, como tempo esgotado ou ferramentas ainda iniciando, são repetidos nas próximas coletas autorizadas. O QEMU Guest Agent usa um canal local do computador sem credenciais do convidado: um canal indisponível volta a ser tentado nas próximas execuções autorizadas e pode se recuperar quando as ferramentas estiverem prontas.

Para o VirtualBox no Windows, defina `hypervisor` como `virtualbox`, `vm_id` como o UUID da VM, `username` como a conta autorizada do convidado e `credential_file` como um nome `<nome>.password`. Armazene apenas a senha dessa conta no arquivo protegido `config/discovery-secrets/<nome>.password`, acessível somente aos administradores e ao serviço do agente. A VM deve estar visível para a conta do serviço, com o Guest Additions ativo e `/usr/bin/python3` instalado. Esse canal não inicia uma VM parada. Um inventário parcial mantém as detecções positivas e indica visibilidade incompleta.

Quando o agente instalado oferecer descoberta HTTP no convidado, ative o reconhecimento HTTP e as duas permissões de acesso ao convidado para verificar também os serviços HTTP que escutam no endereço local IPv4 do convidado Linux VirtualBox autorizado. Não é necessário redirecionar portas para o host nem instalar o Milvago dentro da VM. O agente usa as portas realmente em escuta, inclusive portas alteradas, e os caminhos do catálogo de reconhecimento. Uma interface reconhecida aparece nessa VM; isso não comprova a execução da aplicação nem uma conexão com um provedor externo. Esse caminho não cobre serviços que usam apenas IPv6 ou HTTPS, outros espaços de rede do convidado ou convidados sem acesso autorizado e funcional pelo Guest Additions. Consulte **Visibilidade** quando faltar um resultado. Um serviço lento, um redirecionamento ou uma resposta muito grande deixa a visibilidade incompleta; isso não significa que não existam serviços de IA.

Em um host Linux, os agentes que oferecem descoberta HTTP no convidado podem realizar as mesmas verificações por um canal libvirt/QEMU Guest Agent já configurado. Defina `hypervisor` como `libvirt` e `vm_id` como o UUID da VM no arquivo local de acesso ao convidado. O convidado Linux precisa de `/usr/bin/python3` e de um canal QEMU Guest Agent disponível que permita o comando fixo de descoberta. Ative o reconhecimento HTTP e as duas permissões de acesso ao convidado. As portas realmente em escuta são examinadas sem expô-las ao host. Essa operação não inicia uma VM parada nem instala o Milvago no convidado. Um canal recusado ou indisponível mantém a visibilidade incompleta; revise as ferramentas do convidado e os acessos do host com o administrador do computador.

Para o VMware Workstation no Windows, defina `hypervisor` como `vmware`, `vmx_file` como o caminho local exato do arquivo `.vmx` já presente no inventário, `vm_id` como o identificador desse registro e `credential_file` como um nome `<nome>.json`. O arquivo protegido `config/discovery-secrets/<nome>.json` contém apenas `username` e `password`. Restrinja o acesso aos administradores e ao serviço do agente. O VMware Tools deve estar ativo no convidado Linux. O arquivo de configuração e todos os seus diretórios superiores abaixo da raiz do disco devem ser administrados, por exemplo em uma árvore protegida dentro de Program Files. Proteger somente o último diretório dentro de um perfil de usuário não basta. Configurações modificáveis por usuários são recusadas. Esse canal lê metadados dos processos sem executar comandos no convidado nem iniciar uma VM parada. As duas ativações de acesso continuam necessárias. Um destino de provedor isolado não identifica a aplicação convidada.

Após alterar uma credencial, atualize a data de modificação do arquivo ou edite a configuração local dos convidados para desbloquear um acesso com falha. Ferramentas de implantação que preservam tanto o tamanho quanto a data de modificação não o desbloqueiam automaticamente.

## Examinar distribuições WSL

A existência de uma distribuição WSL e a leitura de seus aplicativos são resultados distintos. Em uma instalação Windows compatível com um coletor de descoberta do sistema associado, a leitura de processos atende atualmente ao WSL 2.6.3. A distribuição já deve estar em execução e seu proprietário Windows deve ter uma sessão iniciada. O Milvago não inicia uma distribuição parada. Outra versão ou uma sessão inacessível pode limitar o resultado ao inventário.

Ative a fonte de máquinas virtuais e as duas permissões de acesso convidado antes de configurar uma distribuição autorizada. No arquivo local de acessos convidados, use `hypervisor: "wsl"` e um `vm_id` formado pelo SID da conta Windows e pelo UUID da distribuição, separados por `/`. Esses identificadores designam o proprietário e a distribuição; os nomes exibidos não os substituem. Nenhuma credencial Linux é fornecida. A distribuição precisa de `/usr/bin/python3`, Python 3.9 ou posterior com seu módulo padrão `ctypes`. O coletor executa uma leitura fixa de metadados de processos, sem instalar um agente Milvago na distribuição.

Após uma coleta autorizada, consulte **Visibilidade** antes de interpretar uma lista de aplicativos vazia. Falta de acesso, versão incompatível ou lista de processos incompleta não comprova ausência. Esta via de descoberta não coleta prompts nem conversas.

## Associar o coletor do sistema Linux

O instalador Linux prepara a conexão dos navegadores das contas locais, incluindo o Firefox, e preserva a configuração existente do administrador. Abra novamente o navegador após a instalação. Se a extensão ainda indicar que o agente está desconectado, peça ao administrador do dispositivo para verificar o pacote instalado e o serviço do navegador antes de ativar outras fontes de descoberta.

Os pacotes Linux que incluem o coletor do sistema o separam do serviço do navegador sem privilégios. Uma nova instalação da organização provisiona sua identidade a partir de uma configuração protegida do administrador. A captura de rede e o acesso a processos de outros usuários continuam exigindo as permissões das fontes correspondentes. Um coletor ausente ou recusado mantém a visibilidade incompleta.

Uma instalação existente preserva sua identidade registrada. Com `discovery.manage` e `devices.read`, abra o dispositivo Linux em **Ambientes** e selecione **Baixar associação do coletor Linux**. Entregue o arquivo ao administrador do dispositivo para importá-lo localmente:

```sh
sudo /opt/milvago-discovery/milvago-discovery-system install-anchor < milvago-linux-binding.json
sudo systemctl start milvago-discovery-enroll.service
```

O arquivo contém o identificador do dispositivo, o endereço do servidor e a chave pública de verificação, sem credenciais do dispositivo. A instalação local protegida fornece a conta do serviço. A importação recusa outra organização ou uma associação existente incompatível; corrija o perfil da instalação antes de tentar novamente. Essa ação não ativa fontes de descoberta.

O pacote Linux atualiza o coletor; atualizar apenas o executável do navegador não atualiza esse componente separado. Sua conexão de registro usa `/etc/milvago-discovery/milvago.toml` para uma CA privada ou um proxy configurados pelo administrador. Configure os acessos de convidados e os canais API de mecanismos personalizados desse coletor em `/var/lib/milvago-discovery/config/`, vinculados ao identificador do dispositivo. As instalações Windows sem um coletor de descoberta separado associado mantêm o diretório de dados do agente. A remoção do componente Linux preserva a identidade e os arquivos modificados pelo administrador.

## Preparar a associação do coletor Windows

Com `discovery.manage` e `devices.read`, abra o dispositivo Windows em **Ambientes** e selecione **Baixar associação do coletor Windows**. Entregue `milvago-windows-binding.json` ao administrador do dispositivo. O arquivo contém apenas o identificador do dispositivo, o endereço do servidor, a chave pública de verificação e a versão do arquivo. Não contém credenciais do dispositivo.

Baixar o arquivo não instala nem inicia serviços, não concede permissões Windows e não ativa fontes de descoberta. O coletor separado precisa estar presente e associado localmente por um administrador. Verifique **Milvago Discovery Community** no Community ou **Milvago Discovery** no Enterprise. Se estiver ausente, peça ao administrador para conferir o pacote e a versão instalados; o download não adiciona o componente a uma instalação anterior. Um coletor indisponível mantém visibilidade incompleta em **Visibilidade**.

Quando esse coletor separado é usado, sua configuração administrada de acessos convidados e canais de mecanismos fica em `%ProgramData%\MilvagoDiscovery\community\config` ou `%ProgramData%\MilvagoDiscovery\commercial\config`, conforme a edição. Use o identificador do dispositivo registrado. A configuração no diretório do agente do navegador não é importada automaticamente para esse componente privilegiado. A descoberta, os acessos convidados e a coleta de conversas mantêm permissões separadas.
