---
sidebar_position: 1
title: Temas avanzados
---

# Temas avanzados

Esta sección reúne lo que concierne a los operadores y a la integración, después del descubrimiento de las pantallas corrientes.

## Contenido

- [Catálogo de detección](catalogue-editeur.md) — el editor detrás de `MILVAGO_DEBUG`, la publicación bajo revisión, la salud de los detectores.
- [Instancia de demostración](demo-instance.md) — `MILVAGO_DEMO_READONLY` y `MILVAGO_DEMO_MCP_KEY`, la pila, las cuatro capas de solo lectura.
- [Conectar al servicio del editor](service-editeur.md) — variables `MILVAGO_PUBLISHER_*` y opciones disponibles en la consola.
- [Configuración del agente](agent-configuration.md) — el archivo `milvago.toml` bajo Windows y Linux, parámetro por parámetro.
- [Verificar la conexión híbrida del agente](connexion-hybride.md) — registro, TLS mutuo y diagnóstico.
- [SSO (Google / Microsoft Entra ID)](sso.md) — intermediación de identidad de Keycloak, dominios verificados, vinculación en el primer inicio de sesión, restricción al dominio o al tenant.
- [Dimensionar PostgreSQL y el autoscaling](dimensionnement-postgresql-hpa.md) — conexiones a la base de datos y capacidad.
- [API y MCP de Discovery](discovery-api.md) — consultar el inventario y las autorizaciones desde un script o un asistente.
- [Solución de problemas](depannage.md) — parta del síntoma que observa.

![Milvago - Contenido](/img/docs/en/avance-index-01.png)

:::note
Estos temas no tienen todos el mismo punto de configuración: el servidor usa el entorno, el agente su archivo TOML y el catálogo y las opciones de uso compartido se ajustan en la consola. Véase [Variables de entorno](../installation/variables-environnement.md).
:::
