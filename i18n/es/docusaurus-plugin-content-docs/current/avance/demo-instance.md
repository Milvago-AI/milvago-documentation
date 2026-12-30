---
sidebar_position: 4
title: Instancia de demostración
---

# Instancia de demostración

La demostración Enterprise permite explorar actividad ficticia y probar ajustes sin guardarlos. Su flota sintética se actualiza cada cinco minutos.

![Milvago - Instancia de demostración](/img/docs/en/avance-demo-instance-01.png)

## Probar la configuración

Cambie interruptores, edite campos y explore los paneles de configuración. Los cambios permanecen en el borrador actual: **Guardar** y **Publicar** están desactivados. Las validaciones y simulaciones no guardan nada. Descarte el borrador o recargue la página para recuperar los ajustes guardados.


## Poner la demostración en servicio

1. Desde el host de operaciones Docker, prepare las dos variables de demostración en los secretos del despliegue.
2. Inicie la pila dedicada `compose.demo.yaml` sin exponer ningún servicio salvo su proxy.
3. Abra la URL pública e inicie sesión con la cuenta de demostración.
4. Compruebe que se rechaza una acción de modificación y que los datos sintéticos son visibles antes de compartir la URL.

## Las dos variables

| Variable | Efecto |
| --- | --- |
| `MILVAGO_DEMO_READONLY` | impide guardar configuraciones y otros cambios persistentes de la consola, independientemente del rol. Las validaciones y simulaciones admitidas siguen disponibles sin guardar un borrador. |
| `MILVAGO_DEMO_MCP_KEY` | clave MCP de demostración mostrada en la página de perfil — **y en ningún otro lugar**, y solo si la instancia está en solo lectura: una instancia que acepta escrituras puede fabricarse sus propias claves, y una instancia de cliente nunca debe mostrar una credencial que no ha creado |

La **ingestión de los dispositivos** (`/v1`, `/v2`, `/v3`) queda voluntariamente fuera del alcance de la bandera: es por ahí por donde llegan los datos, y exige una credencial de aparato que ningún visitante posee.

## La pila

`compose.demo.yaml` es una pila autónoma, distinta del compose principal: ningún puerto publicado salvo los del **proxy**, sin instancia Community, y todo lo que no es el proxy está cortado de Internet. Cuatro capas hacen respetar la lectura sola:

1. **El proxy**: permite navegar, cerrar sesión, cambiar de organización y las validaciones o simulaciones de borradores admitidas explícitamente. Guardar configuraciones sigue prohibido. La ingestión de dispositivos, las métricas, las extensiones y los instaladores no se exponen públicamente. El acceso MCP de solo lectura conserva sus propias protecciones.
2. **El servidor**: `MILVAGO_DEMO_READONLY`.
3. **El rol**: la cuenta de demostración puede consultar actividad, contenido ficticio conservado, inventario, cobertura y gobierno. También tiene los permisos necesarios para abrir configuraciones y catálogos. Estos permisos no evitan que el servidor de demostración rechace los guardados.
4. **La identidad**: cambio de contraseña y registro desactivados — de lo contrario, un visitante cambia la contraseña compartida y bloquea a los siguientes.

![Milvago - La pila](/img/docs/en/avance-demo-instance-02.png)

## Ningún agente descargable

La demostración no distribuye agentes ni credenciales de despliegue. Las páginas de configuración permiten probar borradores sin guardar dentro del ámbito autorizado; la configuración compartida nunca cambia. Las páginas de administración fuera de los permisos del rol de demostración permanecen ocultas.

## Los datos de demostración

El generador aprovisiona lo que una credencial de aparato no puede alcanzar, luego habla el **protocolo agente real**: nada se escribe en las tablas de eventos a espaldas del servidor — sellado, clasificación, atribución y retención pasan por el código que ejerce la flota de un cliente.

- Historial de 30 días enviado una vez, luego una **ola cada cinco minutos**: la retención acota la base, nada se borra en bloque.
- Contenido totalmente inventado (rangos de documentación, dominios de ejemplo), por lo tanto presentado en claro: el visitante ve la extensión de lo que el producto puede retener.
- Una flota sintética por defecto de 25 dispositivos, un cuarto nativos (los dos canales de recolección lado a lado), sin ningún nombre de persona.
- Doce temas rotan en una hora — pico de cargas de archivos bloqueadas, secretos detectados, plataforma no cubierta, modelo rechazado… — por lo tanto un visitante que se queda ve la **forma** cambiar, no solo los contadores subir.

![Milvago - Los datos de demostración](/img/docs/en/avance-demo-instance-03.png)

## Ejemplos de programación agéntica

En Enterprise, abra **Supervisión → Programación agéntica** para explorar sesiones ficticias de Codex, Claude Code, Claude Desktop (incluido Agent) y Antigravity App, CLI e IDE. La demo incluye varios intercambios por sesión, bloques de código, contadores de tokens, adjuntos, solicitudes rechazadas, ejemplos sin contenido conservado y una sesión larga para consultar mensajes anteriores. Los contenidos siguen el idioma del dispositivo: inglés, francés, español o portugués brasileño.

Tras actualizar la demo, reconstruya y reinicie su servicio **seeder**. Añade los primeros ejemplos nativos a las flotas de demostración existentes sin restablecer su estado guardado ni repetir el historial web. Las olas habituales de cinco minutos siguen añadiendo sesiones variadas.

Estos ejemplos ilustran el explorador, no una traza completa de ejecución ni una prueba de compatibilidad con un cliente nativo. Los ejemplos de Codex OTLP tienen solicitudes y contadores, sin texto de respuestas. Los de Antigravity siguen siendo ficticios y no cualifican su recopilación ni protección. Los registros no ejecutan órdenes ni modifican archivos de código.

## Ejemplos de inventario y gobierno

Abra **Supervisión → Inventario de IA** para explorar observaciones ficticias de OpenClaw y Hermes, Ollama en un puerto personalizado, contenedores Docker Desktop y entornos WSL. El nombre de una imagen sigue siendo un indicio; un proceso observado representa ejecución. Un invitado sin visibilidad suficiente sigue no disponible, y una consulta DNS del equipo nunca se presenta como una conexión de ese invitado. Pulse un evento para abrir sus detalles en el panel lateral.

La demostración incluye usos de IA declarados, fechas de revisión, riesgos y reglas que permiten una herramienta para la organización y la prohíben en un dispositivo. Las declaraciones y autorizaciones permanecen separadas de las observaciones técnicas.

Los ejemplos WSL Enterprise contienen solicitudes y respuestas ficticias de Claude Code y Codex, la etiqueta WSL y la cobertura por cliente. Ilustran el lector de archivos WSL independiente. Los ejemplos Codex procedentes de OTLP en otras partes conservan solicitudes y contadores sin texto de respuesta. Todos los intercambios son ficticios y no demuestran ejecución de código ni cobertura completa de los clientes.
