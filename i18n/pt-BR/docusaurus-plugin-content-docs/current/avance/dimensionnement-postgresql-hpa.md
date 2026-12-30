---
sidebar_position: 6
title: Dimensionar PostgreSQL e o autoscaling
---

# Dimensionar PostgreSQL e o autoscaling

O Milvago fornece uma organização compacta com Docker Compose. Esta distribuição não inclui manifestos de implantação Kubernetes, HPAs ou configuração de adaptadores de métricas. As orientações abaixo ajudam o administrador a projetar sua implantação; elas não descrevem um autoscaler instalado nem garantem uma vazão determinada.

## Separar as funções

O [perfil Compose compacto](../installation/docker.md) separa a API, a manutenção, a projeção de presenças e a manutenção das partições. O Enterprise também tem um processo de exportação dedicado. A migração é executada uma única vez antes desses processos; aguarde seu sucesso antes de aceitar tráfego. A configuração Compose base mantém a função combinada `all` quando usada sem a configuração compacta adicional.

Para Kubernetes, planeje essas funções separadamente e forneça as cargas de trabalho, segredos, sondas e redes privadas correspondentes. Execute a migração em um job controlado após drenar a versão anterior. Réplicas adicionais da API não devem iniciar migrações por conta própria.

## Escolher os sinais de escalonamento

Para escalar a API pela CPU, instale o Metrics Server e configure as solicitações de CPU e um HPA. Um alvo de 60% com uma solicitação de `100m` representa, por exemplo, `60m` de CPU média por pod. É um exemplo, não um ajuste de recursos fornecido. Esperas do PostgreSQL podem prolongar as respostas sem aumentar a CPU da API; examine também latência, admissão e saturação do banco.

:::enterprise
A função de manutenção expõe `milvago_export_runnable_partitions` em `/metrics` autenticado. Esse contador global descreve as partições que podem trabalhar agora, principalmente os pares organização/destino; ele não conta eventos. Um bloqueio PostgreSQL serializa cada partição: adicionar processos de exportação ajuda quando várias partições podem trabalhar.

Um adaptador de métricas externas pode usar esse contador após a coleta pelo Prometheus. Use o máximo das observações recentes entre réplicas de manutenção para evitar contar várias vezes o mesmo total global. Uma observação completa é exposta por no máximo 45 segundos; dados ausentes ou vencidos devem permanecer desconhecidos em vez de se tornarem zero. Use `milvago_export_snapshot_timestamp_seconds` para verificar a atualização.
:::

Mantenha `/metrics` na rede privada e seu token de acesso em um segredo. Um `ServiceMonitor` exige o Prometheus Operator; configure uma coleta autenticada equivalente com outro coletor. Forneça a configuração do adaptador e verifique sua métrica externa antes de conectá-la a um HPA.

Escolha o mínimo de réplicas, as regras de aumento e a estabilização de redução com base em carga representativa. Inclua o tempo de inicialização e a capacidade PostgreSQL: um pico breve pode terminar antes que os novos pods sejam úteis. Consulte o [HPA do Kubernetes](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/) para seu funcionamento e configuração.

### Carga de assinatura de políticas híbridas

Se estiver testando o canal híbrido, colete as métricas de `/metrics` da API com o token de monitoramento definido em `MILVAGO_METRICS_TOKEN`. Compare os aumentos desses contadores no mesmo intervalo em cada réplica.

- `milvago_policy_document_total` conta as respostas com a política completa. `milvago_policy_proof_only_total` conta as atualizações em que o agente pode reutilizar a política assinada.
- `milvago_signing_queued_total` conta as solicitações que aguardaram uma assinatura de política ou catálogo. `milvago_signing_refused_total` conta as recusas porque a fila estava cheia, o prazo de espera expirou ou o cliente cancelou a solicitação enquanto aguardava.
- `milvago_agent_public_rejections_total` conta as solicitações dos agentes recusadas na API pública em modo estrito. Se o número aumentar após uma implantação, confira o perfil instalado e os dois endereços dedicados aos agentes.

