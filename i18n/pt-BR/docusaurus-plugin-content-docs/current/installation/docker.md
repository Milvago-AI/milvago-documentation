---
sidebar_position: 2
title: Instalação com Docker
---

# Instalar o Milvago Community

Esta página trata do Milvago Community. Para a Enterprise, consulte [Instalação Enterprise](enterprise.md).

## 1. Preparar o servidor

Use um servidor Linux com acesso à Internet, Bash, `curl` e uma conta `root` ou com permissão para usar `sudo`. O comando `curl` precisa estar disponível antes de executar o comando abaixo.

Para acesso compartilhado, escolha o endereço que as pessoas usarão para abrir o Milvago, como `https://milvago.example.com`. Configure o DNS e um proxy reverso HTTPS que encaminhe as solicitações para o endereço IP privado do servidor Milvago na porta **4020**. Permita essa conexão no firewall do servidor. O instalador configura a URL da aplicação; ele não cria registros DNS nem emite o certificado HTTPS.

Confirme que o relógio do servidor está sincronizado, principalmente antes de configurar a autenticação de dois fatores.

A partir do instalador 1.0.3, um comando Docker existente é verificado antes da instalação de pré-requisitos ou pacotes Docker. No WSL, um comando encontrado em `/mnt/` é recusado com instruções para ativar **Docker Desktop > Settings > Resources > WSL integration** para essa distribuição. Se `docker --version` falhar, repare ou remova o comando existente antes de tentar novamente. Um comando Docker do Linux que funciona é preservado; Docker ou Compose ausentes ainda podem ser instalados em distribuições compatíveis.

### Operação em produção

O perfil instalado executa o Keycloak com `start`, em modo de produção, atrás do proxy reverso HTTPS que você fornece. Mantenha esse proxy na frente da porta `4020`, preserve o cabeçalho `Host` e envie `X-Forwarded-Proto: https`.

O Mailpit fica desativado no perfil instalado. Ele está disponível somente pelo perfil `development-mail`, para uso deliberado de desenvolvimento; não é um serviço de e-mail de produção. Configure um servidor SMTP real durante a configuração ou mais tarde em **Administração > Configurações** e envie uma mensagem de teste antes de depender de convites de membros ou de e-mails de redefinição de senha. Sem SMTP, essas mensagens não ficam disponíveis.

Em cada execução, o instalador interrompe um serviço Mailpit de desenvolvimento que já esteja em execução sem excluir suas mensagens capturadas. Ele remove somente a configuração SMTP de fábrica (`mail:1025` com `no-reply@milvago.test`) e preserva as configurações SMTP definidas por um operador.

Os contêineres gateway e development-mail são executados como `65532:65532`, com todas as capabilities do Linux removidas; gateway adiciona somente a capability necessária para vincular sua porta. Use uma conta dedicada de instalação, autorizada a usar `sudo`, mas que não pertença ao grupo `docker`. Mantenha o proprietário de cada volume específico do serviço que possui o volume. Esta instalação não promete Docker rootless. O Docker `userns-remap` ainda não está ativado nem qualificado: teste a sondagem de disponibilidade na rede do host e a propriedade dos volumes antes de ativá-lo.

### Backups e recuperação

O instalador ainda não configura backups automáticos fora do local nem recuperação para um instante específico. Antes de confiar dados operacionais a uma instância, estabeleça e teste um procedimento que cubra PostgreSQL, o serviço de identidade, a configuração privada e as chaves de criptografia da instância. Guarde as cópias fora do servidor e restrinja o acesso às chaves.

