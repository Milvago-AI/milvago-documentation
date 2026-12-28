---
sidebar_position: 2
title: Privacidad y conservación
description: Qué conserva la sonda, durante cuánto tiempo y qué no registra nunca
---

# Privacidad y conservación

## Antes de empezar

Informe al personal y, cuando corresponda, a los representantes de los trabajadores, según la legislación local y las normas de su organización. Esta página no constituye asesoramiento jurídico.

## Qué conserva la sonda

| Datos | Forma | Se conservan durante |
| --- | --- | --- |
| Direcciones de servicios de IA | Dirección y dominio del catálogo asociado | 30 días |
| Actividad | Totales por hora y por servicio | 30 días |
| Equipos | Huellas con clave, nunca la dirección | 30 días |
| Consultas fuera del catálogo | Solo un recuento | 30 días |
| Inicios de sesión en la interfaz | Hora, resultado y dirección de origen del administrador | 30 días |
| Direcciones de red declaradas | Servidores DNS, resolvedores, exportadores y redes de administración | Consulte [Purga](lifecycle.md#purge) |
| Copia de la base de datos creada por una actualización | Los mismos datos que la base de datos | 7 días |
| Informes conservados | Archivo HTML o PDF | Hasta que usted los elimine |

El secreto de las huellas de los equipos permanece en memoria. Cambia cada vez que se reinicia la sonda.

## Qué nunca se escribe en disco

- consultas DNS individuales y flujos individuales;
- nombres de dominio fuera del catálogo;
- nombres de aplicaciones o de hosts que no corresponden a ningún servicio de IA;
- direcciones de puestos de trabajo en claro y nombres de equipos.

La sonda no puede ver quién usó un servicio ni qué se envió. No envía telemetría.

Los registros técnicos no contienen ni nombres fuera del catálogo ni direcciones de puestos de trabajo en claro. Su motor de contenedores decide cuánto tiempo se conservan.

## Purga {/* #purge */}

Puede eliminar los datos recopilados en cualquier momento desde la [página Ciclo de vida](lifecycle.md#purge). La tabla de esa página indica qué se elimina y qué se conserva.
