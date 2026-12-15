---
sidebar_position: 3.2
title: Antigravity en Windows
tags: [Enterprise]
---

# Antigravity en Windows

Milvago Enterprise admite el inicio administrado de **Antigravity App 2.24.0**, **Antigravity CLI 1.4.0** y **Antigravity IDE 2.5.5** en Windows con una cuenta personal de Google. Despliegue un paquete del agente Enterprise con los catálogos de estas versiones. Detectar Antigravity en el inventario no activa por sí solo esta integración.

El aislamiento en Linux y las configuraciones Business, incluidas WIF, endpoints regionales y TLS mutuo, no están cualificados para este despliegue. No confíe en esta integración para proteger esas configuraciones.

## Preparar un equipo

1. Instale el cliente Antigravity compatible en su ubicación habitual de Windows y después el paquete del agente Enterprise con su catálogo.
2. En **Shadow AI**, active el servicio nativo y los ajustes de recopilación necesarios. En **Data Loss Prevention**, compruebe la inspección del contenido nativo y empiece las reglas nuevas en simulación.
3. En **Despliegue**, compruebe tanto el motor de inspección nativa como el control de transmisión de la aplicación. Un motor aplicado no basta. Resuelva **No disponible**, **Pendiente** o **Actualización necesaria** antes de confiar en la protección.
4. Abra la App o el IDE con su acceso directo habitual o ejecute `agy` en el terminal. Complete personalmente el inicio de sesión de Google cuando se solicite. App, CLI e IDE tienen perfiles administrados separados; puede ser necesario iniciar sesión en cada uno.
5. Envíe un mensaje de prueba inofensivo y compruebe su sesión en [Programación agéntica](../monitoring/agentic-coding.md).

Milvago redirige los inicios registrados a un AppContainer de Windows mediante una copia protegida del cliente compatible. No modifica el ejecutable del proveedor ni requiere un controlador de kernel de Milvago. El CLI conserva la entrada, salida, directorio de trabajo y código de salida del terminal.

Si instala Antigravity después de Milvago, repare o vuelva a desplegar el paquete correspondiente del agente para registrarlo. Una nueva versión del proveedor necesita un catálogo adecuado; la copia protegida existente no cualifica automáticamente la actualización.

## Recopilación y protección

La inspección nativa y la conservación del texto son opciones separadas. La inspección puede aplicar [reglas DLP](data-loss-prevention.md) al texto saliente compatible sin conservar las conversaciones. El contenido solo está disponible cuando lo permiten la recopilación, la conservación y los permisos del lector. Activar la conservación no importa texto anterior.

La atribución identifica el modelo solicitado en la red cuando puede establecerse para ese intercambio. El alias mostrado es independiente; las pruebas ausentes o ambiguas permanecen desconocidas. Los contadores de tokens aparecen cuando los proporciona el cliente. Estos registros no son una traza completa de órdenes o cambios de archivos.

Los formatos y las rutas no compatibles se rechazan cuando no pueden inspeccionarse de forma segura. Los bytes de imágenes, OCR y extracción general de documentos quedan fuera de la inspección de texto. No permita todos los dominios de las API de Google para resolver un fallo de conexión: eso no demostraría que se inspecciona la nueva ruta.

Retirar una regla cambia las decisiones siguientes, sin deshacer el contenido ya enviado. Tras un intercambio bloqueado en el CLI, el cliente puede conservar un estado de error aunque las respuestas posteriores funcionen. Si persiste tras desplegar la política, abra una conversación nueva.

## Cobertura y diagnóstico

La cobertura se aplica a las rutas de inicio registradas. Las copias desconocidas, los ejecutables renombrados en otras ubicaciones y los clientes modificados pueden ejecutarse fuera de ella. Las organizaciones que necesiten restricciones adicionales deben desplegar y verificar su propia política de control de aplicaciones Windows. Las reglas por hash solo cubren los binarios identificados; no mezcle una plantilla permisiva con una política restrictiva existente sin revisar el resultado.

Ante un fallo de inicio o transmisión, anote la hora, la versión del cliente y el estado del despliegue de Milvago. El servicio de filtrado escribe categorías de diagnóstico en `%ProgramData%\Milvago\ModelFilter\logs\agent.log`, accesible a administradores. Estos diagnósticos omiten credenciales y texto de conversaciones. Nunca envíe contraseñas, URL de inicio de sesión ni tokens al soporte.
