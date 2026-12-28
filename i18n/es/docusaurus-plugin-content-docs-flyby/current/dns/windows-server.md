---
sidebar_position: 2
title: Windows Server
description: Crear reenviadores condicionales hacia la sonda con PowerShell
---

# Windows Server

El script crea un reenviador condicional por cada dominio de IA. Usa el módulo de PowerShell `DnsServer`, que se instala con el rol Servidor DNS.

:::caution

Este procedimiento sigue el script y los comandos documentados por Microsoft. Todavía no se ha probado en un servidor Windows Server real. Ejecute primero la simulación.

:::

## Qué hace el script {/* #what-the-script-does */}

`flyby-dns-install.ps1` es un archivo de texto: puede leerlo antes de ejecutarlo. La sonda escribe en él sus dos direcciones y la lista de dominios al descargarlo. El script:

1. carga el módulo `DnsServer` y se detiene si no está instalado;
2. lee las zonas que ya existen en el servidor;
3. crea el registro de zonas, si no existe;
4. para cada dominio de IA, y para el dominio de prueba, crea un reenviador condicional primero hacia la sonda y después hacia su resolvedor habitual;
5. anota cada zona creada en el registro y muestra cuántas ha creado.

Para cada dominio, ejecuta el equivalente de:

```powershell
Add-DnsServerConditionalForwarderZone -Name 'claude.ai' -MasterServers @('192.0.2.10', '192.0.2.53')
```

Se detiene en el primer error. Las zonas ya creadas permanecen en el servidor y en el registro: corrija la causa y vuelva a ejecutarlo para crear las que faltan.

**Qué no hace.** No modifica ni elimina ninguna zona existente, ni los reenviadores generales del servidor, ni la configuración de red, ni el cortafuegos. No instala nada, no crea ninguna tarea programada y no abre ninguna conexión a Internet.

**Después de una actualización del catálogo,** el archivo nuevo añade solo los dominios que faltan. **Si cambia la dirección de la sonda o del resolvedor,** [retire](#remove) primero las zonas con el script de desinstalación anterior: el script de instalación deja sin cambios las zonas existentes.

## Instalar

1. Descargue `flyby-dns-install.ps1` desde la página **Configuración DNS** y cópielo en el servidor DNS.
2. Abra PowerShell como administrador, en la carpeta que contiene el script.
3. Ejecute la simulación. Enumera las zonas sin crearlas:

   ```powershell
   .\flyby-dns-install.ps1 -WhatIf
   ```

4. Cree las zonas:

   ```powershell
   .\flyby-dns-install.ps1
   ```

Si Windows se niega a ejecutar un script descargado, léalo y después permítalo con `Unblock-File .\flyby-dns-install.ps1`. También puede ser necesario que su administrador cambie la directiva de ejecución.

### Opciones

| Opción | Uso |
| --- | --- |
| `-WhatIf` | Simulación: no cambia nada |
| `-ReplicationScope` | `None` (predeterminado) crea las zonas solo en este servidor. `Domain`, `Forest` y `Legacy` las replican en Active Directory. |
| `-LogPath` | Ubicación del registro de zonas. De forma predeterminada, `flyby-dns-zones.log` junto al script. |

Con replicación, ejecute el script en un solo servidor. Declare en Flyby todos los servidores DNS que reciban las zonas.

**Conserve el registro.** El script de desinstalación lo necesita. Una zona que ya existe se deja sin cambios y no se registra.

## Comprobar

```powershell
Get-DnsServerZone | Where-Object ZoneType -eq 'Forwarder'
Resolve-DnsName flyby-test.milvago.ai -Server localhost
```

La vista general muestra entonces la prueba en **Comprobación de la configuración**.

## Retirar {/* #remove */}

Descargue `flyby-dns-uninstall.ps1` con la misma dirección de la sonda, colóquelo junto al registro y ejecute:

```powershell
.\flyby-dns-uninstall.ps1 -WhatIf
.\flyby-dns-uninstall.ps1
```

El script de desinstalación lee el registro y rechaza un archivo que no sea un registro de Flyby. Para cada zona registrada, comprueba que siga siendo un reenviador condicional hacia la sonda y después la elimina. Deja sin cambios todas las demás zonas y muestra una advertencia si una zona registrada se ha modificado. No elimina el registro.
