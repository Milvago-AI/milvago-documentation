---
sidebar_position: 7
title: Ajustes
---

# Ajustes

## Acceder a la pantalla

Haga clic en **Administración** > **Ajustes**. Las secciones dependen de sus permisos.

En Enterprise, los ajustes usan la misma navegación con iconos y selección azul que los ajustes de Shadow AI. En una pantalla estrecha, las secciones aparecen encima del formulario; seleccione una sección para abrir sus ajustes. Esta presentación se aplica a los menús de la consola, tanto en el tema claro como en el oscuro.

1. Abra **Directorio LDAP** en la navegación vertical.
2. Complete los parámetros de conexión y atributos.
3. Haga clic en **Probar la conexión** y corrija cualquier etapa indicada como fallida.
4. Después de una prueba correcta, haga clic en **Guardar el directorio**.
5. Compruebe que el estado confirma la conexión guardada.

La pantalla Ajustes responde a la pregunta « **cómo se configuran esta organización y esta instancia** ». Su línea bajo el título lo anuncia: « Ajustes de la organización y de la instancia. » Una navegación vertical divide las secciones, y **cada sección solo aparece con el permiso que la gobierna**: lo que usted no puede configurar no se muestra.

![Milvago - Acceder a la pantalla](/img/docs/en/administration-parametres-01.png)

## Organización

Siempre presente. Cinco campos, guardados juntos:

- **Nombre de la organización** — modificable por el propietario de la organización.
- **URL pública de Milvago** — La consola del navegador, el inicio de sesión de Keycloak, los agentes y la extensión usan este origen. Solo el propietario de la organización raíz puede cambiarlo. Milvago actualiza el realm y la redirección de la consola mediante la API privada de Keycloak; los nuevos inicios de sesión usan la URL nueva. Los dispositivos ya inscritos conservan la URL anterior y deben volver a inscribirse para cambiar. Confirmar la URL también habilita las descargas de instaladores.
- **Idioma predeterminado de la instancia** — « Se aplica a la página de inicio de sesión a la que se llega sin idioma. Los usuarios sin preferencia personal siguen su navegador y luego el inglés. Solo el propietario de la organización raíz puede cambiarlo. »
- **Conservación de eventos (días)** — de 1 a 1095; « El servidor valida y aplica el periodo de conservación. » Acortar esta duración exige un segundo factor verificado hace un momento y nunca está disponible para una clave API: la siguiente purga horaria elimina de inmediato el historial que quede más antiguo que la nueva duración, textos conservados incluidos. Alargarla no cambia.
- **Conservación de la auditoría (días)** — de 730 a 1095. La base de datos impide borrar entradas antes de ese plazo. Reducirlo requiere un segundo factor reciente; una clave API no puede realizar esta acción.

Un banner « Completar la configuración » aparece mientras la URL pública no esté confirmada en una instancia instalada en modo automático (`BOOTSTRAP_EMAIL`) — el asistente de [primera instalación](../installation/premiere-installation.md) fija directamente estos valores y nunca deja este banner detrás. Abre un asistente en dos pasos: idioma predeterminado de la instancia, luego nombre de la organización y URL HTTPS pública. El mismo banner lo recuerda de otro modo: « Los agentes y la extensión del navegador se conectarán a esta URL. Confírmela en Administración antes de desplegar. »

La duración de los eventos también se aplica a los nuevos informes de salud de los detectores, al historial de descubrimiento y a las decisiones DLP. Cada informe o entrada del historial conserva el vencimiento fijado al recopilarse: aumentar el ajuste no prolonga un vencimiento existente. Reducirlo puede adelantar la eliminación. El inventario actual de descubrimiento mantiene su ventana de vigencia; conservar su historial no convierte una observación antigua en actual. Los vínculos de identidad y los textos capturados tienen sus propios plazos de conservación.

Para la salud de los detectores, un plazo más corto restringe las lecturas de inmediato. Volver a ampliarlo no hace visibles los informes vencidos, aunque todavía estén pendientes de eliminación en la base de datos.

## Licencia

Siempre presente para quien pueda abrir Ajustes: no es un permiso el que la gobierna, sino el rol de propietario de la instancia el que autoriza a modificarla. Su descripción en pantalla: « Estado de la licencia de esta instancia. »

En Community, el panel también indica: «La licencia gratuita solo elimina los límites de Community. No desbloquea Enterprise, que requiere la edición Enterprise y una licencia distinta».

