# Guion Técnico Cuadro a Cuadro — `ruc-mcp-video`

> **Fuente de verdad funcional:** `docs/video-brief.md`
> **Resolución y FPS:** `1920x1080` (16:9 Full HD) · `VIDEO_FPS = 60` (`10,800` frames netos = `3m 00s`)
> **Motor de composición:** `<TransitionSeries>` de `@remotion/transitions` bajo `<SectionHud>` persistente.

---

## 1. Resumen Maestro de Timeline (`60 fps`)

Cada transición solapa la escena saliente con la entrante durante `0.5 s` (`30 frames` @60fps):

$$\text{TotalFrames} = (1920 + 2040 + 2400 + 2640 + 1920) - (4 \times 30) = 10920 - 120 = 10800\text{ frames } (180.0\text{ s})$$

| ID | Título en `SectionHud` | Componente | Duración | Frames @60fps | Rango Global @60fps | Transición de Salida |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- |
| 01 | `01 / 05 · QUÉ ES MCP` | `Scene01McpBridge` | `32.0 s` | `1920` | `0 – 1919` | `slide({ direction: "from-right" })` (`30 f`) |
| 02 | `02 / 05 · CAPA SOBRE APP EXISTENTE` | `Scene02AppIntegration` | `34.0 s` | `2040` | `1890 – 3929` | `wipe({ direction: "from-left" })` (`30 f`) |
| 03 | `03 / 05 · OAUTH 2.1 Y VALIDACIÓN` | `Scene03ZeroTrustSecurity` | `40.0 s` | `2400` | `3900 – 6299` | `slide({ direction: "from-bottom" })` (`30 f`) |
| 04 | `04 / 05 · RBAC Y AUDITORÍA EN VIVO` | `Scene04RbacAuditDemo` | `44.0 s` | `2640` | `6270 – 8909` | `fade()` (`30 f`) |
| 05 | `05 / 05 · INTEGRACIÓN EN TU SERVIDOR` | `Scene05AdoptInYourServer` | `32.0 s` | `1920` | `8880 – 10799` | Fade out interno (`1.0 s`) |

> **Regla de margen seguro:** Ningún dato crítico cambia en los primeros `30 f` (`0.5 s`) ni en los últimos `30 f` (`0.5 s`) de cada escena. Todos los tiempos locales abajo se definen en segundos (`sec(s, fps)`).

---

## 2. Desglose por Escena (Tiempos Locales)

### Escena 1 — `Scene01McpBridge` (`32.0 s` | `1920 f` @60fps)
- **Propósito:** Explicarle al docente en términos prácticos qué resuelve MCP frente al trabajo manual de buscar un RUC y tipearlo en su sistema.

| Bloque | Segundos | Frames @60fps | Modo Visual | Acción / Animación |
| :--- | :---: | :---: | :---: | :--- |
| 1.1 Apertura Editorial | `0.0 – 5.0 s` | `0 – 299` | CAD Oscuro | Grilla 3D en perspectiva + línea láser `#FF4D2D` traza el título: *"¿Cómo conectar ChatGPT a tus endpoints sin exponer tu base de datos?"*. |
| 1.2 `FORM 01`: Manual vs. MCP | `5.0 – 16.0 s` | `300 – 959` | **Corte Claro `FORM 01`** | Izquierda: flujo manual (`Buscar RUC -> Copiar -> Abrir formulario -> Tipear`) tachado en `#FF4D2D`. Derecha: `ChatGPT -> MCP -> Tus Endpoints` validado en `#56D364`. `SectionHud` cambia a modo claro. |
| 1.3 Arquitectura Puente | `16.0 – 25.0 s` | `960 – 1499` | CAD Oscuro | Regresa lienzo oscuro. Diagrama animado izquierda -> derecha: `ChatGPT Web/Móvil` -> `POST /mcp (Streamable HTTP)` -> `Capa MCP` -> `Backend Existente + PostgreSQL`. Paquetes JSON-RPC iluminados recorren el trazo láser. |
| 1.4 Cierre de Concepto | `25.0 – 31.0 s` | `1500 – 1859` | CAD Oscuro | Tarjeta de definición: *"MCP no reemplaza tu sistema ni da acceso SQL a la IA: expone herramientas tipadas sobre la lógica que ya tienes"*. |
| 1.5 Margen de Salida | `31.0 – 32.0 s` | `1860 – 1919` | CAD Oscuro | Pausa estable para `slide`. |

---

