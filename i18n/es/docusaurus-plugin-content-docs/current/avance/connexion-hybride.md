---
sidebar_position: 7
title: Verificar la conexión híbrida del agente
---

# Verificar la conexión híbrida del agente

Esta guía está destinada a quienes preparan una **prueba piloto de Community o Enterprise en un entorno aislado**. Los paquetes híbridos siguen en fase de validación. Mantenga la versión aprobada en los dispositivos de producción.

Abrir la consola por HTTPS permite comprobar la conexión del navegador con la consola. El agente usa otras dos direcciones HTTPS. Verifique ambas antes de registrar un dispositivo.

## Comprobaciones con el equipo de redes

| Etapa | Conexión prevista | Comprobación |
| --- | --- | --- |
| Primer registro | El agente verifica el servidor y presenta la clave de despliegue de la organización. | Use la dirección de registro y un paquete actualizado de esa organización. |
| Después del registro | El agente y el servidor se autentican mediante TLS mutuo (mTLS). | Use la dirección de servicio. Cada dispositivo tiene su propio certificado y su propia clave privada. |

Ambas conexiones requieren TLS 1.3, el intercambio de claves híbrido `X25519MLKEM768` y la suite `TLS_AES_256_GCM_SHA384`. El perfil estricto rechaza un intercambio de claves exclusivamente clásico. Los certificados del canal usan ML-DSA-87. El agente también comprueba dos firmas en cada documento de política firmado, Ed25519 y SLH-DSA. Las pruebas breves para actualizar la política usan Ed25519 y ML-DSA-87.

## Realizar la prueba piloto

1. Solicite las dos direcciones HTTPS y sus puertos al administrador que preparó el paquete. Compruebe que el certificado del servidor cubra ambos nombres de host. Permita las conexiones salientes a las dos direcciones. Si necesita un proxy, use un túnel CONNECT que mantenga la conexión TLS hasta Milvago.
2. En cada instancia de la API, revise los [ajustes del canal](../installation/variables-environnement.md). Especifique la ruta absoluta del archivo de configuración privado en `MILVAGO_HYBRID_CONFIG` y asigne el valor `strict` a `MILVAGO_AGENT_CHANNEL_MODE`. Si se indica un modo y falta la configuración, la API no arranca. Reserve el acceso al archivo para la cuenta de servicio.
3. Instale el paquete firmado correspondiente en un dispositivo de prueba. En [Dispositivos](../fleet/postes.md), compruebe la organización y apruebe el dispositivo previsto si está pendiente. Después de aprobarlo, espere un nuevo contacto. Compruebe la sincronización de la política y revise cada navegador por separado.
4. Repita la instalación en un segundo dispositivo. En el entorno aislado, revoque el primero. Compruebe que el servidor rechace su siguiente solicitud autenticada y que el segundo dispositivo siga sincronizándose. Un dispositivo sin conexión solo puede conocer la revocación al volver a conectarse.

Cada organización tiene como máximo una clave de despliegue activa. Su rotación invalida los archivos de instalación anteriores y conserva los certificados de los dispositivos registrados. Para retirar un único dispositivo, revoque ese dispositivo. Si se pierde la clave o caduca el certificado, siga el [procedimiento de recuperación](../administration/deploiement.md). La [rotación de la clave de cifrado del contenido](../administration/confidentialite.md) es una operación independiente.

### Comprobar el inventario de Enterprise después de una actualización

Antes de cambiar de versión, elija un dispositivo de prueba que tenga instalada una aplicación del catálogo firmado. Compruebe que el dispositivo aparezca en [Aplicaciones de IA](../monitoring/ai-applications.md). Utilice versiones compatibles del servidor, el puente y el recopilador, incluso al volver a una versión anterior.

El recopilador híbrido exige las dos firmas Ed25519 y SLH-DSA del catálogo de aplicaciones. Las políticas pueden seguir sincronizándose aunque el recopilador no tenga un catálogo compatible. Puede seguir usando un catálogo híbrido ya verificado hasta que caduque. Después de la actualización, compruebe que llegue una nueva observación del dispositivo de prueba. Una fila existente no basta para confirmar que se ha reanudado la recopilación del inventario.

### Comprobar la política del navegador durante una interrupción del servidor

