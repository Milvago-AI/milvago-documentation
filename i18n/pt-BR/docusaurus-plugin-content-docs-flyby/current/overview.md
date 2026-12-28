---
sidebar_position: 2
title: Visão geral
description: Resultados, níveis de evidência, gráficos, entradas e alertas
---

# Visão geral

A visão geral mostra o que foi encontrado em 24 horas, 7 dias ou 30 dias. Ela recarrega a cada 30 segundos.

![Visão geral, com o resultado, os alertas, os três números e os serviços detectados](/img/flyby/pt-BR/overview.png)

As capturas de tela mostram dados fictícios de uma sonda em execução há pouco tempo.

## O resultado

O título informa o número de serviços de IA não autorizados. A linha abaixo o divide por [nível de evidência](#evidence-levels). Os serviços que não foram vistos no primeiro dia do histórico também são nomeados ali.

Escolha o período no canto superior direito. **Gerar o relatório** abre a página [Relatório](report.md).

## Os três números

![Volume enviado, máquinas e contorno do DNS](/img/flyby/pt-BR/overview-facts.png)

| Número | Significado |
| --- | --- |
| **Enviado a serviços não autorizados** | Volume medido. A nota informa para quantos serviços foi possível medi-lo. |
| **Máquinas** | O maior número de máquinas vistas em um único serviço. Não é um total. |
| **Contorno do DNS** | Conexões com resolvedores DNS criptografados, que evitam seus servidores DNS |

## Serviços detectados

![Serviços detectados, com evidência, atividade, volume e máquinas](/img/flyby/pt-BR/overview-services.png)

Os serviços **A tratar** vêm primeiro, depois os **Autorizados**.

| Coluna | Significado |
| --- | --- |
| **Evidência** | O nível de evidência, em todo o histórico mantido |
| **Atividade** | Uma célula por hora ou por dia. A tonalidade é relativa ao pico do próprio serviço: não a use para comparar dois serviços. |
| **Resoluções** | Consultas bem-sucedidas, no máximo uma por minuto, e o número de dias |
| **Enviado** | Volume enviado e depois recebido |
| **Máquinas** | Número de máquinas e depois de conexões |

Use **Autorizar** ou **Remover** para mudar o status de um serviço. Consulte [Ferramentas autorizadas](tools.md).

### Níveis de evidência {/* #evidence-levels */}

| Nível | Significado |
| --- | --- |
| **Confirmado pelo tráfego** | Foram medidas conexões com endereços usados somente por este serviço, ou seu firewall informou o nome do serviço na exportação de fluxos. |
| **Confirmado por resolução DNS** | O serviço foi consultado em pelo menos 2 dias ou pelo menos 3 vezes, sem prova de tráfego. Nenhum volume é informado. |
| **Indício isolado** | Menos consultas do que isso. |

O nível de evidência e o primeiro vestígio usam todo o histórico mantido, qualquer que seja o período selecionado.

### Leia os números

- **"—"** significa que nenhum volume pôde ser atribuído. Não significa zero.
- **Resoluções** são um mínimo, porque os caches DNS escondem algumas consultas.
- **Máquinas** são um mínimo nos últimos 30 dias. A contagem é a mais alta alcançada entre duas reinicializações da sonda.
- **"pelo menos N"** significa que algumas máquinas não puderam ser contadas.
- **"não mensurável"** significa que a exportação acontece depois do NAT, que chegaram poucos fluxos para saber, ou que o serviço foi visto somente a partir de endereços IPv4 públicos. Uma única estação de trabalho usando IA também pode parecer NAT.
- **Ausente no primeiro dia do histórico mantido** nem sempre significa novo. Depois que 30 dias são mantidos, um vestígio mais antigo pode ter sido apagado.

## Gráfico de atividade

Selecione uma medida acima do gráfico. A hora ou o dia atual é marcado, porque ainda está crescendo.

![Gráfico do volume enviado a serviços de IA](/img/flyby/pt-BR/overview-chart-sent.png)

| Medida | Mostra |
| --- | --- |
| **Resoluções** | Consultas de serviços de IA |
| **Volume enviado** | Volume medido enviado a serviços de IA |
| **Contorno** | Conexões com resolvedores DNS criptografados |
| **Fluxos** | Todos os fluxos recebidos dos exportadores. Use-a para verificar se eles funcionam sem interrupção. |
| **Fora do catálogo** | Consultas DNS que não deveriam chegar à sonda. O valor normal é zero. |

## Entradas das últimas 24 horas {/* #inputs */}

Esta seção informa se a sonda recebe dados.

![Entradas, com os contadores DNS, a verificação da configuração e uma linha por exportador](/img/flyby/pt-BR/overview-inputs.png)

| Item | Significado |
| --- | --- |
| **Última consulta de um servidor DNS declarado** | Se continuar antiga, verifique a [configuração DNS](dns.md). |
| **Verificação da configuração** | Horário do último teste com `flyby-test.milvago.ai` |
| **Pacotes, Fluxos** | O que o exportador enviou |
| **Mantidos** | Fluxos relacionados a um serviço de IA ou a um contorno |
| **Modelos** | Deve ser pelo menos 1. Sem um modelo, os fluxos não podem ser lidos. |
| **Amostragem** | **nenhuma**, ou a taxa, por exemplo `1:100` |
| **Visto pela última vez, Últimos fluxos (hora)** | Horário do último pacote e hora dos últimos fluxos |

## Este diagnóstico

A última seção mostra a organização, o identificador do diagnóstico, quem o realiza, a revisão do catálogo e as ferramentas autorizadas. O mesmo identificador aparece no relatório.

## Alertas {/* #alerts */}

Os alertas aparecem acima dos números. Eles importam para o diagnóstico: o relatório repete os que afetam as medições.

| Alerta | O que fazer |
| --- | --- |
| Nenhuma consulta DNS há mais de 6 horas | Verifique a [configuração DNS](dns.md) com o domínio de teste. |
| Consultas fora do catálogo | Verifique se seus servidores DNS encaminham somente os domínios de IA. |
| Nenhum resolvedor upstream responde | Verifique os resolvedores na página **Rede** e o caminho a partir da sonda. |
| Nenhum servidor DNS declarado nem resolvedor é utilizável | Você informou o próprio endereço da sonda. Corrija a página **Rede**. |
| Nenhum fluxo há mais de 6 horas | Verifique o exportador e o caminho de rede. |
| Exportação após a tradução de endereços | Mova a exportação para o lado da LAN, antes do NAT. |
| Registros de fluxo perdidos | Verifique o buffer de recepção, a carga no host e o caminho de rede. Volumes e máquinas são mínimos. |
| Interrupções na numeração dos fluxos | Um exportador reiniciou ou ficou em silêncio. A quantidade que falta não pode ser medida. |
| Datagramas que não puderam ser decodificados | Normal por alguns minutos após uma reinicialização. Se continuar, verifique o formato e o intervalo dos modelos. |
| Buffer de recepção pequeno | [Aumente `net.core.rmem_max`](installation.md#prepare-the-host) no host e reinicie o contêiner. |
| Catálogo com mais de 30 dias | [Atualize a imagem da sonda](administration.md#update-the-probe). |
| Domínios adicionados por uma atualização | Aplique a [configuração DNS](dns.md#after-a-catalog-update) novamente. |
| Menos de 256 MiB livres | Libere espaço no volume. |
| Limite de máquinas atingido | As contagens afetadas são mínimos. |