### Escena 2 — `Scene02AppIntegration` (`34.0 s` | `2040 f` @60fps)
- **Propósito:** Mostrar la app demo como un sistema que ya funciona por sí solo y cómo `/mcp` se acopla encima exponiendo 5 herramientas controladas.

| Bloque | Segundos | Frames @60fps | Modo Visual | Acción / Animación |
| :--- | :---: | :---: | :---: | :--- |
| 2.1 La App Base Ya Opera | `0.0 – 9.0 s` | `0 – 539` | CAD Oscuro | Vista estilizada del Dashboard SSR de `ruc-mcp-demo` (`GET /`, `/api/v1/rucs`, modal `"Registrar RUC"`). Etiqueta: *"Partimos de una aplicación real que ya registra y consulta RUCs manualmente"*. |
| 2.2 Montaje de la Capa `/mcp` | `9.0 – 19.0 s` | `540 – 1139` | Split Código / Diagrama | Izquierda: `CodeBlock` destacando `app/main.py` montando `/mcp` (`stateless_http=True`) junto a `/` y `/api/v1/*` reutilizando `RucService`. Derecha: diagrama mostrando la capa `app/mcp/` acoplándose sobre el servicio sin duplicar lógica. |
| 2.3 Catálogo de 5 Herramientas | `19.0 – 33.0 s` | `1140 – 1979` | CAD Oscuro | Aparición escalonada (`spring`) de las 5 herramientas con sus anotaciones reales: `get_ruc` (`read_only_hint`), `search_rucs` (`read_only_hint`), `create_ruc`, `update_ruc`, `delete_ruc` (`destructive_hint` en `#FF7B72`). |
| 2.4 Margen de Salida | `33.0 – 34.0 s` | `1980 – 2039` | CAD Oscuro | Pausa estable para `wipe`. |

---

### Escena 3 — `Scene03ZeroTrustSecurity` (`40.0 s` | `2400 f` @60fps)
- **Propósito:** Responder a la duda principal de toda empresa: cómo autenticar usuarios reales y evitar que la IA alucine datos o sobrescriba registros válidos.

| Bloque | Segundos | Frames @60fps | Modo Visual | Acción / Animación |
| :--- | :---: | :---: | :---: | :--- |
| 3.1 Handshake OAuth 2.1 + PKCE | `0.0 – 14.0 s` | `0 – 839` | CAD Oscuro (3 carriles) | Flujo compacto animado: `POST /mcp` sin token -> `401 Unauthorized` (`WWW-Authenticate`) -> `/.well-known/*` -> DCR `POST /oauth/register` -> Login humano en `oauth_login.html` (`CSRF` + `PKCE S256`) -> `POST /oauth/token` -> anatomía del JWT `HS256` destacando `"role": "operator"`. |
| 3.2 Integridad: Validador SUNAT Mod-11 | `14.0 – 27.0 s` | `840 – 1619` | Split Fórmula / Resultado | Izquierda: `app/schemas/ruc.py` (`validate_sunat_ruc`) desplegando `20601820111` con pesos `(5,4,3,2,7,6,5,4,3,2)` -> suma `98`, `11 - (98 % 11) = 1`. Derecha: `20601820111` (`VALID` verde) vs. `20601820112` (`422 VALIDATION_ERROR` rojo rechazado antes de tocar PostgreSQL). |
| 3.3 Anti-sobrescritura (`ADR-003`) | `27.0 – 39.0 s` | `1620 – 2339` | CAD Oscuro | ChatGPT intenta `create_ruc("20601820111")` -> `RucService.mcp_create_ruc` bloquea con `CONFLICT_EXISTS` (ámbar `#E3B341`) devolviendo `existing_record` y registrando `DENIED` -> el usuario confirma -> `update_ruc` ejecuta merge seguro en `extra_data` JSONB -> `ALLOWED`. |
| 3.4 Margen de Salida | `39.0 – 40.0 s` | `2340 – 2399` | CAD Oscuro | Pausa estable para `slide`. |

---

### Escena 4 — `Scene04RbacAuditDemo` (`44.0 s` | `2640 f` @60fps)
- **Propósito:** Demostrar en pantalla dividida cómo la doble capa RBAC (`tools/list` + `tools/call`) controla a cada usuario y deja rastro inmediato en `audit_logs`.
- **Layout persistente:** Izquierda (42%): `MinimalChatFrame` (burbujas limpias + inspector JSON-RPC + rol activo). Derecha (58%): `DashboardFrame` (`KPIs` + pestañas **Auditoría MCP** / **Directorio RUC**).

