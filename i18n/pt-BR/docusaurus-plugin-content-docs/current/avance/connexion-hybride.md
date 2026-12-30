---
sidebar_position: 7
title: Verificar a conexão híbrida do agente
---

# Verificar a conexão híbrida do agente

Este guia é para quem prepara um **piloto do Community ou do Enterprise em um ambiente isolado**. Os pacotes híbridos ainda estão em validação. Mantenha a versão aprovada nos dispositivos de produção.

Abrir o console por HTTPS permite verificar a conexão do navegador com o console. O agente usa outros dois endereços HTTPS. Confira os dois antes de registrar um dispositivo.

## O que verificar com a equipe de rede

| Etapa | Conexão esperada | Verificação |
| --- | --- | --- |
| Primeiro registro | O agente verifica o servidor e apresenta a chave de implantação da organização. | Use o endereço de registro e um pacote atualizado dessa organização. |
| Após o registro | O agente e o servidor se autenticam por TLS mútuo (mTLS). | Use o endereço de serviço. Cada dispositivo tem seu próprio certificado e sua própria chave privada. |

As duas conexões exigem TLS 1.3, a troca de chaves híbrida `X25519MLKEM768` e a suíte `TLS_AES_256_GCM_SHA384`. O perfil estrito recusa a troca de chaves exclusivamente clássica. Os certificados do canal usam ML-DSA-87. O agente também verifica duas assinaturas em cada documento de política assinado, Ed25519 e SLH-DSA. As provas curtas de atualização da política usam Ed25519 e ML-DSA-87.

## Executar o piloto

1. Peça os dois endereços HTTPS e as respectivas portas ao administrador que preparou o pacote. Confira se o certificado do servidor cobre os dois nomes de host. Permita conexões de saída para os dois endereços. Se precisar de um proxy, use um túnel CONNECT que preserve a conexão TLS até o Milvago.
2. Em cada instância da API, confira as [configurações do canal](../installation/variables-environnement.md). Informe o caminho absoluto do arquivo de configuração privado em `MILVAGO_HYBRID_CONFIG` e defina `MILVAGO_AGENT_CHANNEL_MODE` como `strict`. Com um modo explícito, a API recusa a inicialização se a configuração estiver ausente. Restrinja o acesso ao arquivo à conta de serviço.
3. Instale o pacote assinado correspondente em um dispositivo de teste. Em [Dispositivos](../fleet/postes.md), confira a organização e aprove o dispositivo esperado se estiver pendente. Após a aprovação, aguarde um novo contato. Verifique a sincronização da política e confira cada navegador separadamente.
4. Repita a instalação em um segundo dispositivo. No ambiente isolado, revogue o primeiro. Confira se o servidor recusa a próxima solicitação autenticada desse dispositivo e se o segundo continua sincronizando. Um dispositivo desconectado só toma conhecimento da revogação quando volta a se conectar.

Cada organização tem no máximo uma chave de implantação ativa. A rotação invalida os arquivos de instalação anteriores e preserva os certificados dos dispositivos registrados. Para retirar apenas um dispositivo, revogue esse dispositivo. Em caso de perda da chave ou de expiração do certificado, siga o [procedimento de recuperação](../administration/deploiement.md). A [rotação da chave de criptografia do conteúdo](../administration/confidentialite.md) é uma operação separada.

### Verificar o inventário do Enterprise após uma atualização

Antes de mudar de versão, escolha um dispositivo de teste com um aplicativo do catálogo assinado instalado. Verifique se o dispositivo aparece em [Aplicativos de IA](../monitoring/ai-applications.md). Use versões compatíveis do servidor, da ponte e do coletor, inclusive ao voltar a uma versão anterior.

O coletor híbrido exige as duas assinaturas Ed25519 e SLH-DSA do catálogo de aplicativos. As políticas podem continuar a ser sincronizadas mesmo que o coletor não tenha um catálogo compatível. Ele pode continuar usando um catálogo híbrido já verificado até que expire. Após a atualização, verifique se chegou uma nova observação do dispositivo de teste. Uma linha que já estava na lista não basta para confirmar a retomada do inventário.

### Verificar a política do navegador durante uma interrupção do servidor

