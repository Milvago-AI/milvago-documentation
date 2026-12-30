---
sidebar_position: 3.3
title: Controlar el acceso a la IA
description: Elegir entre observar, bloquear o redirigir sitios web, plataformas, aplicaciones, extensiones y modelos.
---

# Controlar el acceso a la IA

Milvago ofrece varios controles de acceso. Cada uno detiene algo distinto y ninguno sustituye a los demás.

| Quiere | Use | Edición |
| --- | --- | --- |
| Bloquear o redirigir en el navegador un servicio cubierto como ChatGPT o Claude | [Sitios web](#block-or-redirect-a-website) | Community y Enterprise |
| Impedir que se abra en el navegador cualquier otra plataforma de IA conocida | [Plataformas de IA](#block-an-ai-platform) | Enterprise |
| Filtrar las comunicaciones de una aplicación instalada | [Aplicaciones instaladas](#control-an-installed-application) | Enterprise |
| Impedir que un programa se inicie | [Bloqueo de ejecutables](ai-governance.md#bloqueo-de-ejecutables-en-enterprise) | Enterprise |
| Desactivar la extensión de navegador de Claude o ChatGPT | [Extensiones del navegador](extensions-navigateur.md) | Enterprise |
| Permitir solo algunos modelos | [Controles de modelos](shadow-ai.md#control-de-modelos) | Enterprise |
| Dejar usar un servicio pero proteger los datos | [Data Loss Prevention](data-loss-prevention.md) | Community y Enterprise |

Ver estos ajustes requiere `policy.read`; cambiarlos requiere `policy.manage`. Empiece observando: [Descubrimiento](../monitoring/discovery.md) y [Cartografía](../monitoring/cartographie.md) muestran a qué afectaría un bloqueo.

## Bloquear o redirigir un sitio web {/* #block-or-redirect-a-website */}

1. Abra **Administración → Shadow AI** y luego **Sitios web**. Para un grupo o un dispositivo, abra su política desde **Parque**.
2. Busque el servicio y elija su comportamiento: **Observar**, **Bloquear** o **Redirigir**.
3. Para una redirección, introduzca la dirección HTTPS a la que deben ir las personas.
4. Seleccione **Guardar los cambios**. Los dispositivos aplican la nueva revisión en su siguiente sincronización.

[En el navegador](controle-navigateur.md#servicios-bloqueados-o-redirigidos) describe lo que ven entonces las personas.

## Bloquear una plataforma de IA {/* #block-an-ai-platform */}

:::enterprise

La lista **Plataformas de IA** contiene plataformas conocidas que Milvago reconoce sin leer sus páginas. En Enterprise puede bloquearlas para toda la organización.

1. Abra **Administración → Shadow AI** y luego **Plataformas de IA**.
2. Busque un nombre o un dominio.
3. Marque **Bloquear** en la fila de la plataforma. El cambio surte efecto de inmediato, sin **Guardar los cambios**, y los dispositivos lo reciben en su siguiente sincronización.
4. Compruebe la etiqueta **Bloqueada** y el contador situado sobre la lista.

![Milvago - Plataformas de IA y su opción Bloquear](/img/docs/es/administration-acces-ia-01.png)

- Chrome muestra su página de error y Firefox una página en blanco. Las pestañas ya abiertas cambian en la siguiente actualización de la política.
- Cada intento aparece en Descubrimiento como una visita bloqueada.
- Una plataforma alojada bajo una ruta, como `github.com/copilot`, se bloquea solo bajo esa ruta.
- El servidor rechaza un bloqueo que cortaría también un servicio cubierto por **Sitios web**.
- Desmarque **Bloquear** para restaurar el acceso. El registro de auditoría anota `detection.platform.blocked` y `detection.platform.unblocked`.

El bloqueo se aplica a la organización: un grupo o un dispositivo no puede tener una excepción, y una clave API no puede cambiarlo. La casilla a la izquierda del nombre hace otra cosa: oculta la plataforma de Descubrimiento sin bloquearla.

:::

## Controlar una aplicación instalada {/* #control-an-installed-application */}

:::enterprise

1. Abra **Administración → Shadow AI** y luego **Aplicaciones instaladas**. Para un grupo o un dispositivo, abra su política desde **Parque**.
2. Marque la aplicación: Claude Code, Claude Desktop, Claude Desktop (Code), Codex, o Antigravity App, CLI o IDE.
3. Elija su **Comportamiento**: **Observar** recopila la actividad autorizada; **Bloquear** solicita el filtrado de sus comunicaciones.
4. Seleccione **Guardar los cambios** y compruebe el estado que comunica el dispositivo.

![Milvago - Aplicaciones instaladas](/img/docs/es/administration-acces-ia-02.png)

Claude Desktop ya no separa Chat y Cowork: toda conversación corresponde a **Claude Desktop**, incluso cuando Claude ejecuta código o trabaja con archivos en ella. **Claude Desktop (Code)**, antes Claude Desktop Agent, cubre solo la pestaña Code y las sesiones Cowork que siguen separadas. Desactivarlo no excluye el trabajo realizado en una conversación.

**Bloquear** solo funciona cuando el cliente y su versión están cualificados. No suponga que una aplicación está protegida porque **Bloquear** esté seleccionado: compruebe la [ficha del dispositivo](../fleet/postes.md#native-collectors). Tampoco impide que la aplicación se inicie; para ello use el [bloqueo de ejecutables](ai-governance.md#bloqueo-de-ejecutables-en-enterprise).

**Conversaciones en WSL** es una opción aparte para Claude Code y Codex. Requiere la recopilación de texto, y el cliente debe estar en **Observar**. Véase [Programación agéntica](../monitoring/agentic-coding.md#conversaciones-en-wsl).

:::

## Si el acceso no se bloquea

1. Compruebe que la política está guardada y que el dispositivo está **Aprobado** y se ha visto recientemente.
2. En la ficha del dispositivo, compruebe si la sección se hereda o está sustituida por un ajuste de grupo o de dispositivo.
3. Compruebe que la extensión Milvago está activa en el navegador utilizado.
4. Para una aplicación, lea el estado de su recolector.

Véase [Solución de problemas](../avance/depannage.md) para otros síntomas.
