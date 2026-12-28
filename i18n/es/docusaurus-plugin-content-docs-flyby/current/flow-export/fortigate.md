---
sidebar_position: 2
title: FortiGate (FortiOS)
description: Exportar flujos de red desde FortiGate (FortiOS) a Milvago Flyby
---

# FortiGate (FortiOS)

:::caution

Esta guía sigue la [documentación del fabricante](https://docs.fortinet.com) y todavía no se ha validado en un dispositivo físico. Los comandos y los menús pueden variar según la versión.

:::

## Requisitos previos

- Acceso de administrador al FortiGate (CLI o interfaz web).
- La dirección de la sonda (`192.0.2.10`) es accesible desde el FortiGate. Puede necesitar una política o una ruta si está detrás de otra interfaz.
- La dirección de origen del exportador (`192.0.2.1`) está declarada en la sonda, en el asistente o en la página **Red**.
- FortiOS exporta NetFlow v9 en UDP 2055. Use ese formato, no IPFIX.

## Configuración

### 1. Ajustes globales de NetFlow

```
config system netflow
    set collector-ip 192.0.2.10
    set collector-port 2055
    set source-ip 192.0.2.1
    set active-flow-timeout 1
    set inactive-flow-timeout 15
    set template-tx-timeout 10
end
```

- `active-flow-timeout` está en minutos (1 minuto = 60 s).
- `inactive-flow-timeout` está en segundos.
- `template-tx-timeout` está en minutos (10 = 600 s). También puede establecerse `template-tx-counter`, basado en paquetes; el límite que se alcance primero provoca un reenvío.
- Según la versión, el colector puede configurarse en `config collectors` en lugar de `collector-ip`/`collector-port`; la opción `source-ip` puede llamarse `interface-select-method` / `interface`. Compruebe `set ?` en su versión.
- En un equipo con varios VDOM, estos ajustes pertenecen al VDOM de administración/root; consulte la documentación de su versión.

### 2. Activar el muestreador en la interfaz LAN

```
config system interface
    edit "port1"
        set netflow-sampler rx
    next
end
```

`port1` es la interfaz del lado LAN. Valores: `disable`, `tx`, `rx`, `both`.

Interfaz web: Network > Interfaces > editar la interfaz; la opción NetFlow no se muestra en todas las versiones, así que use la CLI en caso de duda.

No active una tasa de muestreo distinta de 1:1. No active el muestreador en la interfaz WAN.

## Asegurarse de que la exportación es anterior al NAT

- Use `set netflow-sampler rx` en la interfaz LAN. `rx` registra el tráfico cuando entra en el FortiGate, antes del NAT de origen que aplica la política del cortafuegos, por lo que se conservan las direcciones de los puestos de trabajo.
- Evite `tx` o `both` en la interfaz WAN: esos flujos llevan la dirección traducida.
- Con `both` en la interfaz LAN, también se exporta el tráfico de retorno (todavía con direcciones internas); se acepta, pero duplica el volumen. `rx` solo es suficiente para una primera pasada.
- Limitación conocida: confirme en su versión que las sesiones tratadas por descarga de hardware (aceleración NP/SoC) se siguen exportando en la interfaz. Si los volúmenes parecen bajos, pruebe con la descarga desactivada en la política correspondiente.

## Nombres de aplicación y de host

NetFlow v9 ya incluye el ID de aplicación (IE 95) y envía la tabla de aplicaciones como opciones, por lo que no hay nada que añadir a los ajustes del colector. La política del cortafuegos debe tener un perfil de Application Control para que se identifiquen las aplicaciones.

## Verificación

En el FortiGate:

```
diagnose test application sflowd 3
```

El comando puede variar según la versión. Compruebe que los contadores del colector aumentan.

Opcionalmente, haga una captura para confirmar el tráfico:

```
diagnose sniffer packet any "host 192.0.2.10 and udp port 2055" 4 10
```

En la sonda: **Entradas de las últimas 24 horas**, en la vista general, muestra paquetes, flujos y plantillas de `192.0.2.1` en pocos minutos. No debería aparecer ninguna alerta de exportación después de la traducción de direcciones.
