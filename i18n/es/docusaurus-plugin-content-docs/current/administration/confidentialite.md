---
sidebar_position: 4
title: Confidencialidad
---

# Confidencialidad

## Acceder a la pantalla

En la barra lateral, haga clic en **Administración** > **Privacidad**. Necesita `privacy.read` para ver los ajustes y `privacy.manage` para cambiarlos. La rotación de alias requiere `identity.rotate`.

1. Modifique los ajustes necesarios.
2. Indique un motivo de al menos 8 caracteres.
3. Haga clic en **Guardar** y complete la verificación MFA si se solicita.
4. Al volver a la consola, compruebe que se muestran los nuevos valores; se aplican sin volver a introducir los campos.

La pantalla Privacidad responde a la pregunta « **hasta dónde identifica la plataforma a las personas** ». Configura la seudonimización predeterminada, la agregación de los informes, la conservación de los vínculos de identidad y los envíos al editor. El acceso exige `privacy.read` (« Ver los ajustes de privacidad ») o `identity.rotate` (« Renovar los alias »); los cambios exigen `privacy.manage` (« Gestionar la privacidad »).

Toda modificación exige un **motivo escrito** de al menos 8 caracteres — « Este motivo se conserva en el registro de auditoría. » — y una **autenticación multifacto reciente**: si falta, el servidor la rechaza y la consola redirige a la verificación, luego aplica la modificación al volver sin hacerla reintroducir.

![Milvago - Acceder a la pantalla](/img/docs/en/administration-confidentialite-01.png)

## Los ajustes

- **Seudonimización predeterminada** — muestra por defecto un alias en las vistas individuales. Aún puede autorizarse una revelación de identidad.
- **Solo informes agregados** — activa el modo de informes agregados y desactiva el acceso individual a los usos.
- **Umbral de agregación** — de 1 a 100: los grupos de informe por debajo del umbral de personas distintas se ocultan.
- **Conservación de vínculos de identidad (días)** — de 7 a 1095 días para la asociación entre persona y eventos; después, revelar la identidad es imposible.
- **Motivo de conservación ampliada** — justifica la conservación de eventos configurada en Ajustes más allá de 180 días. Se exige por encima de esa duración y no la cambia.
- **Atributo OIDC del equipo** — el nombre exacto del atributo OIDC de equipo, no un nombre de equipo; sirve para repartir los informes.

El vínculo entre la persona y sus eventos caduca independientemente de la conservación de eventos. Los metadatos permanecen disponibles hasta el final del plazo definido para la organización. Los textos siguen el plazo de conservación de la recopilación; ampliarlo no recupera información ya eliminada.

:::enterprise

**Aplicar a las organizaciones filiales** — una organización principal puede imponer a sus filiales solo la seudonimización, el modo agregado, el umbral y la conservación de los vínculos de identidad. Los compartidos y la rotación de alias siguen siendo propios de cada organización. Los campos impuestos quedan bloqueados en las filiales.

:::

![Milvago - Los ajustes](/img/docs/en/administration-confidentialite-02.png)

## Renovar los alias

Un alias vincula los eventos de una misma persona sin mostrar su nombre. La rotación cambia los alias de **la organización seleccionada**, por ejemplo después de compartir una exportación seudonimizada. No se propaga a las organizaciones filiales ni elimina los eventos.

La **rotación de los alias** recalcula los seudónimos de todas las personas y revoca los levantamientos de identidad activos. Exige `identity.rotate`, un motivo escrito y un segundo factor reciente, y porta su propia advertencia: « Recalcular los alias y revocar las revelaciones activas. La rotación no garantiza el anonimato; los datos ya exportados y las correlaciones siguen siendo posibles. » La confirmación lee « Alias recalculados: N. Revelaciones activas revocadas. »

## El levantamiento de identidad, en otras partes de la consola

