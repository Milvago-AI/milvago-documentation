---
title: API do Milvago
---

# API do Milvago

Consulte seus dispositivos, o uso de IA e o inventário de IA a partir de um script ou de outra ferramenta. Esta referência cobre as operações de leitura mais úteis, no formato padrão OpenAPI. As páginas das operações estão em inglês.

## Criar uma chave

Abra [Meu perfil > Chaves de API](/docs/mon-profil/cles-api) e conceda à chave apenas as permissões necessárias. Cada operação indica a permissão exigida. Uma chave nunca tem mais direitos do que a pessoa que a criou.

## Enviar uma requisição

Use o endereço do seu próprio console:

```bash
curl -H "Authorization: Bearer $MILVAGO_API_KEY" \
  "https://milvago.example.com/api/devices?status=approved&limit=100"
```

Substitua `milvago.example.com` pelo seu endereço. Mantenha a chave fora dos seus scripts, por exemplo em uma variável de ambiente.

## Ler uma lista longa

Quando a resposta contém `next_cursor`, envie esse valor em `cursor` para ler a página seguinte. Um valor vazio indica a última página. As listas que aceitam `offset` também informam o `total`.

## Nomes e dados pessoais

As respostas seguem as configurações de privacidade da sua organização. Sem `devices.read`, um dispositivo aparece com um alias. Adicione `identity=aliases` para sempre receber aliases de dispositivos.

## Usar a descrição nas suas ferramentas

Baixe o [arquivo OpenAPI](pathname:///openapi.yaml) e abra-o no Postman, no Swagger UI ou em um gerador de clientes. As demais rotas do console não constam nele e podem mudar sem aviso.