Antes de revocar el primer dispositivo de prueba, compruebe cada perfil de navegador administrado en un entorno piloto aislado. Mantenga el agente local y la extensión en funcionamiento durante toda la prueba.

1. Elija dos páginas de prueba accesibles sin depender de Milvago. Tras sincronizar la política, compruebe que el navegador abre la página permitida y bloquea la otra según lo configurado.
2. Interrumpa solo la conexión del dispositivo de prueba con el servidor piloto mientras la política firmada siga vigente. Vuelva a abrir ambas páginas varias veces en pestañas nuevas, incluso después de cinco minutos si la política sigue vigente. Las actualizaciones locales no prolongan la vigencia de la política firmada.
3. Restablezca la conexión. En [Dispositivos](../fleet/postes.md), verifique que haya un nuevo contacto del mismo dispositivo. Confirme que la política se sincroniza y vuelva a probar ambas páginas. Si cambia algún resultado, suspenda el despliegue y revise la extensión y el agente local.

Pruebe la caducidad por separado en Chromium. Elija una tercera página de prueba en un servicio de IA cubierto por la extensión y permitido por su política. Compruebe que se abre antes del corte. Mantenga la conexión con el servidor piloto interrumpida hasta que caduque la autorización firmada. En la siguiente comprobación de la política, la extensión debe bloquear ese servicio. La página permitida que no pertenece a los servicios cubiertos debe seguir accesible. Restablezca la conexión y compruebe que las reglas iniciales vuelven a aplicarse tras la sincronización. Si los resultados difieren, suspenda el despliegue.

Si Chromium bloquea un servicio de IA permitido mientras el dispositivo sigue comunicándose con el servidor, compruebe la conexión entre la extensión y el agente local. Un contacto reciente del dispositivo solo confirma la comunicación con el servidor. Abra el perfil administrado del navegador y compruebe que la extensión y el agente local correspondan a la misma edición. Una vez restablecida la conexión, vuelva a probar las tres páginas antes de reanudar el despliegue.

Para probar la revocación, utilice otro dispositivo de prueba que pueda volver a registrar. La revocación es definitiva para esa identidad. Desconecte el dispositivo mientras su autorización siga vigente, revóquelo en la consola y compruebe el registro de auditoría. Sin conexión, el dispositivo puede seguir aplicando su última política firmada. Vuelva a conectarlo antes de que caduque la autorización. Cuando el servidor deniegue el acceso y Chromium vuelva a comprobar la política, las dos páginas de los servicios de IA deben quedar bloqueadas y la página ajena a esos servicios debe seguir accesible.

Esta prueba comprueba la navegación. Verifique por separado la inspección de solicitudes antes de confiar en ella.

### Verificar las actualizaciones de Firefox

Si la prueba piloto en Linux o macOS utiliza el servicio local de actualización del agente híbrido, Firefox debe admitir TLS 1.3 con `X25519MLKEM768` y confiar en la autoridad de certificación local instalada para ese equipo. El servicio rechaza el intercambio de claves clásico. Pruebe cada perfil administrado de Firefox antes de ampliar el despliegue.

En `about:addons`, compruebe que la extensión de su edición está activa y que su versión coincide con el XPI firmado que incluye el paquete. Repita la comprobación tras reiniciar Firefox. Si falla la actualización, revise la política TLS del navegador y la instalación del certificado local. Mantenga activada la validación de certificados. Un contacto reciente en la consola solo confirma la conexión del agente con el servidor.

### Comprobar la renovación automática del certificado

Al sincronizar la política, el agente intenta renovar el certificado del dispositivo si sigue vigente y quedan siete días o menos para que caduque. Mantenga el dispositivo conectado y compruebe que puede acceder a la dirección de servicio mediante mTLS.

Si el servidor devuelve HTTP 503 al preparar el certificado, el agente puede seguir usando el certificado actual hasta que caduque. Espera una hora antes del siguiente intento automático, incluso si se reinicia el agente. Compruebe el resultado en la primera sincronización de la política una vez transcurrido ese plazo. Conserve el estado protegido del dispositivo y la clave de despliegue de la organización.

En el [registro de auditoría](../administration/audit.md), busque `device.certificate.stage` y después `device.certificate.activate` para el mismo dispositivo. Compruebe que la política se sincroniza correctamente después de la activación. Si el certificado caduca o el dispositivo pierde su clave, siga el [procedimiento de recuperación](../administration/deploiement.md).

