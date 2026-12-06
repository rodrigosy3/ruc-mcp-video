# Guion de Locución para ElevenLabs — `ruc-mcp-video`

> **Duración total objetivo:** `3m 00s` (`180.0 s` | `10,800` frames @60fps)  
> **Tono:** Técnico, claro, didáctico y sobrio; dirigido en segunda persona (*"tu servidor", "tus endpoints"*) a un dueño de software o docente.  
> **Ritmo objetivo:** ~135–145 palabras por minuto (~395 palabras en total) para dejar aire entre transiciones y evitar aceleración.  
> **Archivo de audio esperado en el proyecto:** `public/audio/narration.mp3` (o pistas por escena si se dividen).

---

## Recomendación de Configuración en ElevenLabs

- **Modelo sugerido:** `Eleven Multilingual v2` (mejor pronunciación de anglicismos técnicos dentro de español latinoamericano).
- **Recomendación de generación:** Para evitar desfase acumulado a lo largo de 3 minutos, puedes generar **5 clips individuales** (uno por escena) y ensamblarlos en las marcas globales exactas, o usar el **bloque continuo con pausas `<break>`** al final de este documento.
- **Notas de pronunciación:** En el texto para ElevenLabs se reemplazan guiones bajos (`_`) por espacios y símbolos como `.NET` / `C#` por `punto NET` / `C Sharp` para una lectura natural.

---

## 1. Guion Sincronizado por Escena y Bloque

### Escena 01 — Qué es MCP (`00:00.0 – 00:32.0` | `32.0 s`)

| Bloque | Tiempo Global | Duración | Texto de Locución |
| :--- | :---: | :---: | :--- |
| **1.1** Apertura | `00:00.5 – 00:05.0` | `4.5 s` | ¿Cómo conectar ChatGPT a tus endpoints en producción sin exponer tu base de datos? |
| **1.2** `FORM 01` | `00:05.0 – 00:16.0` | `11.0 s` | Hoy, registrar un RUC implica buscarlo en la web, copiar cada campo y tipearlo a mano en tu sistema. Con MCP, un lenguaje natural en el chat ejecuta tus propios endpoints de forma segura. |
| **1.3** Puente | `00:16.0 – 00:25.0` | `9.0 s` | El cliente envía peticiones JSON-RPC sobre HTTP hacia una capa MCP intermedia, que valida todo antes de tocar tu backend y PostgreSQL. |
| **1.4** Cierre | `00:25.0 – 00:31.0` | `6.0 s` | MCP no reemplaza tu sistema ni da acceso SQL a la IA: solo expone herramientas tipadas sobre la lógica que ya tienes. |
| *Pausa* | `00:31.0 – 00:32.0` | `1.0 s` | *(Silencio para transición `slide`)* |

---

### Escena 02 — Capa sobre App Existente (`00:31.5 – 01:05.5` | `34.0 s`)

| Bloque | Tiempo Global | Duración | Texto de Locución |
| :--- | :---: | :---: | :--- |
| **2.1** App Base | `00:32.0 – 00:40.5` | `8.5 s` | Partimos de una aplicación real que ya opera por sí sola, con su tablero web y sus rutas para consultar y registrar contribuyentes manualmente. |
| **2.2** Montaje `/mcp` | `00:40.5 – 00:50.5` | `10.0 s` | En lugar de duplicar código, montamos el servidor MCP dentro del mismo proceso, reutilizando exactamente los mismos servicios de negocio que ya usa tu aplicación. |
| **2.3** 5 Herramientas | `00:50.5 – 01:04.5` | `14.0 s` | Desde ahí publicamos cinco herramientas controladas: dos de solo lectura, `get ruc` y `search rucs`; dos de escritura, `create ruc` y `update ruc`; y una destructiva marcada en rojo, `delete ruc`. |
| *Pausa* | `01:04.5 – 01:05.5` | `1.0 s` | *(Silencio para transición `wipe`)* |

---

