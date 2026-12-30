---
sidebar_position: 17
title: Catálogo de reconocimiento
---

# Catálogo de reconocimiento

Use esta guía cuando falte una aplicación en el reconocimiento o presente una interfaz pública diferente. Añada o edite una firma, compruébela en el simulador y revise el cambio antes de publicar. La publicación afecta a las observaciones futuras.

Para interpretar los resultados, vuelva a [Inventario de IA](../monitoring/ai-applications.md).

## Ampliar el catálogo de reconocimiento

Con `discovery.catalog.manage`, abra **Catálogo de reconocimiento**. Busque o cree una firma en su panel. Use el editor visual, YAML o ambos; valide y simule antes de guardar. Revise firmas, destinos de proveedores y puertos candidatos añadidos, modificados o eliminados antes de publicar. Publicar exige motivo y MFA reciente en una sesión interactiva.

El ejemplo autónomo siguiente sirve para simular. Añada una firma al catálogo existente para conservar sus otras definiciones. `http_ports` proporciona candidatos de VM; en el equipo se siguen usando los puertos realmente observados, incluidos los personalizados.

```yaml
version: 1
revision: 1
http_ports: [11434, 18789, 8642, 32145]
http_paths: [/, /health, /v1/health]
providers:
  - id: openai
    hosts: [api.openai.com]
signatures:
  - id: example.worker
    application_id: example-worker
    name: Example worker
    revision: 1
    sources: [host_process, guest_process, container_process]
    state: executed
    condition:
      op: eq
      field: executable
      value: example-worker
    provenance: Internal catalogue
```

El campo **Rutas de sondeo HTTP** acepta una ruta por línea, hasta 32 rutas de 256 caracteres. Utilice rutas públicas de estado o identificación. `http_paths` en YAML configura la misma lista; si se omite, solo se solicita `/`. Se rechazan parámetros de consulta, fragmentos, rutas codificadas, recorridos de directorios y URL completas. Los sondeos envían GET sin credenciales, no siguen redirecciones y comparten un presupuesto limitado de solicitudes y tiempo entre rutas y puertos.

La firma integrada de la interfaz Hermes utiliza respuestas JSON de estado en `/health` y `/v1/health`; su puerto candidato es 8642 y los puertos personalizados observados siguen siendo válidos. Una página de acceso o una respuesta protegida queda sin identificar si otra fuente no aporta pruebas. Una huella HTTP establece una interfaz reconocida, no una certificación del software.

El catálogo integrado reconoce OpenClaw, Hermes y Ollama, además de huellas HTTP revisadas para Open WebUI, LibreChat, Langflow, RAGFlow, SillyTavern, LobeHub, Dify, Aphrodite Engine, LM Studio, Onyx y Jan. Estas huellas utilizan páginas públicas de identificación, salud, manifiesto o descripción de API. Es una selección adaptada de Julius, no toda su colección de sondas. Una interfaz protegida, una presentación modificada, una ruta no disponible o una respuesta truncada puede impedir el reconocimiento.

Elija **Todas las respuestas HTTP** en el editor visual cuando la identificación requiera varias rutas. En YAML, `all_http_responses` debe ser la condición raíz, con entre 2 y 8 grupos de respuestas `all`. Cada grupo debe contener exactamente un `eq` directo sobre `http_path`, con una ruta literal distinta. Añada todas esas rutas a `http_paths`. Todos los grupos deben coincidir con el mismo endpoint en una recopilación, con observaciones de hasta 60 segundos; nunca se combinan respuestas de distintos endpoints o recopilaciones anteriores. El ejemplo siguiente muestra solo la condición; añada la fuente HTTP y el estado de interfaz reconocida a su firma.

```yaml
op: all_http_responses
args:
  - op: all
    args:
      - {op: eq, field: http_path, value: /}
      - {op: eq, field: http_status, value: "200"}
      - {op: contains, field: http_body, value: "<title>Example</title>"}
  - op: all
    args:
      - {op: eq, field: http_path, value: /health}
      - {op: eq, field: http_status, value: "200"}
      - {op: contains, field: http_body, value: "example-worker"}
```

El presupuesto global de las sondas sigue limitado al añadir rutas. No todos los endpoints se consultan necesariamente en cada recopilación: una respuesta ausente significa pruebas insuficientes, no ausencia de la aplicación. Cambiar el catálogo integrado no sustituye un catálogo personalizado ya publicado: combine y publique explícitamente las firmas y rutas necesarias.

Cada ruta HTTP exacta utilizada por una firma debe aparecer también en `http_paths`. La validación rechaza una firma cuya ruta necesaria nunca se consultaría. El catálogo predefinido utiliza 16 rutas. El límite de 32 deja espacio para firmas personalizadas. Actualice los agentes antes de aplicar un plan ampliado. Cada recopilación sigue limitada a 128 solicitudes; añadir rutas puede reducir el número de endpoints examinados en una pasada.