La rotación no es más que un lado del equilibrio: una persona con `identity.reveal` puede mostrar una identidad durante 15 minutos desde el detalle de un evento. El motivo es obligatorio y la acción se audita. Una vez vencido el vínculo de identidad, la identidad ya no se puede revelar. Véase [Revelar una identidad](../monitoring/conversations.md#reveal-an-identity).

## Datos compartidos con el editor

El panel **Datos compartidos con el editor** se ve con `privacy.read` y se modifica con `privacy.manage`. Cada opción es independiente:

- **Importar automáticamente el catálogo del editor** — importa el catálogo firmado si hay una conexión configurada. Esta opción solo aparece para la organización raíz y se aplica a toda la instancia. Por sí sola no envía telemetría.
- **Compartir el estado de los detectores** — consentimiento propio de la organización que comparte el estado agregado de los detectores por proveedor y revisión, sin texto de conversaciones.
- **Compartir el número de equipos** — consentimiento propio de la organización que comparte dos cifras distintas: los equipos inscritos, y los equipos activos durante los últimos 30 días, sin nombres de equipos.

Las vistas previas y los estados están reservados al propietario de la instancia.

Consulte [Conectar al servicio del editor](../avance/service-editeur.md) para la configuración del servidor.

## Antes de activar la bóveda de las organizaciones

Haga una copia de seguridad de la base de datos y pruebe la restauración en un entorno aislado. Detenga los servicios de versiones anteriores que pueden escribir en la base de datos. Use el gestor de secretos para proporcionar el mismo valor de `MILVAGO_VAULT_KEY` al servicio de migración y a todos los procesos del servidor. Genere 32 bytes aleatorios, codifíquelos en Base64 y guarde una copia por separado. Nunca reutilice una clave de despliegue o de contenido.

Reserve la clave de envoltura para la bóveda. Use claves distintas para las firmas, los informes históricos y el registro de recuperación. Antes de retirar una clave de contenido anterior, compruebe el plazo de conservación de los datos privados de detección y pruebe la copia de seguridad más antigua que todavía necesite. El contador de rotación por sí solo no confirma que se puedan leer todos los datos conservados sin esa clave.

Después de la activación, el servidor no arranca si falta la clave de protección o es incorrecta. En ese caso, restaure el secreto original y compruebe los permisos de acceso antes de reiniciar los servicios. Conserve las claves antiguas para la migración y la restauración de copias anteriores.

## Renovar la clave de cifrado del contenido

El panel **Clave de cifrado del contenido** aparece si el servidor usa la bóveda por organización y tienes el permiso `settings.manage`. Comprueba la organización seleccionada y la versión de la clave. La rotación conserva la clave de despliegue, los alias y los equipos inscritos.

1. Comprueba que puedes restaurar la base de datos y la copia separada de la clave de envoltura.
2. Introduce un motivo de al menos ocho caracteres. Pulsa **Renovar la clave de contenido**. El servidor exige una verificación MFA de hace menos de cinco minutos y registra el motivo en el historial de auditoría.
3. Actualiza el panel. El servidor usa la nueva clave de inmediato para las escrituras y vuelve a cifrar los valores existentes por lotes. El contador indica cuántos valores han cambiado en esta rotación. Espera a que termine el proceso antes de renovar otra vez.

En Community y Enterprise, si los datos privados de descubrimiento todavía usan una clave anterior, vuelve a ejecutar el servicio de migración del servidor con la misma clave de envoltura y las claves de contenido originales. El servicio continúa después del último lote confirmado. Conserva los permisos de la cuenta de la aplicación en la base de datos. Tras el siguiente ciclo de mantenimiento, actualiza el panel y comprueba que el proceso haya terminado. Si redujiste el plazo de conservación, comprueba que la purga programada haya procesado las observaciones antiguas antes de retirar una clave.

Si no hay avances durante diez minutos, consulta los registros de mantenimiento y de la base de datos. Conserva las claves anteriores. Para restaurar los datos necesitas la base de datos, su clave de envoltura y las claves de contenido antiguas que se hayan usado. Si pierdes la clave de envoltura, una nueva no permitirá recuperar el contenido.
