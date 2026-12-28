---
sidebar_position: 2.5
title: Instalação Enterprise
description: Prepare o servidor, instale o Milvago Enterprise e verifique-o antes de registrar dispositivos.
tags: [Enterprise]
---

# Instalar o Milvago Enterprise

O Milvago Enterprise não é baixado do endereço público da Community. A Milvago AI fornece o pacote de instalação, o acesso às imagens e uma licença para sua instância. Esta página descreve o que preparar, a ordem das operações e as verificações. As instruções entregues com a sua versão dão os comandos exatos.

## 1. Preparar o servidor

- Um servidor Linux com Docker, dimensionado conforme os [Requisitos técnicos](../introduction/hardware-requirements.md).
- Uma conta não root dedicada à instalação.
- O endereço HTTPS definitivo do console, por exemplo `https://milvago.example.com`, com registro DNS e certificado.
- Um proxy reverso HTTPS na frente do Milvago. Preserve o cabeçalho `Host` e envie `X-Forwarded-Proto: https`.
- Um relógio sincronizado, exigido pelos códigos de segundo fator.
- Um servidor SMTP para convites e mensagens de redefinição de senha.
- Um local de backup fora do servidor e um gerenciador de segredos para as chaves.

## 2. Solicitar a entrega à Milvago AI

Antes da data de instalação, confira se você tem:

- o pacote da versão e suas instruções;
- as credenciais que dão acesso às imagens Enterprise;
- um contato para obter a licença quando o identificador da instância for conhecido.

Mantenha as credenciais fora de chamados, e-mails e arquivos versionados. Não substitua nenhum arquivo do pacote: seu conteúdo é verificado antes do uso.

## 3. Preparar e depois abrir

A instalação tem duas fases.

1. A **preparação** verifica a versão e prepara o armazenamento, a identidade e a configuração privada. O console permanece fechado aos usuários.
2. A **inicialização** abre o tráfego somente depois que as verificações de armazenamento, identidade, backup e disponibilidade forem bem-sucedidas.

Se uma verificação falhar, mantenha o tráfego fechado, corrija a causa indicada e execute novamente a mesma fase. Não exclua os volumes do banco e não ignore a verificação.

## 4. Concluir a configuração

1. Abra o endereço do console. O assistente de [primeira instalação](premiere-installation.md) aparece.
2. Informe o token de configuração.
3. Copie o **identificador da instância**, envie-o à Milvago AI e cole a licença recebida. A Enterprise exige uma licença.
4. Crie a conta de administrador e depois configure segurança, organização, e-mail e privacidade.
5. Entre e confirme a URL pública em **Administração → Configurações**.

Uma licença pertence a uma instância. Um banco de dados novo tem um novo identificador e precisa de uma nova licença.

## 5. Verificar antes de registrar dispositivos

- `/health/live` responde e `/readyz` informa que o armazenamento está pronto.
- A licença está **Válida** e o limite de dispositivos corresponde ao seu plano.
- Um e-mail de teste chega.
- Um backup foi restaurado em um ambiente isolado, junto com as chaves de criptografia.

Depois, [instale os componentes](composants.md) em alguns dispositivos piloto antes do restante do parque.

## Fazer backup e atualizar

Faça backup em conjunto do banco de negócio, do banco de identidade, da configuração privada e das chaves de criptografia. Um banco sem suas chaves não pode ser lido. Guarde uma cópia fora do servidor.

Para uma atualização, planeje uma janela de manutenção, confira o último backup e siga as instruções da nova versão. Mantenha os mesmos volumes, configuração e chaves. Após a atualização, repita as verificações acima.

## Se a instância não abrir

- `/readyz` retorna `503`: o armazenamento não está pronto. Verifique o PostgreSQL e os logs da preparação.
- **Licença necessária**, ou `402 license_required`: informe uma licença válida para esta instância. Veja [Configurações](../administration/parametres.md#licença).
- `504` no proxy: o Milvago não respondeu a tempo. Confira o endereço de destino do proxy e depois o servidor e o banco de dados.

Veja também [Solução de problemas](../avance/depannage.md) e [Variáveis de ambiente](variables-environnement.md).