Cada processo da API assina até dois documentos de longa duração por vez. As provas de curta duração não passam pela fila. Consulte `milvago_signing_waiting` para ver o número de solicitações em espera e `milvago_signing_reserved_bytes` para ver o volume reservado. A fila aceita até 62 solicitações ou 2,25 MiB, conforme o limite atingido primeiro. Cada catálogo reserva 384 KiB. Uma solicitação de política sem hash anterior pode aguardar quatorze segundos e as demais cinco segundos. Se as recusas e as respostas HTTP 503 aumentarem ao mesmo tempo, faça as instalações em etapas e verifique os limites de CPU. Mantenha a verificação de assinaturas ativada.

Com documentos de 96 KiB, o limite em bytes permite manter 24 solicitações em espera. Monitore as duas métricas quando o tamanho das políticas mudar.

#### Alertas do Prometheus

Adicione o arquivo `deploy/monitoring/hybrid.rules.yml` do repositório do servidor a `rule_files` no Prometheus. Execute `promtool check rules deploy/monitoring/hybrid.rules.yml` antes de recarregar a configuração. Use o rótulo de destino `milvago_hybrid="true"` apenas nas instâncias da API que devem oferecer o canal híbrido. Confira as regras no Prometheus e o encaminhamento das notificações no Alertmanager.

As regras detectam uma fila com carga persistente, recusas de assinatura repetidas e erros na migração do cofre. Se uma migração falhar, verifique os registros de manutenção e os tempos de espera do banco de dados antes de retirar uma chave. Monitore também o processo que executa a migração.

`milvago_channel_renew_before_seconds` indica o primeiro prazo de renovação em segundos Unix. Ele considera o tempo necessário para a autoridade emitir um novo certificado de dispositivo. Programe a renovação ao receber o aviso de 14 dias. As últimas 24 horas e qualquer atraso são críticos. Se a métrica faltar por três minutos em um destino marcado, verifique a coleta, o token e a configuração do canal. Monitore separadamente os destinos que desaparecerem da descoberta de serviços.

Teste o envio de notificações com um alvo isolado e um receptor dedicado. Mantenha o alvo configurado e remova temporariamente a métrica de renovação dos dados de teste. Após três minutos e os intervalos configurados de avaliação e agrupamento, confirme o recebimento de `MilvagoHybridChannelMissing` com gravidade `critical` para a instância correta. Restaure a métrica. Se os avisos de recuperação estiverem ativos, confira se o receptor recebe o estado `resolved` para a mesma instância. Novas tentativas de entrega podem gerar duplicatas. Agrupe-as por alerta e instância.

## Prever as conexões PostgreSQL

Cada processo da API tem pools separados para controle, ingestão e console, com **até 28 conexões na configuração fornecida**. A configuração fornecida destina 8 conexões ao controle, 16 à ingestão e 4 ao console. Cada conexão de controle acima de 8 reduz em uma unidade o limite de ingestão. Um limite de controle de 16 deixa 8 conexões para a ingestão e 4 para o console. A autenticação, as verificações de política e a sonda de disponibilidade contam com seu próprio pool quando os outros estão cheios. Os processos dedicados a exportações e manutenção usam até 4 conexões cada. O processo combinado do Compose mantém o mesmo limite padrão.

Os perfis da API fornecidos definem `MILVAGO_API_CONTROL_CONNECTIONS=8`. Escolha um inteiro de `1` a `16` no arquivo `.env` da instalação para alterar esse orçamento. Esse ajuste exclusivo da API tem prioridade sobre `pool_max_conns` e preserva `DATABASE_URL`, credenciais, configurações TLS e as demais opções da URL, inclusive nas atualizações. Sem esse ajuste, o runtime respeita o limite da URL até o máximo de 8. Os processos dedicados a exportações e manutenção mantêm seu limite de 4 e rejeitam o ajuste da API. Tanto `pool_min_conns` quanto `pool_min_idle_conns` devem respeitar o limite efetivo de controle ou a inicialização falha. Os pools do console e da ingestão mantêm a mesma identidade restrita no banco e o isolamento entre organizações, com os mínimos de conexões definidos como zero. As métricas PostgreSQL de conexões somam os três pools.

