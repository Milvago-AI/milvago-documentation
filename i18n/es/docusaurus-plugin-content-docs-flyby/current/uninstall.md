---
sidebar_position: 3
title: Desinstalar
description: Retirar la sonda sin interrumpir la resolución de nombres
---

# Desinstalar

Siga este orden. Detener primero la sonda puede ralentizar los dominios de IA en su red.

1. **Guarde los informes.** Descargue los que necesite. Los informes conservados se eliminan con el volumen.
2. **Retire la configuración DNS** de cada servidor: [Windows Server](dns/windows-server.md#remove), [BIND](dns/bind.md#remove), [Unbound](dns/unbound.md#remove) o [dnsmasq](dns/dnsmasq.md#remove).
3. **Compruebe** que un dominio de IA se sigue resolviendo desde un puesto de trabajo. En la vista general, **Última consulta de un servidor DNS declarado** debe dejar de cambiar.
4. **Desactive las exportaciones de flujos** hacia la sonda en cada cortafuegos o enrutador.
5. **Purgue los datos** si su política lo exige, desde la [página Ciclo de vida](lifecycle.md#purge).
6. **Elimine el contenedor y su volumen.** Esto elimina todos los datos restantes, incluidos los informes conservados:

   ```bash
   docker stop flyby
   docker rm flyby
   docker volume rm flyby-data
   ```

7. **Limpie el host**: elimine `/etc/sysctl.d/90-flyby.conf`, las reglas de cortafuegos abiertas para la sonda y, si ya no la necesita, la imagen.
