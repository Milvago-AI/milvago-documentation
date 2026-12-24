---
sidebar_position: 6
title: Registro de auditoria
---

# Registro de auditoria

## Acessar a tela

Na barra lateral, clique em **Administração** > **Registro de auditoria**. Você precisa de `audit.read`.

1. Clique em **Atualizar**.
2. Verifique se a tabela recarrega ou informa que não há entradas visíveis.

O registro de auditoria responde à pergunta "**quem fez o quê**" na plataforma. Ele rastreia as ações de administração: mudança de função, remoção de acesso, modificação de política, exclusão de um dispositivo, rotação de uma chave, modificação da privacidade — esta última com o motivo escrito que a autorizou, mostrado na coluna **Motivo**.

O acesso exige a permissão `audit.read` — entre as funções integradas, apenas o Proprietário a possui; sem ela, a tela mostra "É necessário acesso de proprietário".

## A tabela

Selecione a organização afetada e atualize o registro. Ele exibe até 200 ações, da mais recente para a mais antiga. Compare **Data**, **Autor**, **Ação** e **Alvo**. A coluna **Motivo** mostra a justificativa por escrito quando houver, por exemplo, ao substituir um certificado. Uma ação mais antiga pode sair da lista e continuar armazenada.

| Ação | O que confirma |
| --- | --- |
| `deployment_key.rotate` | Criação ou substituição da chave de implantação |
| `deployment_key.revoke` | Revogação da chave de implantação |
| `device.revoked` | Revogação do dispositivo |
| `device.certificate.stage` | Certificado preparado para registro ou renovação. Verifique a ativação no mesmo dispositivo. |
| `device.certificate.recover` | Certificado de substituição emitido. Verifique se o dispositivo volta a se conectar. |
| `device.certificate.activate` | Certificado do dispositivo ativado no servidor. Verifique a próxima sincronização da política. |
| `privacy.content_key.rotated` | Ativação da nova chave de criptografia do conteúdo |
| `vault.discovery.rewrapped` | Migração de um lote de dados privados de descoberta |
| `vault.migration.complete` | Migração do cofre concluída para a versão da chave indicada em **Alvo** |

![Milvago - A tabela](/img/docs/en/administration-audit-01.png)

## Retenção do registro

O banco de dados impede a edição das entradas existentes. Em uma organização ativa, a limpeza agendada remove apenas as entradas cujo prazo de retenção terminou. No Enterprise, ao excluir uma organização, o registro dela também é excluído.

Consulte `audit_retention_days` na resposta de `GET /api/settings`. O padrão é de 730 dias. Com `settings.manage`, a API de configurações aceita de 730 a 1095 dias. Para reduzir o prazo, é preciso ter uma sessão de usuário e uma verificação multifator recente.