Defina `MILVAGO_API_EXTRA_INGEST_CONNECTIONS` como um número inteiro de 0 a 4 para adicionar esse número de conexões físicas de ingestão a cada processo da API. Com `MILVAGO_API_CONTROL_CONNECTIONS` em 16 e a opção de ingestão em 4, o orçamento é de 16 conexões de controle, 12 de ingestão e 4 de console. Some as conexões adicionais por réplica da API ao orçamento padrão apresentado abaixo.

Antes de decodificar o conteúdo enviado por um dispositivo, cada processo da API permite 64 solicitações simultâneas por classe e até 64 solicitações adicionais em espera. A espera é limitada a um segundo e não retém conteúdo decodificado nem conexões PostgreSQL. Uma fila cheia ou uma espera expirada produz `503 ingest_busy` com `Retry-After: 2`; os coletores reenviam o mesmo lote com os mesmos identificadores.

Monitore `milvago_ingest_admission_http_active` e `milvago_ingest_admission_http_waiting` em relação aos limites `milvago_ingest_admission_http_limit` e `milvago_ingest_admission_http_waiting_limit`. O contador `milvago_ingest_admission_http_waited_total` conta as solicitações que esperaram; `milvago_ingest_admission_http_queue_rejected_total` e `milvago_ingest_admission_http_wait_timeouts_total` contam as filas cheias e as esperas expiradas. Essas séries usam apenas os rótulos de classe `business` e `technical`. Esperas ou recusas persistentes exigem verificar as esperas dos pools PostgreSQL, os tempos das consultas, o WAL e a latência do armazenamento.

Na abertura de transações, cada processo da API admite até oito solicitações de negócio e oito técnicas simultâneas. Com um limite de controle de 14 a 16, esses limites passam a dez solicitações de negócio e seis técnicas. As duas classes compartilham as conexões físicas do pool de ingestão. Cada classe admite no máximo 256 solicitações, incluindo o trabalho ativo. A espera por uma vaga da classe não usa conexões PostgreSQL. Cada dispositivo tem no máximo uma transação desse tipo no processo. Uma fila cheia, um dispositivo ocupado ou uma espera superior a um segundo produz `503 ingest_busy` com `Retry-After: 2`. Envie novamente o mesmo lote com os mesmos identificadores. As cotas de admissão compartilhadas também se aplicam. Monitore `milvago_ingest_admission_pending`, `milvago_ingest_admission_active` e `milvago_ingest_admission_limit`, com rótulos `business` ou `technical`, junto com as respostas 503.

As cotas dos dispositivos autenticados são contadas no PostgreSQL por dispositivo e rota normalizada, pelo relógio do banco. Todas as réplicas da API compartilham esses contadores; uma reinicialização ou o cancelamento de uma transação de negócio não devolve a admissão. Esses contadores mantêm uma única janela por dispositivo e rota, e são removidos ao excluir o dispositivo. Eles são independentes dos contadores limitados dos acessos anônimos. Se uma janela dos contadores anônimos atingir o limite de chaves distintas, novas chaves recebem `429` até uma nova janela; as chaves já contadas mantêm a cota restante.

As verificações de cota dos dispositivos compartilham commits PostgreSQL em grupos de até 64 solicitações. Cada solicitação continua verificada e contabilizada separadamente; seu processamento de negócio começa somente após a confirmação do commit. Cada processo da API tem uma fila independente de 256 verificações em espera e dois workers que compartilham o pool de controle. Com o orçamento da API fornecido de oito conexões, seis conexões de controle ficam para os outros trabalhos enquanto ambos os workers estão ocupados; as dezesseis conexões de ingestão continuam disponíveis para suas cargas. Se a admissão estiver indisponível, retorna `503`; os coletores tentam novamente com os identificadores originais. Esses grupos não reservam cota futura nem aumentam o orçamento de conexões.

Monitore `milvago_device_admission_pending` e `milvago_device_admission_active` para espera e execução. As taxas de `milvago_device_admission_requests_total` e `milvago_device_admission_batches_total` descrevem agrupamentos tentados, não eventos de negócio aceitos. Aumentos em `milvago_device_admission_failed_batches_total` ou `milvago_device_admission_overload_total` exigem verificar a disponibilidade do PostgreSQL, a replicação, o WAL e a latência do disco. Uma confirmação que falhou não prova que nenhuma cota foi registrada. Essas métricas não contêm rótulos de organização ou dispositivo.

