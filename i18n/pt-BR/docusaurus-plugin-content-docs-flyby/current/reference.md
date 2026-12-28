---
sidebar_position: 1
title: Referência
description: Portas, opções do contêiner, variáveis, limites e comandos
---

# Referência

## Portas

| Porta | Protocolo | Uso |
| --- | --- | --- |
| 53 | UDP e TCP | Retransmissor DNS |
| 2055 | UDP | NetFlow v9 |
| 4739 | UDP | IPFIX |
| 8443 | TCP | Interface web (HTTPS) |

## Opções do contêiner {/* #container-options */}

| Opção | Motivo |
| --- | --- |
| `--read-only` | A sonda grava somente no volume de dados dela |
| `--cap-drop ALL --cap-add NET_BIND_SERVICE` | Porta 53 sem root. A sonda não inicia sem essa capacidade. |
| `--security-opt no-new-privileges` | Nenhum processo pode ganhar privilégios |
| `--memory 4g` | Limite de memória. A sonda se adapta a ele. |
| `-v flyby-data:/data` | Todos os dados da sonda. Uma sonda por volume. |
| `--restart unless-stopped` | Reiniciar junto com o host |

O contêiner é executado como o usuário `65532`. A imagem não contém shell.

## Variáveis de ambiente {/* #environment-variables */}

Os valores padrão atendem à maioria das redes. Um valor incorreto impede a sonda de iniciar, e o log informa qual.

| Variável | Padrão | Uso |
| --- | --- | --- |
| `FLYBY_HTTPS_ADDR` | `:8443` | Endereço de escuta da interface |
| `FLYBY_DNS_ADDR` | `:53` | Endereço de escuta do retransmissor DNS |
| `FLYBY_NETFLOW_ADDR` | `:2055` | Endereço de escuta do NetFlow v9 |
| `FLYBY_IPFIX_ADDR` | `:4739` | Endereço de escuta do IPFIX |
| `FLYBY_EVIDENCE_MIN_DAYS` | `2` | Dias necessários para **Confirmado por resolução DNS** (1 a 30) |
| `FLYBY_EVIDENCE_MIN_RESOLUTIONS` | `3` | Resoluções necessárias para o mesmo nível (1 a 1000) |
| `FLYBY_CORR_TOLERANCE` | `5m` | Tempo permitido entre uma resposta DNS e um fluxo (até `1h`) |
| `FLYBY_MAP_GRACE` | `6h` | Tempo em que um endereço é lembrado depois que a resposta DNS dele expira (até `168h`) |
| `FLYBY_SELF_RESOLVE_EVERY` | `15m` | Com que frequência a própria sonda consulta os domínios do catálogo (`0` desativa, caso contrário de `1m` a `24h`) |
| `FLYBY_DATA_DIR` | `/data` | Diretório de dados |

Mudar os limiares de evidência muda os relatórios. O anexo técnico deles mostra os valores usados.

## Comandos

Execute-os com `docker exec flyby flyby-cli <command>`.

| Comando | Uso |
| --- | --- |
| `version` | Exibir a versão |
| `health` | Verificar se a sonda responde. O código de saída não é 0 em caso de falha. |
| `reset-password` | Definir uma nova senha de administrador. Precisa de `docker exec -it`. Encerra todas as sessões e remove um bloqueio. |
| `reset-ui-access` | Permitir novamente que todas as redes acessem a interface |
| `export-unknown` | Exibir os endereços de serviços de tipo desconhecido, em CSV |

## Limites

| Item | Limite |
| --- | --- |
| Histórico | 30 dias |
| Contas de administrador | 1 |
| Senha | 12 a 128 caracteres |
| Nome da organização | 200 caracteres |
| Nome do parceiro | 100 caracteres |
| Dados de contato do parceiro | 200 caracteres |
| Logotipo do parceiro | PNG ou JPEG, 512 KB, 2000 × 2000 pixels |
| Relatórios mantidos | 50 arquivos ou 64 MiB |
| Sessão | 30 minutos sem atividade, 12 horas no total |
| Logins sem sucesso | Atrasos a partir da 5ª tentativa, bloqueio de 15 minutos na 10ª |
| Espaço livre antes de um alerta | 256 MiB |
| Certificado da interface | 825 dias, renovado na inicialização durante os últimos 30 |
| Formatos de fluxo | NetFlow v9 e IPFIX |
| Tráfego vinculado a serviços de IA | TCP e UDP, porta 443 |