### Escena 03 — Seguridad OAuth 2.1, Mod-11 y Anti-sobrescritura (`01:05.0 – 01:45.0` | `40.0 s`)

| Bloque | Tiempo Global | Duración | Texto de Locución |
| :--- | :---: | :---: | :--- |
| **3.1** OAuth 2.1 + PKCE | `01:05.5 – 01:19.0` | `13.5 s` | ¿Y la seguridad? Si un cliente intenta entrar sin token, recibe un `401` inmediato. Primero descubre el servidor, se registra dinámicamente, pasa por login humano con PKCE S-256 y obtiene un JWT con su rol embebido. |
| **3.2** SUNAT Mod-11 | `01:19.0 – 01:32.0` | `13.0 s` | Luego aplicamos Zero Trust a los datos que genera la IA. El validador verifica el prefijo y el dígito verificador Módulo 11 de SUNAT: si el modelo alucina un dígito, el esquema lo rechaza con `422` antes de tocar la base. |
| **3.3** Anti-sobrescritura | `01:32.0 – 01:44.0` | `12.0 s` | Y si la IA intenta crear un RUC que ya existe, el servicio bloquea la sobrescritura, devuelve `CONFLICT EXISTS` con el registro actual y exige confirmación humana para actualizar sin perder datos. |
| *Pausa* | `01:44.0 – 01:45.0` | `1.0 s` | *(Silencio para transición `slide`)* |

---

### Escena 04 — Demo en Vivo: RBAC y Auditoría (`01:44.5 – 02:28.5` | `44.0 s`)

| Bloque | Tiempo Global | Duración | Texto de Locución |
| :--- | :---: | :---: | :--- |
| **4.1** Split View | `01:45.0 – 01:48.5` | `3.5 s` | Veamos cómo funciona en vivo: el chat a la izquierda y el tablero de auditoría a la derecha. |
| **4.2** Rol `viewer` | `01:48.5 – 02:00.5` | `12.0 s` | Con el rol `viewer`, el servidor oculta las herramientas de escritura desde `tools list`. Puede consultar un RUC, pero si fuerza un `create ruc`, el middleware lo bloquea con `FORBIDDEN` y registra el rechazo en rojo. |
| **4.3** Rol `operator` | `02:00.5 – 02:14.5` | `14.0 s` | Al cambiar a `operator`, se habilitan cuatro herramientas. Ahora registra un RUC válido que aparece al instante en el directorio, pero si intenta borrar, el servidor vuelve a frenarlo y suma otro bloqueo en el tablero. |
| **4.4** Rol `admin` | `02:14.5 – 02:27.5` | `13.0 s` | Solo el rol `admin` ve las cinco herramientas y puede ejecutar `delete ruc`, siempre enviando un motivo obligatorio que queda grabado como evidencia forense en `audit logs`. |
| *Pausa* | `02:27.5 – 02:28.5` | `1.0 s` | *(Silencio para transición `fade`)* |

---

### Escena 05 — Integración en tu Servidor (`02:28.0 – 03:00.0` | `32.0 s`)

| Bloque | Tiempo Global | Duración | Texto de Locución |
| :--- | :---: | :---: | :--- |
| **5.1** `FORM 02` | `02:28.5 – 02:37.0` | `8.5 s` | Lo mejor es que MCP es agnóstico al lenguaje. Ya sea que operes en punto NET y C Sharp, Python, Node o Java, no necesitas migrar tu backend. |
| **5.2** Agente Único | `02:37.0 – 02:48.0` | `11.0 s` | Basta un único asistente de IA en tu proyecto con un prompt claro: auditar tus endpoints actuales, instalar el SDK oficial de MCP y envolver tus servicios existentes. |
| **5.3** Carpeta `mcp/` | `02:48.0 – 02:55.0` | `7.0 s` | En cuatro módulos ordenados —servidor, herramientas, permisos OAuth y auditoría— dejas tu API lista para conectarse con inteligencia artificial. |
| **5.4** Cierre | `02:55.0 – 02:59.0` | `4.0 s` | Identidad, integridad y trazabilidad: los tres pilares de un MCP listo para producción. |
| *Cierre* | `02:59.0 – 03:00.0` | `1.0 s` | *(Fade out final)* |

