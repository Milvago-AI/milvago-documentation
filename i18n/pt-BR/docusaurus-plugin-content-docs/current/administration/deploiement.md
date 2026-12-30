---
sidebar_position: 9
title: Implantação
---

# Implantação

## Acessar as configurações de implantação

Não há uma entrada **Implantação**. Clique em **Administração** > **Configurações** > **Chave de implantação**; no Enterprise também use **Administração** > **Organizações** > a organização > **Chave de implantação**. Você precisa de `deployment_keys.read`.

1. Clique em **Gerar uma chave**, **Girar** ou **Revogar**, conforme o estado exibido.
2. Leia o aviso que descreve o efeito sobre os instaladores já distribuídos.
3. Confirme a ação.
4. Verifique o estado e a data da última rotação no painel; os dispositivos já inscritos não mudam.

Esta página descreve como os **dispositivos** são inscritos: a chave de implantação que autoriza a inscrição, os instaladores que a carregam, e o que chega a um dispositivo após a instalação dele. Para a instalação da própria plataforma (servidor, banco, imagens), veja [Instalação dos componentes](../installation/composants.md).

## A chave de implantação

A chave de implantação autoriza o registro de um dispositivo. No Windows, ela é entregue em um arquivo de provisionamento separado; o MSI não contém segredo da organização. O RPM atual do Linux ainda inclui a chave. Cada dispositivo recebe suas próprias credenciais após o registro. O painel em [Configurações](parametres.md), e na página de cada [organização](organisations.md) no Enterprise, mostra o estado, a criação, a última rotação e o número de instalações.

- **Gerar uma chave** ou **Girar**: baixe depois um novo ZIP do Windows. Os arquivos anteriores e os RPMs Linux deixam de registrar dispositivos. Os já registrados não mudam.
- **Revogar**: nenhum novo dispositivo pode ser registrado até a geração de uma nova chave. Os já registrados não mudam.

Para implantações em larga escala, planeje no máximo **30 solicitações de instalação por minuto por chave de implantação** em `POST /v2/install`. Cada nova tentativa conta. Se o servidor retornar o código HTTP 429, aguarde o próximo minuto e tente novamente com os mesmos dados de provisionamento. O limite de dispositivos da licença continua em vigor.

## Em caso de perda de um dispositivo ou arquivo de instalação

| Item exposto | Ação |
| --- | --- |
| Um dispositivo já registrado | Com `devices.revoke`, revogue esse dispositivo em [Dispositivos](../fleet/postes.md). A rotação da chave de implantação por si só mantém a identidade do dispositivo ativa. |
| Um pacote ou arquivo de provisionamento com a chave de implantação | Com `deployment_keys.read`, `deployment_keys.revoke` e `deployment_keys.rotate`, selecione a organização afetada. Revogue a chave para suspender novos registros ou faça a rotação para continuar com uma nova chave. Retire os pacotes antigos das ferramentas de distribuição e baixe os novos antes da próxima instalação. |
| O dispositivo e o arquivo de instalação | Execute as duas ações. Confira os registros recentes e pendentes dessa organização. Revogue separadamente os dispositivos não autorizados. |

Com `audit.read`, abra o [registro de auditoria](audit.md) da organização afetada. Confira a ação, o alvo e o horário. Não anexe chaves nem arquivos de provisionamento a chamados de suporte.

## Baixar o agente

Confirme a **URL HTTPS pública** em [Configurações](parametres.md) e clique em **Windows ZIP**. Um único arquivo contém o MSI imutável, o script PowerShell correspondente, o JSON de provisionamento desta organização e um `README.md` com o comando de instalação. O download exige `installers.download` e `deployment_keys.read`. Se sua conta usar um segundo fator, o ZIP exige uma verificação com menos de 5 minutos: o console a solicita novamente se necessário e o ZIP é baixado automaticamente. Uma chave de API nunca pode baixá-lo; o RPM Linux não pede nova verificação. O ZIP e o JSON contêm um token de implantação: proteja-os até excluí-los ou girar ou revogar a chave.

Extraia `milvago-windows-package.zip` em uma pasta protegida. Nessa pasta, execute o script como administrador:

```powershell
powershell.exe -NoProfile -File .\milvago-windows-install.ps1 -MsiPath .\milvago-windows-installer.msi -ProvisionPath .\milvago-provision.json
```

Os três caminhos no comando apontam para arquivos do ZIP. Mantenha-os juntos após a extração. Os dois parâmetros do script são obrigatórios; sem eles, o PowerShell solicita `MsiPath` e `ProvisionPath`. O `README.md` incluído repete as etapas de instalação.

O script verifica o hash do MSI, confere a assinatura Authenticode do editor quando um certificado de assinatura está configurado, armazena o MSI e o JSON com acesso exclusivo de SYSTEM e administradores, executa o Windows Installer e remove os arquivos temporários. Abrir apenas o MSI não registra um dispositivo novo porque ele não contém a chave da organização. Os pacotes locais gerados antes da disponibilidade do certificado não têm assinatura Authenticode; use-os somente em um ambiente de teste controlado.

O Linux ainda baixa um RPM específico da organização. A aprovação manual ou por rede continua valendo após a instalação. A extensão do navegador também deve ser distribuída.

## Após a instalação

Um dispositivo inscrito solicita a aprovação dele segundo o modo escolhido, e então recebe a política Shadow AI e as revisões seguintes dela. As atualizações do agente passam por instaladores assinados; a tela de um dispositivo expõe o estado de atualização dele, e a seção "Operações" de [Shadow AI](shadow-ai.md) regula o parque piloto e as versões pausadas quando aberta ao diagnóstico.