| Bloque | Segundos | Frames @60fps | Rol Activo | Acción / Animación |
| :--- | :---: | :---: | :---: | :--- |
| 4.1 Entrada Split Workspace | `0.0 – 4.0 s` | `0 – 239` | Base | Entra pantalla dividida con RUC semilla `20601820111` y KPIs iniciales (`ALLOWED: 1`, `DENIED: 0`, `ERROR: 0`). |
| 4.2 `viewer`: Solo Lectura + Bloqueo | `4.0 – 16.0 s` | `240 – 959` | `viewer` | Capa 1: `tools/list` expone solo 2 herramientas (`get_ruc`, `search_rucs`). Ejecuta `get_ruc` -> fila verde `ALLOWED` (`KPI -> 2`). Capa 2: intento forzado de `create_ruc` -> `_rbac_mcp_middleware` retorna `FORBIDDEN` (`isError: true`) -> fila roja `DENIED` en `audit_logs` (`KPI -> 1`). |
| 4.3 `operator`: Alta RUC + Bloqueo Delete | `16.0 – 30.0 s` | `960 – 1799` | `operator` | `tools/list` habilita 4 herramientas. Pide buscar y registrar un nuevo RUC válido -> aparece en **Directorio RUC** con vista rápida de `extra_data` JSONB (`ALLOWED`). Luego intenta `delete_ruc` -> bloqueado `FORBIDDEN` -> nueva fila roja `DENIED` (`KPI -> 2`). |
| 4.4 `admin`: Borrado Auditado | `30.0 – 43.0 s` | `1800 – 2579` | `admin` | `tools/list` expone las 5 herramientas. Ejecuta `delete_ruc` enviando `reason` obligatorio (`>= 5` chars: `"Registro duplicado de prueba"`) -> fila verde `ALLOWED` resaltando `audit_logs.detail` con el motivo forense. |
| 4.5 Margen de Salida | `43.0 – 44.0 s` | `2580 – 2639` | `admin` | Pausa estable para `fade`. |

---

### Escena 5 — `Scene05AdoptInYourServer` (`32.0 s` | `1920 f` @60fps)
- **Propósito:** Explicar al docente cómo llevar esto mañana mismo a su propio servidor (en `.NET / C#` o cualquier lenguaje) usando un único asistente de IA sin esquemas complejos de múltiples roles.

| Bloque | Segundos | Frames @60fps | Modo Visual | Acción / Animación |
| :--- | :---: | :---: | :---: | :--- |
| 5.1 `FORM 02`: Agnóstico al Lenguaje | `0.0 – 9.0 s` | `0 – 539` | **Corte Claro `FORM 02`** | Matriz limpia mostrando que MCP es un estándar abierto con SDKs oficiales en **`.NET / C#`** (resaltado con borde `#FF4D2D`), `Python`, `TypeScript/Node` y `Java`. Mensaje: *"No necesitas migrar tu backend; MCP envuelve tus endpoints actuales"*. |
| 5.2 Flujo con un Único Agente de IA | `9.0 – 20.0 s` | `540 – 1199` | CAD Oscuro (Split Prompt / Pasos) | Izquierda: Prompt práctico real que el docente copia en su IA (1. Auditar versiones y endpoints actuales, 2. Instalar SDK MCP oficial del lenguaje, 3. Crear adaptador sobre servicios existentes con OAuth + DTO + `audit_logs`). Derecha: lista reactiva que marca cada paso conforme avanza el resaltado del prompt. |
| 5.3 Qué Crea el Agente en tu Proyecto | `20.0 – 27.0 s` | `1200 – 1619` | CAD Oscuro | Árbol agnóstico animado (`mcp/`): `server` (expone `/mcp`), `tools` (llama a tus endpoints/servicios), `auth_rbac` (OAuth 2.1 + permisos por rol), `audit` (registra quién hizo qué y cuándo). |
| 5.4 Cierre — 3 Pilares Zero Trust | `27.0 – 31.0 s` | `1620 – 1859` | CAD Oscuro | 3 tarjetas compactas: **Identidad (OAuth 2.1)** · **Integridad (Validación DTO)** · **Trazabilidad (RBAC + `audit_logs`)** + pie `ruc-mcp-demo`. |
| 5.5 Fade Out Final | `31.0 – 32.0 s` | `1860 – 1919` | CAD Oscuro | Desvanecimiento suave a `#0B0E14`. |