Antes de revogar o primeiro dispositivo de teste, verifique cada perfil de navegador gerenciado em um ambiente piloto isolado. Mantenha o agente local e a extensão em funcionamento durante todo o teste.

1. Escolha duas páginas de teste acessíveis sem depender do Milvago. Após sincronizar a política, confirme que o navegador abre a página permitida e bloqueia a outra conforme a configuração.
2. Interrompa apenas a conexão do dispositivo de teste com o servidor piloto enquanto a política assinada estiver válida. Abra as duas páginas novamente em novas abas várias vezes, inclusive após cinco minutos se a política continuar válida. As atualizações locais não estendem a validade da política assinada.
3. Restabeleça a conexão. Em [Dispositivos](../fleet/postes.md), verifique se houve um novo contato do mesmo dispositivo. Confirme a sincronização da política e teste as duas páginas novamente. Se algum resultado mudar, suspenda a implantação e verifique a extensão e o agente local.

Teste a expiração separadamente no Chromium. Escolha uma terceira página de teste em um serviço de IA coberto pela extensão e permitido pela sua política. Confirme que a página abre antes da interrupção. Mantenha a conexão com o servidor piloto interrompida até a autorização assinada expirar. Na próxima verificação da política, a extensão deve bloquear esse serviço. A página permitida fora dos serviços cobertos deve continuar acessível. Restabeleça a conexão e confirme que as regras originais voltam a valer após a sincronização. Se os resultados forem diferentes, suspenda a implantação.

Se o Chromium bloquear um serviço de IA permitido enquanto o dispositivo continua se comunicando com o servidor, verifique a conexão entre a extensão e o agente local. Um contato recente do dispositivo confirma apenas a comunicação com o servidor. Abra o perfil gerenciado do navegador e confira se a extensão e o agente local são da mesma edição. Quando a conexão for restabelecida, teste novamente as três páginas antes de retomar a implantação.

Para testar a revogação, use outro dispositivo de teste que possa registrar novamente. A revogação é definitiva para essa identidade. Desconecte o dispositivo enquanto a autorização estiver válida, revogue-o no console e confira o registro de auditoria. Sem conexão, o dispositivo pode continuar aplicando a última política assinada. Reconecte-o antes que a autorização expire. Depois que o servidor negar o acesso e o Chromium verificar a política novamente, as duas páginas dos serviços de IA devem ficar bloqueadas e a página fora do escopo deve continuar acessível.

Este teste verifica a navegação. Verifique separadamente a inspeção de solicitações antes de confiar nela.

### Verificar as atualizações do Firefox

Se o piloto no Linux ou macOS usar o serviço local de atualização do agente híbrido, o Firefox precisa oferecer suporte a TLS 1.3 com `X25519MLKEM768` e confiar na autoridade de certificação local instalada para o dispositivo. O serviço recusa a troca de chaves clássica. Teste cada perfil gerenciado do Firefox antes de ampliar a implantação.

Em `about:addons`, verifique se a extensão da sua edição está ativa e se a versão corresponde ao XPI assinado fornecido com o pacote. Repita a verificação depois de reiniciar o Firefox. Se a atualização falhar, confira a política TLS do navegador e a instalação do certificado local. Mantenha a validação de certificados ativada. Um contato recente no console confirma apenas a conexão do agente com o servidor.

### Verificar a renovação automática do certificado

Ao sincronizar a política, o agente tenta renovar o certificado do dispositivo se ele ainda for válido e faltarem sete dias ou menos para expirar. Mantenha o dispositivo conectado e verifique se ele consegue acessar o endereço de serviço via mTLS.

Se o servidor retornar HTTP 503 durante a preparação do certificado, o agente poderá continuar usando o certificado atual até que ele expire. O agente aguarda uma hora antes da próxima tentativa automática, mesmo após uma reinicialização. Confira o resultado na primeira sincronização da política após esse prazo. Preserve o estado protegido do dispositivo e a chave de implantação da organização.

No [registro de auditoria](../administration/audit.md), procure `device.certificate.stage` e depois `device.certificate.activate` para o mesmo dispositivo. Confirme se a política foi sincronizada após a ativação. Se o certificado expirar ou o dispositivo perder a chave, siga o [procedimento de recuperação](../administration/deploiement.md).