**Orçamento permanente = réplicas da API × 28 + réplicas de exportação × 4 + réplicas de manutenção × 4 + processos de projeção × seu limite de conexões configurado + processos de partições × 1.** A projeção usa 2 conexões no perfil compacto e aceita um limite de 2 a 4. Por exemplo, quatro réplicas da API, quatro de exportação, um processo de manutenção, um de projeção com 2 conexões e um de partições precisam de **135 conexões**, antes de identidade, transições e administração. Um limite de 160 deixa 25 conexões antes desses usos adicionais; verifique o orçamento completo das atualizações.

Defina `MILVAGO_PROJECTOR_CONNECTIONS` como `2`, `3` ou `4` no arquivo `.env` da instalação. Um valor ausente ou vazio mantém `2`; por exemplo, `MILVAGO_PROJECTOR_CONNECTIONS=4` seleciona quatro conexões. Durante uma janela de manutenção, recrie o serviço `projector` com os mesmos arquivos Compose e o mesmo arquivo de ambiente da instalação. Passar de duas para quatro adiciona duas conexões ao orçamento do banco. Um novo usuário de projeção recebe um limite global de quatro conexões; um limite existente válido é preservado. Peça ao administrador do banco para verificar esse limite antes de aumentar o pool e mantenha a soma dos pools que compartilham esse usuário dentro dele.

Adicione os pods extras das atualizações (`maxSurge`), os pods antigos ainda em término, o job de migração, a administração e a supervisão. Inclua o prazo de término configurado nas suas cargas; uma atualização pode exceder o número de réplicas previsto em regime estável. Se Keycloak ou outros serviços compartilharem PostgreSQL, inclua seus pools e as reservas do banco. A instalação compacta fornecida reserva 67 vagas para Community ou 71 para Enterprise com as duas conexões de projeção padrão; esses orçamentos não correspondem a uma implantação Kubernetes replicada. Consulte [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) para o comportamento das atualizações.