---

## 2. Texto Listo para Copiar y Pegar en ElevenLabs

> **Uso:** Copia directamente este bloque en ElevenLabs si deseas generar una sola pista continua (`narration.mp3`). Las etiquetas `<break time="..." />` son compatibles con `Eleven Multilingual v2`.

```text
¿Cómo conectar ChatGPT a tus endpoints en producción sin exponer tu base de datos? <break time="0.6s" />

Hoy, registrar un RUC implica buscarlo en la web, copiar cada campo y tipearlo a mano en tu sistema. Con MCP, un lenguaje natural en el chat ejecuta tus propios endpoints de forma segura. <break time="0.5s" />

El cliente envía peticiones JSON-RPC sobre HTTP hacia una capa MCP intermedia, que valida todo antes de tocar tu backend y PostgreSQL. <break time="0.5s" />

MCP no reemplaza tu sistema ni da acceso SQL a la IA: solo expone herramientas tipadas sobre la lógica que ya tienes. <break time="1.0s" />

Partimos de una aplicación real que ya opera por sí sola, con su tablero web y sus rutas para consultar y registrar contribuyentes manualmente. <break time="0.5s" />

En lugar de duplicar código, montamos el servidor MCP dentro del mismo proceso, reutilizando exactamente los mismos servicios de negocio que ya usa tu aplicación. <break time="0.5s" />

Desde ahí publicamos cinco herramientas controladas: dos de solo lectura, get ruc y search rucs; dos de escritura, create ruc y update ruc; y una destructiva marcada en rojo, delete ruc. <break time="1.0s" />

¿Y la seguridad? Si un cliente intenta entrar sin token, recibe un 401 inmediato. Primero descubre el servidor, se registra dinámicamente, pasa por login humano con PKCE S-256 y obtiene un JWT con su rol embebido. <break time="0.6s" />

Luego aplicamos Zero Trust a los datos que genera la IA. El validador verifica el prefijo y el dígito verificador Módulo 11 de SUNAT: si el modelo alucina un dígito, el esquema lo rechaza con 422 antes de tocar la base. <break time="0.6s" />

Y si la IA intenta crear un RUC que ya existe, el servicio bloquea la sobrescritura, devuelve CONFLICT EXISTS con el registro actual y exige confirmación humana para actualizar sin perder datos. <break time="1.0s" />

Veamos cómo funciona en vivo: el chat a la izquierda y el tablero de auditoría a la derecha. <break time="0.5s" />

Con el rol viewer, el servidor oculta las herramientas de escritura desde tools list. Puede consultar un RUC, pero si fuerza un create ruc, el middleware lo bloquea con FORBIDDEN y registra el rechazo en rojo. <break time="0.6s" />

Al cambiar a operator, se habilitan cuatro herramientas. Ahora registra un RUC válido que aparece al instante en el directorio, pero si intenta borrar, el servidor vuelve a frenarlo y suma otro bloqueo en el tablero. <break time="0.6s" />

Solo el rol admin ve las cinco herramientas y puede ejecutar delete ruc, siempre enviando un motivo obligatorio que queda grabado como evidencia forense en audit logs. <break time="1.0s" />

Lo mejor es que MCP es agnóstico al lenguaje. Ya sea que operes en punto NET y C Sharp, Python, Node o Java, no necesitas migrar tu backend. <break time="0.5s" />

Basta un único asistente de IA en tu proyecto con un prompt claro: auditar tus endpoints actuales, instalar el SDK oficial de MCP y envolver tus servicios existentes. <break time="0.5s" />

En cuatro módulos ordenados —servidor, herramientas, permisos OAuth y auditoría— dejas tu API lista para conectarse con inteligencia artificial. <break time="0.5s" />

Identidad, integridad y trazabilidad: los tres pilares de un MCP listo para producción.
```
