---
sidebar_position: 2
title: Requisitos técnicos
---

# Requisitos técnicos

Esta página apresenta os componentes e recursos a prever para implantar o Milvago Community ou Enterprise. O dimensionamento depende do número de estações ativas, do volume de eventos, dos conteúdos retidos e de seu período de retenção.

## Plataforma do servidor

| Elemento | Pré-requisito de implantação |
| --- | --- |
| Host | Máquina física ou virtual Linux x86-64, com um mecanismo de contêineres Linux |
| Aplicação | Imagem do Milvago correspondente à sua edição; o servidor Go também serve o console web |
| Banco de dados | PostgreSQL, com armazenamento SSD persistente e backups em armazenamento separado |
| Identidade | Keycloak, com um banco dedicado, uma URL pública e um certificado TLS |
| Acesso | Nomes DNS e HTTPS para o Milvago e o provedor de identidade |
| Armazenamento temporário | Diretório gravável para preparar instaladores e atualizações |

Os arquivos Compose do Community e da instalação local do Enterprise especificam **PostgreSQL 19.0** e **Keycloak 26.8.3-0**. Confira as versões da sua distribuição e a disponibilidade das imagens para seu processador, principalmente em ARM64.

Se já usa o PostgreSQL 18, planeje uma [atualização de versão principal](https://www.postgresql.org/docs/19/upgrading.html) para os bancos de dados da aplicação e do serviço de identidade. Teste os backups e a restauração em um ambiente separado antes de trocar a imagem. Nunca inicie o PostgreSQL 19 diretamente no diretório de dados do PostgreSQL 18.

O Milvago não hospeda nenhum modelo de linguagem: **não é necessária GPU nem acelerador de IA**. O console é integrado ao servidor e não requer um serviço Node.js em produção. Os sistemas de destino das exportações Enterprise, como um coletor OTLP ou um SIEM, devem ser dimensionados separadamente.

## Dimensionar CPU e memória

Dimensione em conjunto **Milvago, PostgreSQL e Keycloak**, bem como o sistema host e o mecanismo de contêineres. Esses serviços podem compartilhar uma máquina ou ser hospedados separadamente.

| Ambiente | vCPU | RAM | Espaço em disco |
| --- | ---: | ---: | ---: |
| Laboratório | 1 | 2 GB | 50 GB |
| Produção, menos de 1.000 estações | 2 | 4 GB | 150 GB |
| Produção, a partir de 1.000 estações | 4 | 8 GB | 300 GB |

Esses valores são pontos de partida para um host compartilhado. Ajuste-os conforme o número de eventos enviados por estação, o período de retenção e os picos de atividade. Mantenha o armazenamento do PostgreSQL em SSD, conforme indicado na seção [Armazenamento e retenção](#armazenamento-e-retenção).

Para 8.000 estações, determine CPU, memória e armazenamento com base nas taxas sustentadas de eventos e relatórios técnicos, nas consultas simultâneas e nos conteúdos retidos. Os pontos de partida acima não dimensionam a carga descrita abaixo.

| Componente | Fatores a considerar |
| --- | --- |
| Milvago | Vazão de eventos, sincronizações simultâneas das estações, consultas, relatórios e exportações ativadas |
| PostgreSQL | Volume retido, índices, pesquisas, gravações simultâneas, limpezas e backups |
| Keycloak | Logins simultâneos, renovações de sessão e integrações de identidade |

Reserve memória separadamente para PostgreSQL, serviços Go, Keycloak, proxy reverso e host. Inclua os processos de projeção, manutenção, backup e restauração nesse orçamento.

`work_mem` se aplica às operações de consultas, incluindo workers paralelos. Considere ordenações e hashes simultâneos, buffers compartilhados e manutenção. Veja os [parâmetros de memória PostgreSQL](https://www.postgresql.org/docs/18/runtime-config-resource.html).

Para cada instância PostgreSQL, some as conexões máximas de todos os pools e workers e reserve capacidade para manutenção, backup e administração. O [guia de dimensionamento PostgreSQL](../avance/dimensionnement-postgresql-hpa.md) descreve os parâmetros fornecidos e a interface de monitoramento restrita.

Defina a capacidade a partir de uma carga representativa da sua implantação e mantenha margem para picos de atividade, reinicializações e manutenção. Meça rajadas repetidas com um histórico representativo, cobrindo a ingestão e a entrega das exportações; acompanhe CPU, esperas do PostgreSQL e pools antes de modificar recursos ou réplicas. O número de estações sozinho não basta: a frequência de uso e a retenção de conteúdos influenciam diretamente as necessidades.

O [guia de dimensionamento do Keycloak](https://www.keycloak.org/high-availability/single-cluster/concepts-memory-and-cpu-sizing) completa essa avaliação para o serviço de identidade. Os recursos de compilação de imagens e agentes devem ser previstos separadamente dos recursos de operação.

## Teste curto de carga com 8.000 estações

Um teste de três minutos no Docker Desktop usou 8.000 estações simuladas em uma única organização com 512.000 eventos de negócio pré-carregados. O PostgreSQL foi limitado a 14 vCPUs e 8 GiB de RAM. O processo Go, que hospedava a API, os workers de projeção e o gerador de carga, foi limitado a 10 vCPUs e 3 GiB. Os pools da API permitiram 16 conexões de controle, 8 de ingestão e 4 do console.

O teste processou 278 eventos de negócio e 1.600 sinais de presença por segundo, relatórios de integridade e verificações de políticas a cada 30 segundos por estação e consultas ao catálogo de detecção a cada 60 segundos. As 100 sessões simuladas do console enviaram 10 requisições por segundo no total. As 1.800 requisições do console foram concluídas com sucesso. O p95 máximo do console foi de 506 ms e o p99 máximo, de 544 ms. Os 48.000 relatórios de integridade ficaram visíveis em menos de cinco segundos após a confirmação da ingestão.

A carga medida usou metadados de negócio com a coleta de conteúdo desabilitada. Use esses números como referência para as condições do teste. Verifique a carga sustentada, os dados históricos, os picos de recuperação, os acessos simultâneos e o crescimento do armazenamento antes de dimensionar uma implantação real.

As três amostras coletadas durante a carga curta registraram até cerca de 8 GiB de memória para o PostgreSQL e 0,59 GiB para o processo Go. O volume de dados do teste atingiu 6,0 GiB ao longo da execução completa. Em outro teste de leitura a frio, com 4.096.000 eventos pré-carregados, o PostgreSQL atingiu o limite de 8 GiB e o volume de teste chegou a 16,8 GiB. Essas medidas correspondem aos dois conjuntos de dados e ao armazenamento do ambiente de teste.

### Teste Enterprise de cinco minutos com um histórico maior

O teste Enterprise de 30 de novembro de 2026 usou rotas HTTP isoladas, credenciais sintéticas, o esquema `2026110563`, 4.096.000 eventos de negócio pré-carregados, 8.000 estações simuladas e 100 sessões do console. O limite do PostgreSQL era de 18 vCPUs. Os pools da API permitiam 16 conexões de controle, 12 de ingestão e 4 de leitura. O gerador enviou 83.400 eventos de negócio, 480.000 heartbeats, 80.000 relatórios de integridade, 80.000 solicitações de política e 40.000 solicitações de catálogo. Ao final, o banco continha 4.179.400 fatos e a mesma quantidade de recibos. Em 3.000 leituras do console, o maior p95 foi de 644 ms e o maior p99 foi de 783 ms.

Nessa configuração, o teste com o triplo da taxa nominal parou após 15,07 segundos, quando a atualização do Shadow há mais tempo na fila ultrapassou cinco segundos de espera. O teste de recuperação do atraso parou após 18,33 segundos, quando a fila do gerador ficou cheia. Esses números servem de referência em carga nominal. A capacidade nos picos, a taxa de recuperação do atraso e o dimensionamento para carga sustentada ainda precisam ser medidos nessa versão.

Uma segunda compilação com o mesmo esquema incluiu um índice para a exclusão de relatórios de integridade. Nessa versão, a fila do gerador ficou cheia após 36,97 segundos de carga nominal, e sete solicitações ficaram sem envio. No pico de carga, a atualização do Shadow há mais tempo na fila chegou a 5,335 segundos de espera. A recuperação do atraso parou após 15,73 segundos, com três solicitações sem envio. A capacidade sustentada para 8.000 dispositivos ainda precisa ser demonstrada nessa versão.

Em 1º de dezembro, a versão com a correção de retenção de DLP completou cinco minutos a 278 eventos de negócio por segundo. Cada um dos 83.400 eventos tinha um recibo correspondente. Em 3.000 leituras do console, o maior p95 por rota foi de 764 ms e o maior p99 foi de 906 ms. Durante os 299 segundos de tráfego medidos, o PostgreSQL usou em média 12,33 núcleos. A API e o gerador de carga sintética compartilharam um contêiner que usou em média 7,24 núcleos.

No pico de carga, a atualização do Shadow há mais tempo na fila esperava havia 5,413 segundos, e o teste parou após 10,92 segundos. A recuperação do atraso parou após 9,78 segundos quando a consulta HTTP de inventário atingiu o tempo limite ao verificar a visibilidade após a confirmação de recebimento. A capacidade sob carga sustentada ainda precisa ser validada.

## Armazenamento e retenção

Planeje armazenamento SSD persistente para o PostgreSQL. Seu volume deve cobrir os dados da aplicação, os índices, os logs de transação (WAL), os dados de identidade e o espaço necessário para manutenção.

Para estimar o volume de eventos, use a fórmula a seguir:

**Estações ativas × eventos por estação por dia × dias de retenção × tamanho médio de um evento armazenado no banco.** O tamanho de uma mensagem OTLP transmitida é distinto dessa fórmula; ele não representa nem o volume armazenado nem o crescimento do PostgreSQL.

Adicione os conteúdos retidos, inventários, auditorias e índices se ainda não estiverem incluídos nesse tamanho médio. Eventos e conteúdos podem ter períodos de retenção diferentes. Preveja também espaço para imagens, instaladores e logs operacionais.

Os backups devem dispor de armazenamento separado e de um procedimento de restauração verificado. Mantenha espaço livre para migrações e picos de gravação; uma limpeza de dados não reduz necessariamente de imediato o tamanho do volume PostgreSQL.

Por exemplo, 8.000 estações enviando 1.000 eventos por dia produzem os volumes abaixo. A coluna de conteúdo ilustra uma carga útil criptografada retida de 4 KiB por evento:

| Retenção | Eventos | Apenas carga útil do conteúdo criptografado |
| --- | ---: | ---: |
| 30 dias | 240 milhões | Cerca de 0,98 TB |
| 365 dias | 2,92 bilhões | Cerca de 11,96 TB |
| 1.095 dias | 8,76 bilhões | Cerca de 35,88 TB |

Aqui, 1 KiB equivale a 1.024 bytes e 1 TB a 1.000.000.000.000 bytes. Ajuste a estimativa às configurações de coleta, à proporção de eventos com conteúdo, ao tamanho criptografado e à retenção dos conteúdos. Meça a compressão dos dados criptografados armazenados antes de contar com uma economia.

Conte separadamente os relatórios de saúde dos detectores e as observações de inventário, conforme o número real de navegadores ativos e a frequência dos relatórios. Inclua relatórios sem observações, seus recibos, auditorias e visões derivadas. Aumentar a retenção preserva os dados coletados ainda elegíveis; não ativa a coleta de texto nem recria dados excluídos.

As capacidades iniciais de disco acima não dimensionam essa carga. Meça os bytes armazenados por evento, inclua todos os índices e cada réplica e acrescente WAL e backups separados. Inclua também o processo de projeção no orçamento de CPU e memória; ele usa seu próprio pool PostgreSQL limitado.

Um teste de armazenamento inseriu 100.000 eventos de negócio. Os metadados, os recibos e seus índices cresceram, em média, 1.628 bytes por evento no Community e 2.055 no Enterprise. Uma amostra separada de 10.000 mensagens criptografadas com 1 KiB de texto cada acrescentou, em média, 1.726 bytes por mensagem nas duas edições.

Com essas médias, 240 milhões de eventos ocupariam cerca de 391 GB no Community ou 493 GB no Enterprise para metadados e recibos. Reter uma mensagem semelhante por evento elevaria as estimativas para 805 GB e 907 GB, respectivamente (GB decimais). Calcule separadamente o espaço para projeções, outras famílias de dados, WAL, manutenção e backups.

## Desempenho do armazenamento e margem disponível

Meça as taxas de leitura e gravação, IOPS e latência no armazenamento previsto, com ingestão, consultas, checkpoints, autovacuum e backups simultâneos. Conte separadamente as gravações no destino dos backups e a restauração quando compartilharem o host ou caminho de armazenamento.

Os contadores I/O do PostgreSQL não distinguem leituras atendidas pelo cache do sistema de leituras físicas do disco. Compare variações no mesmo intervalo e considere as zeragens de contadores. Veja as [estatísticas PostgreSQL](https://www.postgresql.org/docs/18/monitoring-stats.html).

Reserve separadamente dados, WAL, backups e espaço de manutenção. Mantenha `fsync=on`, `full_page_writes=on` e `synchronous_commit=on`. O WAL pode ultrapassar `max_wal_size` por atraso de arquivamento ou slots de replicação retidos. Veja os [parâmetros WAL](https://www.postgresql.org/docs/18/runtime-config-wal.html).

Uma medição no Docker Desktop ou em uma máquina virtual descreve esse caminho de armazenamento e caches. Verifique o host de produção previsto com histórico e conteúdos representativos antes de considerar suficientes seus recursos de CPU, memória ou disco. Logins simultâneos, TLS, exportações ativadas e configurações de coleta também influenciam o resultado.

## Implantação com Docker

Para uma instalação de produção, configure TLS, os nomes DNS, o relay SMTP, os segredos e os volumes persistentes. O arquivo Compose fornecido inicia o Keycloak no modo de produção (`start`) e oferece um servidor de e-mail de teste. Conecte um relay SMTP de produção antes de colocar a instalação em serviço.

## Estações equipadas com o agente

Os pacotes de instalação têm como alvo **Windows x64** e **Linux x86_64**. A matriz de navegadores e os modos de serviço Windows/Linux são detalhados em [Arquitetura técnica](architecture.md).

Preveja espaço para os binários, o estado local, os logs e a coexistência das versões antiga e nova durante uma atualização. As necessidades de memória da estação também incluem o navegador e sua extensão. No Enterprise, considere os serviços de coleta e filtragem ativados.

A fila off-line principal tem por padrão o limite de **10.000 eventos e 8 MiB serializados**. Ela reúne eventos legados e de Shadow AI; esse limite não se aplica a toda a memória nem a todo o armazenamento do agente. O cache de contingência SYSTEM do navegador continua distinto, com seus próprios limites de 1000 eventos ou lotes de saúde e 8 MiB. Os quatro limites `queue.max_events`, `queue.max_size_mb`, `logging.max_file_mb` e `logging.retained_files` podem ser ajustados em `milvago.toml`; os logs usam por padrão um arquivo atual e cinco arquivos arquivados, com rotação a 10 MiB. Veja a [configuração do agente](../avance/agent-configuration.md).

## Rede e preparação da operação

As estações devem poder acessar a URL HTTPS do Milvago. Os navegadores usados para o console também devem poder acessar o provedor de identidade. Planeje a resolução DNS e a sincronização de horário; mantenha o PostgreSQL em uma rede privada. As conexões e as portas são detalhadas em [Arquitetura técnica](architecture.md).

Estime a largura de banda de entrada das cargas úteis como **eventos por segundo × média de bytes transmitidos por evento × 8**, em bits por segundo. Por exemplo, 8 milhões de eventos em oito horas ativas representam cerca de 278 eventos/s; com 1 KiB transmitido por evento, apenas as cargas úteis exigem cerca de 2,28 Mbit/s.

Adicione heartbeats, relatórios de detectores, sobrecarga HTTP/TLS, respostas, consultas, exportações, backups e downloads de atualizações em cada conexão afetada. Use bytes transmitidos para a rede e bytes criptografados armazenados para o armazenamento. Inclua o reenvio após uma interrupção além do tráfego habitual. Escalone as implantações em grandes frotas para limitar os picos de transferência.

Antes de colocar em produção, verifique os tempos de resposta, o crescimento do armazenamento, as operações de limpeza, a restauração dos backups e a recuperação após uma interrupção. Use esses resultados para ajustar os recursos e os limites de supervisão do seu ambiente.


Para um cluster 18.x existente, consulte as [orientações de atualização para o PostgreSQL 18.7](https://www.postgresql.org/docs/18/release-18-7.html#RELEASE-18-7-MIGRATION) antes de atualizá-lo.