Aumentar os pools ou `max_connections` não cria CPU nem vazão de disco. Isso pode aumentar a concorrência e as esperas. Preveja uma margem de conexões e memória, depois verifique seu uso real; veja os [parâmetros de conexão do PostgreSQL](https://www.postgresql.org/docs/current/runtime-config-connection.html).

As atualizações de presença repetidas em um intervalo de quatro segundos são agrupadas. O estado e as credenciais do dispositivo continuam sendo verificados em cada solicitação; uma alteração de usuário, versão ou capacidade declarada é salva imediatamente. Isso não modifica o intervalo de sincronização do agente.

Heartbeats sem lotes de relatórios de detectores podem compartilhar uma transação curta no banco de dados, incluindo metadados de status dos coletores compatíveis com a edição. Cada dispositivo mantém suas verificações de credenciais e status, e a API aguarda um commit confirmado antes de responder com sucesso. Uma transação com falha retorna um erro que permite nova tentativa para todo o grupo; sua cota de admissão independente pode continuar consumida. Lotes de relatórios de detectores mantêm seu próprio caminho de ingestão. Esse agrupamento usa o orçamento de conexões de ingestão existente.

Monitore `milvago_heartbeat_group_pending`, `milvago_heartbeat_group_active` e os contadores terminados em `_requests_total`, `_batches_total`, `_failed_batches_total` e `_overload_total` sob o mesmo prefixo. Eles descrevem tentativas de agrupamento de metadados e pressão na fila; não contam relatórios de detectores aceitos. Não contêm rótulos de organização ou dispositivo. O crescimento persistente da fila ou falhas exige investigar esperas no banco de dados, WAL e latência do armazenamento antes de aumentar as conexões.

A limpeza de retenção confirma no máximo 5 000 linhas raiz por transação, junto com sua auditoria de exclusão. Linhas dependentes também podem ser removidas. A limpeza de autenticações aplica o mesmo limite; os relatórios semanais confirmam uma semana completa por vez. Após uma interrupção, a manutenção continua com as linhas ou semanas restantes. Monitore o atraso da limpeza e a atividade vacuum do PostgreSQL ao reduzir a retenção; a recuperação de espaço é gradual.

Na inicialização, a API carrega indicações de roteamento limitadas para os dispositivos já aprovados antes de aceitar solicitações HTTP. Isso evita tratar como anônima uma frota registrada que compartilha um endereço NAT após reiniciar a API. Essas indicações contêm hashes de credenciais, não os segredos de acesso; cada solicitação continua verificando a credencial e a aprovação atuais no PostgreSQL. As cotas anônimas permanecem inalteradas. A inicialização do roteamento tem um prazo de cinco segundos de acesso ao banco; verifique esse acesso se a inicialização informar que não consegue carregar as indicações de roteamento dos dispositivos.

## Perfil PostgreSQL instalado

A configuração fornecida para o banco de negócio define `max_connections=160`, `shared_buffers=1GB`, `work_mem=16MB`, `temp_file_limit=256MB`, `max_wal_size=1GB` e `wal_compression=lz4`. O banco de identidade separado mantém o limite de 48 conexões. Esses ajustes não reservam recursos do host nem garantem capacidade para uma frota.

Inclua os buffers compartilhados, o cache do sistema, as conexões e a manutenção no orçamento de memória. `work_mem` se aplica a cada operação de consulta e pode se multiplicar com operações concorrentes e workers paralelos. O limite de arquivos temporários se aplica por processo PostgreSQL, não à instância inteira. Consulte os [ajustes de recursos PostgreSQL](https://www.postgresql.org/docs/18/runtime-config-resource.html).

Mantenha `fsync`, `full_page_writes` e `synchronous_commit` ativados. LZ4 comprime as imagens de páginas do WAL sem remover esses controles de durabilidade. `max_wal_size` é uma meta de checkpoint, não uma cota de disco: escritas intensas ou falhas no arquivamento podem reter mais WAL. Monitore o tamanho real e o espaço livre. Consulte os [ajustes WAL](https://www.postgresql.org/docs/18/runtime-config-wal.html).

### Monitoramento restrito do banco

Os instaladores e a inicialização local preparam o monitoramento privado após a migração e antes de iniciar os processos da aplicação. Uma falha de preparação mantém esses processos parados. Após uma atualização, aplique a configuração gerenciada da instalação e planeje reiniciar o PostgreSQL se a pré-carga ou a memória compartilhada mudar.

`pg_stat_statements` acompanha as execuções, inclusive instruções aninhadas, com até 10.000 entradas. A coleta de comandos utilitários e de planejamento permanece desativada; não use os contadores de planejamento para medir a atividade atual. A medição dos tempos de I/O e de I/O WAL está ativada. Consulte as [estatísticas de instruções](https://www.postgresql.org/docs/18/pgstatstatements.html).

Peça ao administrador do banco para conceder `milvago_observer` a uma conta de monitoramento dedicada, conforme seu procedimento habitual de gestão de credenciais. Esse grupo não pode se conectar por conta própria. Não o conceda a contas da API, projeção ou migração. Conecte a conta de monitoramento ao banco de negócio e execute:

```sql
SELECT * FROM milvago_ops.statement_metrics()
ORDER BY total_exec_time DESC LIMIT 20;
SELECT * FROM milvago_ops.io_metrics();
SELECT * FROM milvago_ops.wal_metrics();
SELECT * FROM milvago_ops.wait_metrics();
SELECT * FROM milvago_ops.table_metrics();
```

Essas funções expõem custos, esperas e contadores de manutenção sem texto SQL, parâmetros ou conteúdo de conversas. Os custos SQL se referem ao banco conectado; os contadores I/O e WAL descrevem a instância PostgreSQL. A extensão pode reter SQL representativo: restrinja suas interfaces brutas aos administradores do banco. Compare as variações no mesmo intervalo e considere os reinícios das estatísticas. Configure seu coletor e seus alertas; essa interface não instala um painel.

## Caches MultiXact

Os perfis fornecidos para o banco de dados de negócio definem `multixact_member_buffers=16MB` e `multixact_offset_buffers=4MB`, inclusive com os backups. Inclua esses 20 MiB de páginas de cache compartilhadas no orçamento de memória do PostgreSQL. Para uma instância PostgreSQL administrada separadamente, revise as configurações com o administrador e planeje a reinicialização necessária do banco. Consulte as [configurações de memória do PostgreSQL](https://www.postgresql.org/docs/18/runtime-config-resource.html).

Se os tempos de resposta aumentarem com esperas `MultiXactMember` ou `MultiXactOffset`, compare as variações destes contadores no mesmo intervalo de carga:

```sql
SELECT name, blks_hit, blks_read, blks_written
FROM pg_stat_slru
WHERE name IN ('multixact_member', 'multixact_offset');
```

Relacione-os às esperas de `pg_stat_activity` e à latência da aplicação antes de ajustar os caches. A redução dessas leituras, por si só, não comprova a capacidade de ingestão. Consulte as [estatísticas do PostgreSQL](https://www.postgresql.org/docs/18/monitoring-stats.html).

## Preservar a capacidade e a durabilidade

As cotas de admissão da API são compartilhadas no PostgreSQL: adicionar pods não multiplica o orçamento autorizado. Os lotes de exportação são limitados pelo número de eventos e pelo tamanho JSON; um lote parte sem esperar que esteja cheio. Portanto, os pequenos volumes não esperam um limite de eventos.

O registro de entrega é validado após a confirmação remota. Uma interrupção entre essa confirmação e o commit pode provocar uma retransmissão: a idempotência do registro local não garante uma recepção de rede exatamente uma vez. Consulte [Observabilidade](../administration/observabilite.md) para as regras de entrega.

Dimensione a CPU, a memória e o armazenamento do PostgreSQL com o histórico retido, os índices, o WAL, as limpezas e os backups. Mantenha o autovacuum e as estatísticas atualizados; examine os planos das consultas custosas e as esperas antes de modificar os recursos. Veja a [manutenção do PostgreSQL](https://www.postgresql.org/docs/current/routine-vacuuming.html).

Conte os relatórios de saúde dos detectores separadamente dos eventos de negócio e dos heartbeats, incluindo os relatórios sem observações. Com um relatório a cada 30 segundos, um navegador ativo em cada um de 8000 dispositivos por oito horas produz 7,68 milhões de relatórios por dia, ou 230,4 milhões em 30 dias. Ajuste essa estimativa ao número real de navegadores e horas de atividade. Inclua os recibos dos relatórios, os índices e o WAL no orçamento de armazenamento, e meça os picos e as recuperações de filas além da média diária.

Mantenha `fsync` ativado. O Milvago abre as conexões da aplicação e de armazenamento com `synchronous_commit=on`; essa configuração não estabelece a replicação para servidores secundários. A [documentação do WAL](https://www.postgresql.org/docs/18/runtime-config-wal.html) explica as configurações de durabilidade. Os tamanhos e as retenções devem ser estimados a partir dos dados armazenados, segundo os [requisitos técnicos](../introduction/hardware-requirements.md).

Quando o PostgreSQL informa uma confirmação de replicação incerta, a API retorna `503 database_commit_uncertain` com `Retry-After: 2`. A operação pode já estar armazenada. Os coletores preservam os identificadores do lote ao tentar novamente; para uma alteração no console, atualize o estado antes de enviá-la de novo. Verifique a saúde da replicação e a conectividade do PostgreSQL. Uma resposta bem-sucedida da aplicação não qualifica, por si só, as garantias de failover ou recuperação: teste as falhas previstas e o procedimento de restauração.

### Distinguir as três falhas

- **PostgreSQL temporariamente indisponível**: a API responde `503`. O agente mantém os eventos em seu armazenamento criptografado e os reproduz com os mesmos identificadores. A autorização, a revogação e as cotas nunca passam a um modo permissivo.
- **Perda do armazenamento PostgreSQL**: eventos já confirmados dependem da replicação, dos backups físicos e do [arquivamento WAL com recuperação para um ponto no tempo](https://www.postgresql.org/docs/current/continuous-archiving.html). Prepare essa recuperação e meça de fato seu RPO e seu RTO.
- **Destino OTLP indisponível**: o Milvago mantém os eventos não confirmados pelo receptor e tenta novamente. Se um Collector aceitar e depois retransmitir os lotes, sua própria fila persistente passa a ser responsável pela guarda deles.

A retenção configurada e as exclusões voluntárias continuam prioritárias: uma indisponibilidade prolongada não deve prolongar implicitamente a conservação. A entrega após a recuperação pode ser repetida; os destinos devem aceitar uma semântica de pelo menos uma vez.

### Dimensionar as filas de recuperação

Primeiro, defina a duração de falha que deseja absorver. Para cada fila, estime `vazão máxima observada × tamanho alto de um evento × duração` e acrescente a margem necessária para lotes, índices, gravações temporárias e variações de tráfego. Verifique o resultado no volume real: uma capacidade expressa em lotes não garante duração alguma sem essas medições.

Monitore a fila local dos agentes, a idade da exportação Milvago pendente mais antiga e, para o Collector, `otelcol_exporter_queue_size`, `otelcol_exporter_queue_capacity`, falhas de enqueue e falhas de envio. Alerte antes de 70% da capacidade. Uma fila que cresce continuamente indica um destino mais lento que a entrada; adicionar pods pode então aumentar a pressão sem resolver a causa.

Teste separadamente a recuperação do PostgreSQL, a recuperação de um Collector após reiniciar e uma restauração PITR em um banco de dados descartável. Reconcilie os identificadores confirmados, armazenados e entregues; a simples recuperação das sondas não prova a conservação dos eventos.

### Estimar a largura de banda do enlace da API

Calcule separadamente o tráfego de entrada e o de saída. Para cada rota, meça no mesmo intervalo as requisições por segundo, incluindo as novas tentativas, e o tamanho médio das requisições e das respostas. Em cada sentido, use `Mbit/s = 8 × soma(requisições/s × bytes/requisição) / 1000000` com os bytes daquele sentido. Use os tamanhos medidos no enlace quando disponíveis. Se partir do tamanho dos corpos HTTP, considere os cabeçalhos, o TLS e o transporte.

Com 8 000 agentes enviando um heartbeat a cada cinco segundos, a taxa é de 1 600 requisições/s. Um corpo de 1 000 bytes corresponderia a 12,8 Mbit/s de entrada só para os heartbeats. Some os relatórios de integridade e as consultas de política (cada um a cada 30 segundos por agente na carga de referência), as leituras do catálogo (a cada 60 segundos), o tráfego de negócio e as leituras do console. Converta eventos/s em requisições/s usando o número real de eventos por lote. Durante a recuperação do atraso, conte tanto os lotes reenviados quanto os eventos novos.

Repita o cálculo para o intervalo de maior tráfego. Se os backups compartilham o enlace, acrescente no sentido correspondente os bytes transferidos divididos pela duração da transferência, convertidos em Mbit/s. Confira o orçamento com os contadores da interface durante um pico e um backup reais.

### Crescimento medido das tabelas e do WAL

Uma carga direta no banco de dados para 8.000 estações inseriu 64.000 eventos de negócio, 8.000 registros de cada família (DLP, saúde, descoberta e auditoria) e seus recibos. O conteúdo criptografado incluía 8.000 mensagens de 1 KiB e 1.024 de 16 KiB. O crescimento das tabelas medidas inclui os índices e o armazenamento TOAST.

| Edição | Crescimento das tabelas medidas | WAL gerado |
| --- | ---: | ---: |
| Community | 212,7 MiB | 416,5 MiB |
| Enterprise | 230,1 MiB | 501,1 MiB |

As visões de leitura derivadas estavam vazias durante o teste. Meça o crescimento delas com tráfego real e calcule separadamente o espaço para os arquivos WAL retidos e os backups.

## Planos das consultas históricas

As transações de uma organização e os trabalhos de armazenamento usam planos PostgreSQL personalizados. As datas reais permitem excluir as partições históricas antes de adquirir seus bloqueios de relação. Esse ajuste é local à transação; um heartbeat sem relatórios de detecção mantém o modo habitual de planejamento da conexão. Durante um diagnóstico SQL, reproduza o modo de planejamento da aplicação e examine os bloqueios de relação junto com as linhas percorridas e o tempo de planejamento.

## Manter as partições históricas

O histórico de descoberta, os eventos Shadow AI e seu conteúdo retido, os relatórios de saúde e suas observações de inventário, e os eventos antigos usam partições diárias UTC. Os rastros DLP também usam partições diárias UTC, conforme a própria data registrada. A auditoria usa partições mensais UTC; o mesmo processo prepara o mês atual e os três seguintes. Os eventos e seus dados dependentes mudam juntos durante a migração. Os relatórios de saúde usam a data de recebimento; os eventos de negócio usam a data do evento. Mantenha o serviço Compose `partitions` em execução: ele verifica as partições a cada minuto e prepara sete dias de antecedência com uma conexão de migração. Não expõe portas HTTP nem precisa de credenciais do provedor de identidade ou chaves de conteúdo. A configuração fornecida define `max_locks_per_transaction=1024` e `max_connections=160`; alterar esses ajustes exige reiniciar o PostgreSQL de forma planejada. Verifique o limite de 160 conexões com todas as réplicas e sobreposições de implantação antes de mudar a topologia.

Antes de atualizar um banco existente, faça um backup verificado e programe uma janela de manutenção. O histórico é copiado em lotes confirmados; o acesso pode ficar indisponível até concluir a troca. Se houver interrupção, execute novamente a migração com o mesmo banco e as mesmas credenciais. Não exclua os volumes nem o estado da migração. Uma partição diária ausente produz `503 storage_not_ready` com um prazo de nova tentativa; restabeleça o processo de partições antes de considerar as novas tentativas como ingestão concluída.

Pare todos os processos de API da versão anterior, incluindo os processos combinados `all`, e deixe as solicitações em andamento terminarem antes de executar a migração. Inicie apenas a nova versão depois que a migração concluir com sucesso: os formatos antigos e novos de admissão não devem funcionar simultaneamente.

## Diagnosticar antes de ajustar

| Observação | Verificação útil |
| --- | --- |
| Respostas da API `429` | Identificar a cota atingida e respeitar a retomada indicada; aumentar o HPA não eleva as cotas. |
| Respostas da API `503` | Examinar o código de erro, os logs, a admissão, os pools e a disponibilidade do PostgreSQL. |
| Fila do Collector próxima da capacidade | Verificar a vazão do destino, o espaço persistente e as falhas de enqueue; não aumentar a fila às cegas. |
| Arquivamento WAL atrasado ou com falha | Restabelecer o arquivo e verificar a cadeia de recuperação antes de considerar os eventos confirmados como protegidos. |
| CPU da API limitada, pods prontos | Examinar o throttling e a capacidade dos nós antes de modificar requests, limits ou réplicas. |
| PostgreSQL saturado ou esperas de pool | Distinguir CPU, entradas/saídas, locks e planos SQL; mais pods podem agravar a contenção. |
| Backlog com PostgreSQL disponível | Verificar o número de partições executáveis e as respostas do destinatário; seus `429`, `503` ou prazos de retomada também limitam a vazão. |
| Métrica HPA desconhecida ou vencida | Controlar manutenção, scrape autenticado, labels, adaptador e atualização; não substituir a ausência por zero. |
| Pods adicionais Pending ou não Ready | Controlar os recursos do cluster, os eventos Kubernetes, a imagem e as sondas. |
| Réplicas ainda presentes após um pico | Observar a janela deslizante de 300 segundos e a redução progressiva antes de concluir que há um defeito. |

## Ajustar com uma carga representativa

1. Defina seus objetivos de tempo de resposta da API e de prazo de entrega completo, assim como o tráfego, os destinos e a retenção esperados.
2. Reproduza picos repetidos com um histórico representativo. Meça separadamente o fim da ingestão, o recebimento no destinatário e a validação do registro; verifique os eventos ausentes, as retomadas e os duplicados.
3. Registre as réplicas realmente Ready, CPU/throttling, memória, conexões, esperas do PostgreSQL, pools e tempo de rede. Verifique se os pods adicionados realizam trabalho.
4. Modifique uma única variável justificada por essas medições e compare com carga e histórico idênticos. Não esconda uma saturação simplesmente alongando os tempos de espera.
5. Controle o retorno natural ao mínimo, uma atualização com substituição de pods e a retomada após indisponibilidade antes de manter seus ajustes.