- **Estado** — insignia Ninguna, Válida, Período de gracia o Expirada.
- **Tipo** — Enterprise, Community, o « — » si la instancia nunca recibió una licencia.
- **Dispositivos máximos** — un número, o « Ilimitado » si la licencia no fija ninguno (valor 0).
- **Expira** — visible solo cuando la licencia lleva una fecha de expiración (las licencias Enterprise; la licencia gratuita Community es perpetua y no muestra ninguna).
- **Período de gracia hasta el** — visible solo durante el período de gracia que sigue a una expiración Enterprise.
- **Identificador de instancia** — con el botón **Copiar el identificador**, para transmitir a Milvago AI y obtener una licencia.

Bajo esta información, el propietario de la instancia ve un campo para pegar el texto de una nueva licencia y el botón **Guardar la licencia** — « Licencia guardada. » confirma el guardado. Si el número de dispositivos no revocados alcanza o supera el límite de la nueva licencia, la importación se rechaza y se conserva la licencia actual: revoque dispositivos hasta que su número sea estrictamente inferior al nuevo límite y vuelva a intentarlo. Para cualquier otro lector, la pantalla muestra el aviso « Solo el propietario de la instancia puede cambiar la licencia. »

En **Community**, el propietario de la instancia ve también, bajo ese campo, una zona **Solicitar una licencia gratuita**: una dirección de correo (precargada con la suya) y el botón **Enviar la solicitud**; « Solicitud enviada. Revise el correo de {`dirección`} y pegue a continuación la licencia recibida. » confirma el envío. La solicitud va a Milvago AI, que responde por correo con el texto a pegar aquí. Esta licencia gratuita es perpetua y levanta todos los límites del modo restringido descritos a continuación.

![Configuración de la licencia Community](/img/docs/es/administration-parametres-02.png)

### Modo restringido (Community sin licencia)

Mientras no se acepte ninguna licencia, una instancia Community funciona en **modo restringido**: 5 dispositivos como máximo (los revocados no cuentan), la única cuenta de administrador creada en la instalación, ninguna gestión de roles ni de miembros — la entrada **Roles** desaparece de la navegación de Administración —, ningún directorio LDAP — la sección **Directorio LDAP** de más abajo desaparece de esta misma página —, y ningún SSO — la sección **SSO** también desaparece, y el inicio de sesión SSO se rechaza. Un banner de advertencia « Sin licencia » aparece entonces en cada página de la consola, con un enlace para abrir los ajustes. Inscribir un dispositivo por encima del límite falla con « Esta instancia alcanzó su límite de dispositivos para su licencia actual. »

### Enterprise: expiración y bloqueo

En **Enterprise**, la instancia nunca funciona sin una licencia válida propia: una licencia Community se rechaza allí con « Esta es una licencia Community; esta instancia es Enterprise. » La licencia siempre lleva una fecha de expiración y un número máximo de dispositivos (0 = ilimitado). Tras la expiración, la instancia entra en un **período de gracia de 10 días**: un banner « Licencia por expirar » permanece visible, la consola sigue funcionando con normalidad. Pasado ese plazo, toda la consola se sustituye por la única pantalla de licencia — « Licencia requerida » — « Esta instancia no tiene una licencia válida. Un propietario debe introducir una a continuación para continuar. » — y los agentes son rechazados hasta que se introduzca una nueva licencia válida.

### Licencia vinculada a la instancia

Una licencia está vinculada al identificador de esta instancia (mostrado arriba): reinstalar Milvago sobre una nueva base de datos cambia ese identificador e invalida la licencia anterior; entonces hay que obtener una nueva.

## Directorio LDAP

Presente con el permiso `ldap.manage` (« Gestionar LDAP ») y una licencia fuera del modo restringido: en una instancia Community sin licencia, esta sección no se muestra. Un directorio LDAP propio de la organización, materializado en el proveedor de identidad: tipo de directorio (Active Directory, y las convenciones prellenadas para los demás, editables), URL de conexión `ldap://` o `ldaps://`, DN de conexión, DN de usuarios, atributos, filtro, ámbito, tiempos de espera, paginación. La pantalla impone un transporte verificado — LDAPS o StartTLS — antes de toda transmisión de credenciales: « LDAP requires LDAPS or StartTLS before any directory credentials are transmitted. », la validación lo rechaza si no.

