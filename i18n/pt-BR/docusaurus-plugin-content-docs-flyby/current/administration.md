---
sidebar_position: 1
title: Administre a sonda
description: Atualizações, acesso perdido, integridade, backup e certificado
---

# Administre a sonda

## Atualize a sonda {/* #update-the-probe */}

O catálogo de serviços de IA faz parte da imagem. Atualize a imagem para renová-lo.

1. [Baixe e verifique a nova imagem](installation.md#download-the-image). A página de instalação indica a versão atual.
2. Pare e remova o contêiner com `docker stop flyby` e depois `docker rm flyby`. Mantenha o volume `flyby-data`.
3. Inicie a nova imagem com as mesmas opções e o mesmo volume.
4. Abra a visão geral e confira os alertas. Se domínios foram adicionados, aplique a configuração DNS novamente.

Quando uma atualização altera o banco de dados, a sonda primeiro faz uma cópia dele no volume de dados. A cópia é apagada após 7 dias, ou imediatamente em uma purga. Nunca copie o arquivo do banco de dados por conta própria enquanto a sonda estiver em execução.

A configuração é mantida: o assistente não começa de novo.

## Faça backup {/* #back-up */}

Salve os relatórios de que precisa baixando-os. Eles são os únicos resultados a guardar.

Para copiar o volume inteiro, pare o contêiner primeiro. A cópia contém os mesmos dados da sonda: proteja-a e apague-a quando o período de retenção terminar.

## Recupere o acesso {/* #recover-access */}

Execute estes comandos no host do contêiner:

| Necessidade | Comando |
| --- | --- |
| Redefinir a senha de administrador | `docker exec -it flyby flyby-cli reset-password` |
| Permitir novamente que todas as redes acessem a interface | `docker exec -it flyby flyby-cli reset-ui-access` |
| Mostrar a versão | `docker exec -it flyby flyby-cli version` |

A nova senha é digitada duas vezes e não é mostrada. O comando encerra todas as sessões e remove um bloqueio de login.

Depois de `reset-ui-access`, restrinja as redes novamente na [página Rede](network.md).

## Verifique a integridade

A imagem inclui uma verificação de integridade que seu mecanismo de contêineres pode usar. Para executá-la por conta própria:

```bash
docker exec flyby flyby-cli health
```

Ela falha se a sonda não responder, não conseguir salvar os dados ou tiver menos de 256 MiB livres. Um exportador que não envia nada não a faz falhar: em vez disso, a visão geral mostra um alerta.

## Certificado da interface

A sonda cria um certificado autoassinado válido por 825 dias. Ela o substitui na inicialização durante os últimos 30 dias. A impressão digital então muda e o navegador avisa novamente: compare-a com o log.

## Ajude a melhorar o catálogo {/* #help-improve-the-catalog */}

Este comando gera um arquivo CSV com os endereços de serviços cujo tipo é desconhecido:

```bash
docker exec flyby flyby-cli export-unknown > unknown.csv
```

Ele contém somente endereços de serviços e domínios do catálogo. Nada é enviado automaticamente: revise o arquivo e depois compartilhe-o com a Milvago, se quiser.