### Trocar a autoridade que assina os certificados dos dispositivos

Use este procedimento para uma troca planejada durante o piloto. Se suspeitar que uma chave foi comprometida, remova imediatamente a confiança na autoridade afetada e recupere os dispositivos. Mantenha a chave de implantação da organização e a raiz TLS do servidor.

- Prepare uma autoridade ML-DSA-87 distinta para a organização. O certificado deve continuar válido por mais de 30 dias. Na entrada da organização, substitua `issuer_der` e `issuer_pkcs8` pelo novo certificado e sua chave privada.
- Adicione um objeto `previous_issuer` à mesma entrada. Inclua apenas `issuer_der` com o certificado público anterior em formato DER codificado em Base64 e `retire_at` com data e hora UTC no formato RFC 3339. Programe a retirada para os próximos 30 dias, no máximo até o vencimento do certificado anterior. Mantenha a chave privada anterior fora da configuração.
- Coordene a reinicialização de todas as instâncias da API antes de renovar os certificados dos dispositivos. Em cada agente compatível, execute `renew-certificate` com a conta do serviço e informe o caminho do diretório de estado protegido. Confirme uma nova sincronização autenticada da política em cada dispositivo. Remova `previous_issuer` e reinicie todas as instâncias ao concluir a transição.

A autoridade anterior permite verificar os certificados existentes até o prazo definido. A nova assina cada renovação. Se um dispositivo perder o prazo, será necessário recuperá-lo.

### Substituir a raiz TLS do servidor

Agende uma interrupção do piloto. Conclua primeiro qualquer ativação ou recuperação pendente. Mantenha os dois endereços HTTPS, a organização, as chaves de assinatura das políticas e os certificados dos dispositivos.

- Obtenha as impressões digitais SHA-384 das duas raízes por um canal confiável independente. Cada impressão digital abrange o certificado DER completo e contém 96 caracteres hexadecimais minúsculos sem separadores. Use uma nova chave ML-DSA-87 e mantenha a parte privada desconectada da rede.
- Pause a sincronização dos agentes. Se o agente tiver uma raiz incorporada, prepare a versão assinada com a nova raiz para esta operação. Altere todas as instâncias da API para a nova raiz e o certificado de servidor correspondente. Os agentes que confiam apenas na raiz anterior ficarão offline até a migração.
- Execute o comando a seguir com a conta do serviço e acesso à chave do dispositivo. Substitua os parâmetros e forneça apenas o novo certificado público DER pela entrada padrão.

`agent rotate-server-root STATE_DIR OLD_SHA384 NEW_SHA384 < new-root.der`

Reinicie o agente. Verifique uma nova sincronização autenticada da política e a identidade do dispositivo. Em caso de falha, confira as impressões digitais, a versão instalada, o relógio do servidor e os dois endereços HTTPS. Corrija a causa e tente novamente. Nunca restaure um backup de `state.bin` para desfazer a alteração.

## Se a sincronização parar

| Sintoma | Verificação |
| --- | --- |
| O console funciona, mas o registro falha | Confira o relógio do dispositivo, os dois nomes DNS, a cadeia de certificados e a organização do pacote. Preserve o estado criptografado do dispositivo. |
| HTTP 403 na rota pública do agente | No modo estrito, a API pública recusa o tráfego dos agentes. Confira o pacote e os dois endereços dedicados. Reserve o modo `migration` para transições planejadas em que agentes antigos ainda precisem da rota pública. |
| `503 policy_pending` | Aguarde as novas tentativas do agente. Se as recusas persistirem, escalone as instalações e verifique a [fila de assinaturas e os alertas](dimensionnement-postgresql-hpa.md). As novas tentativas não prolongam a validade da política em cache. |
| Contato recente do dispositivo, navegador sem atividade | Abra o perfil gerenciado do navegador e confira a extensão desta edição. Consulte as [verificações do navegador](../fleet/postes.md). |

Para conferir as autoridades de confiança, as configurações do proxy e a reinstalação, consulte a [configuração do agente](agent-configuration.md).