El botón **Probar la conexión** repite las dos etapas (« La conexión y la autenticación funcionaron. » o la etapa en fallo); **Guardar el directorio** activa la conexión LDAP; **Eliminar el directorio** advierte: « Los usuarios de este directorio ya no podrán iniciar sesión. » Probar, guardar y eliminar el directorio exigen cada uno un segundo factor verificado hace un momento; ninguna de estas tres acciones está disponible para una clave API.

Las cuentas de directorio se importan luego en [Miembros](membres.md).

:::enterprise

Cada organización tiene su propio inicio de sesión y su propio directorio. Solo un miembro directo de la organización cuyo rol en ella incluya `ldap.manage` puede crearlo, probarlo, modificarlo o eliminarlo; un rol heredado de una organización padre no basta. Las demás personas ven « Solo un miembro de esta organización que tenga en ella el permiso sobre el directorio puede configurar su directorio. » o, cuando ya hay uno configurado, « El directorio de esta organización lo configuran sus miembros que tienen el permiso sobre el directorio. Pida a uno de ellos que lo cambie. »

:::

## SSO

Presente bajo las mismas condiciones que **Directorio LDAP**: el permiso `sso.manage` y una licencia fuera del modo restringido. Configura el inicio de sesión con **Google Workspace** y **Microsoft Entra ID**: para cada proveedor, la **URI de redirección** que hay que registrar en el proveedor, el ID de cliente, el secreto de cliente — nunca vuelve a mostrarse, se deja en blanco para conservarlo — y el dominio de Google Workspace o el tenant de Microsoft Entra que restringe quién puede iniciar sesión. **Guardar** y **Eliminar el proveedor** exigen cada uno un segundo factor verificado hace un momento, y ninguno está disponible para una clave API. El procedimiento completo está en [SSO (Google / Microsoft Entra ID)](../avance/sso.md).

:::enterprise

Los proveedores pertenecen a una organización y solo se ofrecen para su inicio de sesión. Solo un miembro directo cuyo rol en esta organización incluya `sso.manage` puede configurarlos; un rol heredado de una organización padre no basta. La tarjeta **Dominios** demuestra qué dominios de correo pertenecen a la organización. Véase [Verificar sus dominios de correo](../avance/sso.md#verify-your-e-mail-domains).

:::

## Clave de despliegue

Presente con el permiso `deployment_keys.read` (« Ver claves de despliegue »). Véase [Despliegue](deploiement.md), que la describe en detalle.

## Registro automático de conectores

:::enterprise

Sección reservada a Enterprise, y al **propietario de la organización raíz**: la decisión se escribe en el proveedor de identidad de la instancia, no en la base de Milvago — lo que la pantalla muestra es lo que se aplica realmente.

Configura la manera en que un conector MCP obtiene sus propias credenciales: « Un conector pide al proveedor de identidad un cliente propio, para que nadie tenga que pegar un identificador. Cerrado mientras no lo abra, y abrirlo siempre nombra los hosts a los que puede volver un inicio de sesión. »

- **Permitir que un conector se registre solo** — cerrado por defecto.
- **Hosts autorizados a recibir un inicio de sesión** — « Un host por línea, sin esquema, puerto ni ruta: claude.ai, o *.ejemplo.com. Un registro se rechaza si alguna dirección solicitada no está en estos hosts, de modo que un código nunca puede entregarse en otro sitio. » Un host genérico conserva al menos dos etiquetas después de `*.` — `*.ejemplo.com` se acepta, `*.com` se rechaza. Un estado « abierto a todos los hosts » puesto a mano en el proveedor de identidad se señala como tal, y no puede ser producido por esta pantalla.
- **Límite de clientes registrados** — « Un registro que superara este número se rechaza. Acota el desorden, no el riesgo. »

Lo que no se negocia: « Una persona siempre ve una pantalla de consentimiento antes de que un modelo alcance nada, un cliente registrado está limitado a sus derechos declarados, y nunca lee más que los derechos de quien inicia sesión. El cliente declarado sigue sirviendo para un conector que exija un identificador. » Todo cliente público del proveedor de identidad debe usar PKCE, conectores registrados incluidos, y Milvago limita al arrancar la duración de las conexiones largas de los conectores — siete días sin uso, treinta días como máximo — sin alargar nunca una duración ya más corta. Véase [Claves de API y servidor MCP](../mon-profil/cles-api.md).

:::