:::enterprise

Na Enterprise multiorganizações, cada organização porta a **própria** chave de implantação dela. O administrador de uma organização principal a gira ou a revoga a partir da página da filha, sem mudar para o contexto dela — é o primeiro bloco desta página.

As imagens Docker Enterprise incluem o MSI imutável, seu script de implantação correspondente à versão e um manifesto de atualização assinado. O servidor entrega os mesmos bytes MSI a todas as organizações.

:::

## Preparar um Mac para a autenticação TLS mútua

A autenticação TLS mútua desde a primeira instalação ainda está em validação no macOS. Mantenha o pacote atual em produção. Se o pacote de teste exigir essa autenticação, verifique se o Mac consegue acessar os dois endereços HTTPS, o de registro e o do serviço do agente.

Cada Mac precisa de um segredo aleatório exclusivo de 32 bytes nas Chaves do Sistema, com o serviço `ai.milvago.device-key.v1` e a conta `community` ou `commercial` para Enterprise. Restrinja o acesso ao instalador e ao serviço autorizados. Nunca salve a chave de implantação da organização nessa entrada.

Em um Mac novo, um pacote de teste com configuração automática só cria o segredo local se a entrada não existir. Ao reparar ou retomar a instalação, o agente precisa ler o segredo original. Se as Chaves do Sistema estiverem bloqueadas ou o acesso for negado, verifique as permissões do agente assinado antes de tentar novamente. Não exclua nem substitua essa entrada. Se perder o segredo, siga o procedimento abaixo para substituir o certificado do dispositivo.

Se o Mac estiver aguardando aprovação, mantenha os dados locais de instalação. Aprove o Mac em **Dispositivos** e execute o mesmo pacote novamente nesse Mac.

## Substituir o certificado de um dispositivo

Esta ação está disponível para dispositivos aprovados que já usam certificado. Exige as permissões `devices.approve` e `devices.revoke` e MFA verificada nos últimos cinco minutos. Desativa imediatamente o certificado anterior e mantém o histórico do dispositivo e a chave de implantação da organização.

Se a chave for perdida ou o certificado expirar, primeiro restabeleça o acesso ao armazenamento protegido do sistema. O agente deve manter o estado criptografado. Se o estado tiver sido perdido, revogue o dispositivo e registre-o novamente.

1. No dispositivo, execute o agente com `request-recovery <diretório-de-estado>`. Mantenha a chave privada no dispositivo. Transmita apenas a solicitação JSON pública por um canal autenticado.
2. Nos detalhes do dispositivo, selecione **Substituir certificado**. Confira diretamente a origem e o conteúdo da solicitação com o responsável pelo dispositivo. Cole a solicitação, informe o motivo, confirme e envie. Se for necessário usar MFA, reenvie a solicitação após a verificação.
3. Selecione **Baixar certificado**. Nos dez minutos após a aprovação, passe o JSON baixado ao agente do mesmo dispositivo pela entrada padrão com `finish-recovery <diretório-de-estado>`. Reserve tempo para que o agente ative o certificado antes do fim do prazo.

| O que aconteceu? | Como proceder |
| --- | --- |
| Perda da solicitação ou do arquivo baixado | Execute `request-recovery` novamente no mesmo dispositivo para recuperar a mesma solicitação enquanto a chave protegida estiver acessível. Se perdeu a resposta, peça o arquivo autêntico ao administrador. A renovação automática fica suspensa enquanto o agente aguarda a resposta. |
| Queda de conexão durante a ativação | Preserve o estado local e restabeleça a conexão mTLS. O agente tenta concluir a ativação pendente. No [registro de auditoria](audit.md), procure `device.certificate.recover` e depois `device.certificate.activate` para o mesmo dispositivo. Verifique se o dispositivo voltou a sincronizar a política. |
| A aprovação expirou antes da ativação | Confira novamente a solicitação com o responsável pelo dispositivo. Peça uma nova aprovação da mesma solicitação e importe apenas a resposta mais recente. |
| Erro `409 device_state_conflict` na aprovação | Antes de tentar novamente, confira a organização, o status de aprovação do dispositivo e o certificado atual. Uma ativação anterior pode ter sido concluída. Não edite o JSON nem altere a chave de implantação da organização para resolver esse conflito. |

Para descartar a solicitação local, execute `discard-recovery-request <diretório-de-estado>`. O comando preserva as decisões do servidor e qualquer ativação já preparada. Se perder a chave de recuperação, restabeleça o armazenamento protegido, descarte a solicitação inutilizável e recomece. Nunca aprove uma solicitação descartada.

## Reparar um dispositivo que usa TLS mútuo

Para confirmar um reparo, o agente apresenta o certificado do dispositivo e a chave de implantação atual da organização. Se o dispositivo ainda estiver registrado, ele manterá sua identidade. Um dispositivo revogado permanece bloqueado. Se o dispositivo foi excluído, o reparo não o registra novamente de forma automática. Confirme a exclusão com o administrador antes de fazer um novo registro.

A rotação da chave de implantação invalida os arquivos de instalação anteriores e preserva os certificados dos dispositivos. Se o reparo continuar pendente, confira se o arquivo de provisionamento é o mais recente, se o certificado é válido e se o agente consegue acessar o servidor por TLS mútuo.