### Cambiar la autoridad que firma los certificados de los dispositivos

Utilice este procedimiento para un cambio planificado durante la prueba piloto. Si sospecha que se ha comprometido una clave, retire de inmediato la confianza en la autoridad afectada y recupere los dispositivos. Conserve la clave de despliegue de la organización y la raíz TLS del servidor.

- Prepare una autoridad ML-DSA-87 distinta para la organización. Su certificado debe seguir siendo válido durante más de 30 días. En la entrada de la organización, sustituya `issuer_der` e `issuer_pkcs8` por el nuevo certificado y su clave privada.
- Añada un objeto `previous_issuer` a esa misma entrada. Incluya únicamente `issuer_der` con el certificado público anterior en formato DER codificado en Base64 y `retire_at` con una fecha y hora UTC en formato RFC 3339. Fije la retirada dentro de los próximos 30 días y, a más tardar, al vencer el certificado anterior. Mantenga la clave privada anterior fuera de la configuración.
- Coordine el reinicio de todas las instancias de la API antes de renovar los certificados de los dispositivos. En cada agente compatible, ejecute `renew-certificate` con la cuenta del servicio e indique la ruta del directorio de estado protegido. Compruebe que cada dispositivo vuelva a sincronizar la política con autenticación. Retire `previous_issuer` y reinicie todas las instancias al finalizar la transición.

La autoridad anterior permite verificar los certificados existentes hasta la fecha límite. La nueva firma cada renovación. Si un dispositivo no se renueva a tiempo, deberá recuperarlo.

### Cambiar la raíz TLS del servidor

Programe una interrupción de la prueba piloto. Finalice primero cualquier activación o recuperación pendiente. Conserve las dos direcciones HTTPS, la organización, las claves de firma de políticas y los certificados de los dispositivos.

- Obtenga las huellas SHA-384 de ambas raíces por un canal de confianza independiente. Cada huella cubre el certificado DER completo y consta de 96 caracteres hexadecimales en minúsculas sin separadores. Use una clave ML-DSA-87 nueva y mantenga la parte privada sin conexión.
- Pause la sincronización de los agentes. Si el agente lleva una raíz integrada, prepare la versión firmada con la raíz nueva para esta operación. Cambie todas las instancias de la API a la raíz nueva y al certificado de servidor correspondiente. Los agentes que solo confían en la raíz anterior permanecerán sin conexión hasta su migración.
- Ejecute el siguiente comando con la cuenta del servicio y acceso a la clave del dispositivo. Sustituya los parámetros y envíe únicamente el certificado público DER nuevo por la entrada estándar.

`agent rotate-server-root STATE_DIR OLD_SHA384 NEW_SHA384 < new-root.der`

Reinicie el agente. Verifique una nueva sincronización autenticada de la política y la identidad del dispositivo. Si falla, revise las huellas, la versión instalada, la hora del servidor y ambas direcciones HTTPS. Corrija la causa y vuelva a intentarlo. Nunca restaure una copia de `state.bin` para deshacer el cambio.

## Si se interrumpe la sincronización

| Síntoma | Comprobación |
| --- | --- |
| La consola funciona, pero falla el registro | Compruebe la hora del dispositivo, los dos nombres DNS, la cadena de certificados y la organización del paquete. Conserve el estado cifrado del dispositivo. |
| HTTP 403 en la ruta pública del agente | En modo estricto, la API pública rechaza el tráfico de los agentes. Revise el paquete y las dos direcciones dedicadas. Reserve el modo `migration` para transiciones planificadas en las que los agentes antiguos aún necesiten la ruta pública. |
| `503 policy_pending` | Deje que el agente vuelva a intentarlo. Si persisten los rechazos, escalone las instalaciones y revise la [cola de firmas y las alertas](dimensionnement-postgresql-hpa.md). Los reintentos no prolongan la validez de la política en caché. |
| Contacto reciente del dispositivo, navegador sin actividad | Abra el perfil administrado del navegador y compruebe la extensión de esta edición. Consulte las [comprobaciones del navegador](../fleet/postes.md). |

Para revisar las autoridades de confianza, el proxy y la reinstalación, consulte la [configuración del agente](agent-configuration.md).