Um volume Docker persistente sobrevive à substituição do contêiner; ele não protege contra a perda do host. A recuperação física do PostgreSQL restaura todo o cluster, incluindo o banco de identidade quando ele compartilha esse cluster. Consulte a [recuperação do PostgreSQL](https://www.postgresql.org/docs/18/continuous-archiving.html). Ela também pode reverter alterações de contas, sessões e credenciais MFA. Mantenha o tráfego da aplicação parado até reconciliar as revogações de acesso e as decisões de exclusão vigentes. Uma verificação de backup bem-sucedida não basta para determinar que a recuperação é segura.

## 2. Executar o instalador

```bash
curl -fsSL https://get.milvago.ai | bash
```

Não é necessário conta no GitHub, token ou login em um registro de contêineres. Esse endereço fornece o instalador publicado mais recente; cada instalador fixa uma versão exata do servidor e o digest da imagem.

O instalador verifica os utilitários necessários, entre eles `tar`, `gzip` e os certificados de autoridades. Ele pode instalar pré-requisitos ausentes por meio de `apt-get`, `dnf` ou `yum` e instalar o Docker Engine e o Compose em distribuições compatíveis. Ele pode pedir sua senha do `sudo`. Isso não garante compatibilidade com todas as distribuições ou versões do Linux.

A imagem do servidor é pública. O instalador verifica sua assinatura cosign e confere o SHA-256 do pacote de agentes Community, os manifestos de atualização assinados com Ed25519 e a expiração antes de disponibilizar os downloads do agente.

Cada instalador de versão gerado também fixa os arquivos auxiliares de instalação e a chave pública de verificação das imagens. Ele verifica o conteúdo antes de usá-los. Uma atualização renova esses arquivos gerenciados e preserva o Compose base, o script de inicialização do PostgreSQL e a configuração privada existente. Coloque suas adaptações em outro arquivo de configuração; não edite os arquivos auxiliares gerenciados nem substitua a chave de verificação.

## 3. Escolher acesso local ou público

Na pergunta:

```text
Milvago public URL [http://localhost:4020]:
```

Para acesso compartilhado, informe o endereço público completo:

```text
https://milvago.example.com
```

O prefixo `https://` ou `http://` é obrigatório. Você pode incluir uma porta, mas não caminho, consulta nem fragmento. Uma URL inválida interrompe o instalador com uma mensagem explicativa. Ele não adiciona o protocolo automaticamente. Esse modo público vincula o gateway à rede do host na porta `4020`; mantenha o proxy reverso HTTPS à frente dele.

Deixe a pergunta vazia para uma instalação local. Ela usa `http://localhost:4020` e vincula a porta `4020` somente a `127.0.0.1`. Um valor explícito `http://localhost:4020` ou `http://127.0.0.1:4020` seleciona o mesmo modo local. O modo local não abre portas adicionais no host; a aplicação e o serviço de identidade permanecem internos.

Abra uma instalação local em um navegador no próprio servidor. De outro computador, crie primeiro um túnel SSH e depois abra `http://localhost:4020` localmente:

```bash
ssh -L 4020:127.0.0.1:4020 usuario@servidor
```

A pergunta é lida do terminal mesmo quando o script é enviado por pipe ao Bash. Sem terminal de controle e sem URL fornecida, o instalador seleciona o modo local.

### Informar a URL diretamente

Para pular a pergunta, informe a URL ao Bash no mesmo comando:

```bash
curl -fsSL https://get.milvago.ai | MILVAGO_PUBLIC_URL=https://milvago.example.com bash
```

Substitua o endereço de exemplo pelo seu. A mesma validação se aplica. Isso pula a pergunta da URL; não dispensa a autenticação `sudo` quando necessária. Sem terminal, `MILVAGO_PUBLIC_URL` é obrigatória.

Para uma instalação local não interativa, defina a variável vazia:

```bash
curl -fsSL https://get.milvago.ai | MILVAGO_PUBLIC_URL='' bash
```

O modo localhost padrão está disponível a partir da versão `1.0.2` do instalador.

Em uma execução posterior, o instalador preserva a URL configurada. Ele para se uma URL fornecida, inclusive uma mudança entre modo local e público, entrar em conflito com ela; altere-a em **Administração > Configurações**.

## 4. Concluir a configuração

Quando a instalação terminar:

1. Abra a URL exibida pelo instalador.
2. Consulte `MILVAGO_SETUP_TOKEN` no arquivo privado `.env` no caminho indicado pelo instalador. Uma instalação nova normalmente usa `$HOME/milvago-community`. Quando executado a partir de uma cópia existente do repositório do Milvago, o instalador pode usar esse diretório. O caminho absoluto informado em `MILVAGO_DIR` tem prioridade.
3. Insira esse token de configuração no assistente do navegador e conclua a configuração, incluindo a criação da conta de administrador. É um token de configuração do Milvago, não um token do GitHub.
4. Consulte [Instalar os componentes](composants.md) para registrar o primeiro dispositivo.

Mantenha o arquivo `.env` privado. Ele contém os segredos da instância.

## Instalar uma versão específica

Para escolher uma versão explicitamente e verificar os arquivos baixados antes de executar, use a URL exata da versão. Para o servidor **1.0.5**, que usa o agente e a extensão Community **0.6.4**:

```bash
mkdir -p milvago-install && cd milvago-install
release_url=https://github.com/Milvago-AI/milvago-server/releases/download/v1.0.5
curl -fLO "$release_url/install-private.sh"
curl -fLO "$release_url/SHA256SUMS"
curl -fLO "$release_url/release.json"
sha256sum --check SHA256SUMS
bash install-private.sh
```

Execute o instalador somente se ambas as verificações de checksum indicarem `OK`. O nome `install-private.sh` é histórico; esses downloads não exigem credenciais do GitHub.

## Atualizar uma instalação existente

O instalador e a inicialização a partir das fontes com `--start` usam o perfil compacto.
A API, a manutenção, a projeção de presenças e a manutenção de partições são executadas
separadamente; o Enterprise também tem seu processo de exportação. O serviço pontual
`migrate` prepara o armazenamento e inicializa a instância antes de iniciar a API.
A API não recebe credenciais de migração. PostgreSQL e Keycloak devem estar prontos antes
dessa inicialização.

O perfil gerenciado armazena o Keycloak em um cluster PostgreSQL separado. Durante uma atualização, o instalador interrompe a aplicação, o serviço de identidade e os processos de armazenamento antes de preparar ou transferir os dados de identidade, e verifica essa etapa antes de iniciar o Keycloak. Preserve os volumes `database`, `identity-database` e `identity-state`, junto com a configuração privada e as chaves de criptografia da instância. Se a preparação da identidade falhar, mantenha o tráfego interrompido, corrija a causa e execute novamente o mesmo instalador. Não exclua esses volumes nem ignore a verificação de identidade.

Para executar o Compose manualmente, adicione `compose.compact.yaml` depois do arquivo base
e antes da configuração privada gerada, mantendo o mesmo arquivo de ambiente. O instalador
gerencia o perfil compacto; coloque suas adaptações em outro arquivo de configuração.
Se a migração falhar, consulte os logs do serviço `migrate`, corrija a causa e execute novamente
o mesmo instalador ou inicializador. Preserve os pontos de retomada confirmados e os volumes
do banco.

Esse perfil funciona em um host. Com uma API e os limites fornecidos para os processos e o
serviço de identidade, reserve 67 conexões PostgreSQL no Community ou 71 no Enterprise,
incluindo as margens de inicialização e operação. Cada réplica adicional ou substituição
simultânea exige recalcular o orçamento; esses números não qualificam um tamanho de frota.

Planeje uma janela de manutenção. O instalador e o comando de inicialização local com `--start` drenam as APIs e os processos de armazenamento antigos antes de criar o usuário de projeção e iniciar a nova versão. As chaves de sessão e conteúdo, a configuração de identidade e os volumes do banco são preservados. As credenciais de projeção ausentes são geradas separadamente; as existentes não são renovadas.

A preparação do armazenamento pode demorar mais que uma reinicialização comum. A migração tem um prazo de 30 minutos, e o instalador aguarda essa etapa antes de informar que o serviço está pronto. Se o prazo de inicialização terminar, consulte os logs da migração e reinicie com a mesma configuração; os pontos de retomada confirmados são preservados. Atualize todas as APIs e os processos de armazenamento para a mesma versão antes de reabrir o tráfego.

Se a validação do papel PostgreSQL falhar, corrija esse papel ou a credencial fornecida e repita a atualização. Não exclua o volume do banco nem forneça uma credencial de proprietário ao processo de projeção. Para PostgreSQL externo, o administrador deve executar a etapa de provisionamento do papel descrita em [Variáveis de ambiente](variables-environnement.md).

Use `/health/live` para verificar se o processo da aplicação está ativo e `/readyz` para verificar a disponibilidade do armazenamento. Quando a projeção está configurada, essa última sonda também verifica as estruturas e índices do banco necessários para a projeção. Se `/readyz` retornar `503` após uma intervenção no banco, consulte os logs do PostgreSQL e da migração e siga o procedimento de atualização acima para executar novamente a migração com a versão correspondente. Preserve os volumes e as credenciais existentes.

### Identificar o componente com falha

- Se `/health/live` responde, mas `/readyz` retorna `503`, o processo está funcionando, mas o armazenamento ainda não está pronto. Verifique o resultado da migração e a disponibilidade do PostgreSQL antes de reabrir o tráfego; preserve o banco e o estado da migração.
- No Enterprise, uma verificação de disponibilidade bem-sucedida não ativa a licença. Uma rota de negócio que retorna `402 license_required` exige uma licença Enterprise válida para essa instância, informada no assistente inicial ou em **Administração > Configurações > Licença**.
- Um `504` do gateway significa que ele não recebeu a resposta do serviço de destino a tempo. Na rede privada dos serviços, compare a resposta da API com a do gateway. Se a API responder normalmente, verifique o endereço de destino do proxy e a conectividade. Se ela também estiver lenta, examine as esperas do PostgreSQL, a latência do armazenamento e a admissão de solicitações antes de aumentar os tempos limite.

## Ativar fontes históricas opcionais

Se você já usa consultas históricas com o layout compacto e `compose.historical.yaml`, ative as fontes desejadas no arquivo de ambiente desse perfil. As cinco opções vêm desativadas e podem ser ativadas separadamente.

- `MILVAGO_HISTORICAL_HEALTH=true` para relatórios de saúde do detector.
- `MILVAGO_HISTORICAL_DLP=true` para decisões DLP.
- `MILVAGO_HISTORICAL_DISCOVERY=true` para eventos de descoberta.
- `MILVAGO_HISTORICAL_INVENTORY=true` para o inventário de IA.
- `MILVAGO_HISTORICAL_CONVERSATIONS=true` para o histórico de conversas.

Use a mesma versão e o mesmo arquivo de ambiente para a API, os jobs de migração e todos os processos históricos. O perfil histórico executa `schema-migrate` para preparar o armazenamento antes de `migrate` inicializar a instância. Aguarde o sucesso dos dois jobs antes de reiniciar a API, `historical-worker`, `historical-maintenance` e `identity-maintenance`. Se um deles falhar, mantenha o tráfego interrompido, consulte os logs e repita a mesma configuração. Preserve os volumes, as chaves e as credenciais separadas do perfil histórico. A API mantém sua conta restrita no PostgreSQL.

Agende a migração de descoberta para uma janela de manutenção. Ela adquire bloqueios no PostgreSQL sobre o registro particionado de descoberta ao adicionar o registro de admissão dos eventos.

O processamento histórico, sua limpeza e a manutenção da retenção de identidades usam uma conexão PostgreSQL cada um. Inclua as três no orçamento de conexões do layout compacto. O processo de manutenção de identidades não possui chaves para descriptografar identidades ou conteúdo. Consulte [Consultas históricas](../administration/audit.md) para ver como acessar o console.

`HISTORICAL_JOB_RESERVATION_BYTES` define o orçamento lógico de armazenamento reservado por cada nova consulta histórica. O padrão é 16 MiB (`16777216`), e o valor deve ser um inteiro entre 1 MiB e 64 GiB, dentro dos limites por ator, organização e globais já configurados para o perfil histórico. Por exemplo, `268435456` reserva 256 MiB por consulta. Essa configuração não aloca essa quantidade de RAM. Reserve espaço adicional para índices, WAL e backups: a cota lógica não mede o uso total do disco. Aumentar esse valor não amplia os limites salvos do perfil e pode reduzir o número de consultas admitidas simultaneamente.
