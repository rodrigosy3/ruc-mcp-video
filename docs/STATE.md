# STATE.md — Estado del Proyecto (`ruc-mcp-video`)

**Última actualización:** 2026-12-06
**Fase actual:** Fase 3 completada — Handoffs 01, 02, 03 y 04 (`frontend-ui`) COMPLETADOS. Listo para Handoff 05 (`qa-auditor`).
**Rama de trabajo:** `dev` (desde commit base en `main`).

---

## 1. Decisiones Congeladas
1. **Enfoque narrativo:** Capa MCP sobre aplicación ya existente, dirigido en segunda persona al docente (sin asumir arquitectura multi-rol en su flujo diario), cerrando con guía agnóstica (`.NET / C#` destacado) para un único agente de IA.
2. **Framerate y duración:** `VIDEO_FPS = 60`, duración neta `180.0 s` (`3m 00s`) = `10,800 frames` (`10,920` frames brutos menos `120` frames de 4 transiciones solapadas de `30 f`). Toda marca de tiempo parametrizada vía `sec(s, fps)`.
3. **Formato:** Exclusivamente `1920x1080` (16:9 horizontal).
4. **Audio y subtítulos:** `<AudioTrack>` condicional desde `public/audio/` + `SubtitleOverlay` sincronizado desde `src/data/subtitles.ts`.
5. **Dirección de Arte:** Estética editorial-técnica CAD (`#0B0E14` + grilla + línea láser `#FF4D2D` + estados semánticos de `ruc-mcp-demo`) con 2 cortes claros de alto contraste (`FORM 01` y `FORM 02`) y `SectionHud` superior persistente fuera de `<TransitionSeries>`.
6. **Scaffold:** En la raíz de `ruc-mcp-video/`.
7. **Portabilidad:** `AGENTS.md` autocontenido para permitir migración vía GitHub entre máquinas (Antigravity / Codex).

---

## 2. Tablero de Handoffs
| Orden | Archivo de Handoff | Rol | Estado | Notas |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `docs/handoffs/01-frontend-ui-scaffold-and-core.md` | `frontend-ui` | COMPLETADO | Scaffold raíz Remotion 4, `timeline.ts` (60fps), `tokens.ts`, `fixtures.ts`, `subtitles.ts` (ver §4) |
| 2 | `docs/handoffs/02-frontend-ui-primitives-and-chrome.md` | `frontend-ui` | COMPLETADO | Primitivas CAD/Láser/`FORM` + `SectionHud`, `SubtitleOverlay`, `AudioTrack`, marcos (ver §5) |
| 3 | `docs/handoffs/03-frontend-ui-scenes-01-02-03.md` | `frontend-ui` | COMPLETADO | Escenas 1, 2 y 3 (Puente MCP, Capa sobre App, OAuth 2.1 + Mod-11 + Anti-sobrescritura) (ver §6) |
| 4 | `docs/handoffs/04-frontend-ui-scenes-04-05-root.md` | `frontend-ui` | COMPLETADO | Escenas 4 y 5 (RBAC en vivo + Adopción `.NET`/Agente único) y `src/Root.tsx` (ver §7) |
| 5 | `docs/handoffs/05-qa-auditor-verification.md` | `qa-auditor` | PENDIENTE | Auditoría TypeScript, determinismo, fidelidad `video-brief.md` y capturas `still` |

---

## 3. Artefactos de Planificación Disponibles
- `AGENTS.md` (autocontenido)
- `docs/video-brief.md`
- `docs/technical-script.md` (`180 s` / `10,800 f` @60fps)
- `docs/storyboards.md` (wireframes 16:9 + Mermaid listo para Excalidraw)
- `docs/storyboard-ruc-mcp-video.html` (presentación interactiva 16:9 / exportación PDF)

---

## 4. Registro de Ejecución — Handoff 01 (`frontend-ui`, 2026-12-06)

### Dependencias instaladas (aprobadas por el usuario, versiones exactas)
- `remotion`, `@remotion/cli`, `@remotion/transitions`, `@remotion/google-fonts`, `@remotion/media` → `4.0.548`
- `react` / `react-dom` → `19.3.1` · dev: `typescript` `5.9.3`, `@types/react` `19.3.3`

### Archivos creados
- Raíz: `package.json`, `package-lock.json`, `tsconfig.json` (`strict: true`), `remotion.config.ts` (sin Tailwind), `.gitignore` (`node_modules/`, `out/`, `build/`, `.env*`, `*.log`; **no** ignora `.agents/` ni `skills-lock.json`).
- `src/config/timeline.ts`: `VIDEO_FPS = 60`, `sec()`, `SCENES` (con sub-bloques del guion), `TOTAL_DURATION_FRAMES` dinámico con guardia contractual (`10800`), `getSceneGlobalRange`, `toGlobalSec`, `getActiveSectionAtGlobalFrame` (cambio de sección en el punto medio de cada transición; `progress` = global, `sectionProgress` = local) y `formatTimecode`.
- `src/theme/tokens.ts`: paleta de `AGENTS.md` §4, superficies oscura/`FORM`, Inter + JetBrains Mono vía `@remotion/google-fonts` (subset `latin`), escala tipográfica, `tabularNums`, radios, área segura `1820x870`, sombras y `glow()`.
- `src/data/fixtures.ts`: 5 herramientas (solo `delete_ruc` con `destructive_hint`; `get_ruc`/`search_rucs` con `read_only_hint`), RBAC 2/4/5, Mod-11 puro + desglose literal de `20601820111`, `20601820112` (`422 VALIDATION_ERROR`), segundo RUC `20131312955` (SUNAT), OAuth 2.1/DCR/PKCE/JWT sintéticos (dominio `ruc-mcp-demo.example`), JSON-RPC, flujo `CONFLICT_EXISTS`, 6 eventos `audit_logs` con `appearAtLocalSec` (KPIs 1/0/0 → 4/2/0), snippets `app/main.py` y `Program.cs`, SDKs, prompt de agente único, árbol `mcp/` y 3 pilares.
- `src/data/subtitles.ts`: 47 cues (≤ 2 líneas, ≤ 55 caracteres por línea) en tiempos locales + `resolveSubtitles(fps)` / `getSubtitleAtGlobalFrame`.
- `src/index.ts`: raíz provisional `CoreBootstrap` (sin `Root.tsx`); **Handoff 04 debe reemplazarla** por `registerRoot(RemotionRoot)`.
- `public/audio/.gitkeep`.

### Verificación
- `npx tsc --noEmit` → 0 errores.
- Script de verificación (fuera del repo): `TOTAL_DURATION_FRAMES === 10800`, rangos globales `0–1919 / 1890–3929 / 3900–6299 / 6270–8909 / 8880–10799`, `FORM 01` = f300–959, `FORM 02` = f8880–9419, todos los RUC válidos cumplen Mod-11, subtítulos `0.0–179.0 s` sin solapamientos y cubriendo cada sub-bloque.

### Notas para siguientes handoffs
- `npm audit` reporta 6 vulnerabilidades altas en `ws` (dependencia transitiva de `@remotion/cli`/Studio, solo servidor local de desarrollo). No aplicar `npm audit fix --force` (degradaría a Remotion 3.x).
- npm 12 bloqueó el `postinstall` de `esbuild`; se verificó que `esbuild` funciona igualmente (binario de plataforma presente).
- Aún no se ejecutó `npx remotion still` (requiere descargar Chrome Headless Shell); recomendado en Handoff 02 al existir primitivas visuales.

---

## 5. Registro de Ejecución — Handoff 02 (`frontend-ui`, 2026-12-06)

### Entorno y activos
- Chrome Headless Shell (`158.0.8127.2`) descargado mediante `npx remotion browser ensure` en `node_modules/.remotion/`.
- Preservados intactos los aportes del usuario en `dev`: `public/audio/locucion.mp3` (`03:01.16`) y `docs/voiceover-elevenlabs.md`.

### Archivos creados y pulidos
- `src/components/primitives/`: `CadGridBackground.tsx` (grilla ortogonal + plano 3D en perspectiva + halo radial), `LaserPath.tsx` (`strokeDashoffset` + pulso de punta + flujo continuo), `DataPacket.tsx` (estela + píldora JSON-RPC), `PanelCard.tsx`, `StatusBadge.tsx`, `CodeBlock.tsx` (líneas inactivas al `35%`, barra láser activa), `JsonPayloadCard.tsx` (resaltado determinístico por clave y ajuste automático sin truncamiento), `FormCutLayout.tsx` (`FORM 01`/`FORM 02` dentro de área segura), `SafeArea.tsx`, `motion.ts`, `geometry.ts`, `syntax.ts`, `index.ts`.
- `src/components/chrome/`: `SectionHud.tsx` (`54px` superiores, contraste adaptativo suave en bloques `FORM`), `SubtitleOverlay.tsx` (`96px` inferiores, fade de `6 frames`, realce de literales técnicos), `AudioTrack.tsx` (resuelve `getStaticFiles()` y retorna `null` si no existe o es `undefined`), `MinimalChatFrame.tsx` (badge de rol activo, tira `tools/list` y tarjeta JSON-RPC colapsable), `DashboardFrame.tsx` (pestañas `Directorio RUC` / `Auditoría MCP` + `KpiStrip` animado en `tabular-nums`), `KpiStrip.tsx`, `SplitWorkspace.tsx` (`42% / 58%` en `1820×870`), `index.ts`.

### Verificación
- `npx tsc --noEmit` → 0 errores.
- Auditoría estática de determinismo en `src/**` → 0 usos de `Math.random()`, `Date.now()`, `setTimeout`, `@keyframes` o `transition` CSS.
- 3 capturas `npx remotion still` inspeccionadas visualmente (modo CAD oscuro, corte `FORM 01` y `SplitWorkspace` `42% / 58%`), confirmando cero solape con `SectionHud` (`54px`) y `SubtitleOverlay` (`96px`).

---

## 6. Registro de Ejecución — Handoff 03 (`frontend-ui`, 2026-12-06)

### Archivos creados
- `src/components/domain/`:
  - `ToolCatalogGrid.tsx`: grilla 3+2 de las 5 herramientas MCP (`get_ruc`, `search_rucs`, `create_ruc`, `update_ruc`, `delete_ruc`) con `read_only_hint` / `destructive_hint`, roles autorizados y foco progresivo por categoría.
  - `OAuthHandshakeRail.tsx`: secuencia animada en 3 carriles (`Cliente MCP`, `app/api/oauth_routes.py`, `Usuario`) desde `401 Unauthorized` + `WWW-Authenticate` → `/.well-known/*` → DCR `/oauth/register` → `oauth_login.html` (`CSRF` + `PKCE S256`) → `POST /oauth/token`.
  - `JwtAnatomyCard.tsx`: segmentos `header.payload.signature`, `HS256`, `TTL: 240 min` y zoom/foco sobre `"role": "operator"`.
  - `Mod11Calculator.tsx`: 11 celdas tabulares de `20601820111`, multiplicación progresiva por pesos `(5,4,3,2,7,6,5,4,3,2)` → `98` → `11 - (98 % 11) = 1` (`VALID`) frente a `20601820112` (`422 VALIDATION_ERROR`, 0 queries SQL).
  - `ConflictFlowCard.tsx`: flujo `ADR-003` en 3 columnas (`create_ruc` bloqueado con `CONFLICT_EXISTS` + `existing_record` + `DENIED` → confirmación humana → `update_ruc` fusionando `extra_data` JSONB con `ALLOWED`).
- `src/scenes/`:
  - `Scene01McpBridge.tsx` (`32.0 s`): apertura 3D + `FORM 01` (`5.0–16.0 s`) + arquitectura puente con `LaserPath`/`DataPacket` + cierre conceptual.
  - `Scene02AppIntegration.tsx` (`34.0 s`): Dashboard SSR y modal `"Registrar RUC"` + `CodeBlock` de `app/main.py` acoplando `/mcp` sobre `RucService` + `ToolCatalogGrid`.
  - `Scene03ZeroTrustSecurity.tsx` (`40.0 s`): OAuth 2.1 + Mod-11 + anti-sobrescritura con márgenes seguros de `0.5 s` en ambos extremos.

### Verificación
- `npx tsc --noEmit` → 0 errores; toda animación parametrizada mediante `sec(s, fps)`.
- Auditoría de determinismo → 0 coincidencias prohibidas.
- 5 capturas `still` renderizadas e inspeccionadas visualmente (puente MCP, catálogo de 5 tools, OAuth/JWT, Mod-11 y `CONFLICT_EXISTS`).

---

## 7. Registro de Ejecución — Handoff 04 (`frontend-ui`, 2026-12-06)

### Archivos creados y actualizados
- `src/components/domain/`:
  - `AuditLogTable.tsx`: tabla reactiva de `audit_logs` mostrando hora, rol, tool MCP, RUC, decisión (`ALLOWED` / `DENIED`) y realce forense de `audit_logs.detail` (`reason: "Registro duplicado de prueba"`).
  - `RucTableMock.tsx`: pestaña **Directorio RUC** con alta animada del RUC válido `20131312955` (SUNAT) y drawer de inspección `extra_data` JSONB.
  - `SingleAgentPromptSplit.tsx`: prompt copiable para un único agente de IA (auditar → instalar SDK oficial → envolver servicios con OAuth 2.1 + DTO + RBAC + `audit_logs`) sincronizado con checklist reactiva.
  - `AgnosticFolderTree.tsx`: árbol `tu-proyecto/mcp/` (`server`, `tools`, `auth_rbac`, `audit`) + `Program.cs` (`.NET / C#` `MapMcp("/mcp")`).
- `src/scenes/`:
  - `Scene04RbacAuditDemo.tsx` (`44.0 s` | `2640 f`): demostración `SplitWorkspace` (`42%` `MinimalChatFrame` / `58%` `DashboardFrame`) recorriendo `viewer` (`2/5`), `operator` (`4/5`) y `admin` (`5/5`).
  - `Scene05AdoptInYourServer.tsx` (`32.0 s` | `1920 f`): corte claro `FORM 02` (`0.0–9.0 s`, `.NET / C#` destacado) + flujo con agente único + carpeta `mcp/` + 3 pilares Zero Trust + fade out final (`31.0–32.0 s`).
- Ensamblaje raíz:
  - `src/VideoComposition.tsx`: `<TransitionSeries>` con las 5 escenas y las 4 transiciones exactas (`slide from-right`, `wipe from-left`, `slide from-bottom`, `fade`, de `0.5 s` / `30 f`), más `<SectionHud />`, `<SubtitleOverlay />` y `<AudioTrack />` montados encima.
  - `src/Root.tsx`: registra `RucMcpFullVideo` (`1920x1080`, `60 fps`, `10800` frames, `defaultProps: { audioSrc: "audio/locucion.mp3" }`) y las 5 composiciones individuales.
  - `src/index.ts`: actualizado a `registerRoot(RemotionRoot)`.

### Verificación
- `npx tsc --noEmit` → 0 errores.
- `npx remotion compositions` → lista `RucMcpFullVideo` (`60 fps`, `1920x1080`, `10800` frames = `180.00 sec`) y las 5 escenas aisladas (`1920`, `2040`, `2400`, `2640`, `1920` frames).
- Auditoría de determinismo en `src/**` → 0 usos de `Math.random`, `Date.now`, `new Date()`, `setTimeout`, `setInterval`, `@keyframes` o `transition:` CSS.
- Muestreo visual con `npx remotion still` sobre `RucMcpFullVideo` en frames `600`, `7200`, `7740`, `8700`, `9100`, `9900`, `10320` y `10650` inspeccionado sin recortes ni solapamientos.

---

## 8. Refinamiento Post-Handoff 04 — Sincronización `locucion.mp3` y Reducción de Verbosidad (`frontend-ui`, 2026-12-06)

### Diagnóstico y solución de sincronía de audio
- `public/audio/locucion.mp3` (`181.16 s`) presentaba desfase acumulado entre bloques (hasta `+2.7 s` en Escena 1 y `-2.5 s` en Escena 4/5) y recorte en el segundo `180.0`.
- Se midieron con `ffmpeg silencedetect` los **18 segmentos hablados** de `locucion.mp3` y se anclaron individualmente en `AudioTrack.tsx` (`RESOLVED_VOICEOVER_SEGMENTS` en `src/data/subtitles.ts`), conservando `1.00x` siempre que el clip cabe en su ventana y aplicando ajuste suave (`1.02x – 1.16x`) únicamente donde excedía el margen antes de transición, sin tocar `public/audio/locucion.mp3` ni alterar `TOTAL_DURATION_FRAMES = 10800`.
- `src/data/subtitles.ts` (45 cues, 0 solapamientos) fue alineado palabra por palabra con `docs/voiceover-elevenlabs.md` y cada aparición visual interna en las Escenas 1–5 se bloqueó a las marcas exactas de voz.

### Reducción de verbosidad visual (inspirada en referencia de simplicidad)
- Eliminados subtítulos redundantes, párrafos largos en tarjetas, cabeceras sobrecargadas y cadenas base64 innecesarias en `Scene01`–`Scene05`, `ToolCatalogGrid`, `OAuthHandshakeRail`, `JwtAnatomyCard`, `Mod11Calculator`, `ConflictFlowCard`, `AuditLogTable`, `RucTableMock`, `SingleAgentPromptSplit` y `AgnosticFolderTree`, conservando íntegros los diagramas de flujo, `LaserPath`, `DataPacket` y hechos técnicos de `docs/video-brief.md`.
- Revalidado con `npx tsc --noEmit` (0 errores) y 10 capturas `still` sobre `RucMcpFullVideo`.

---

## 9. Plan Modular de Refinamiento Híbrido (`v1 ce24705` + `v2 432121d`)

> **Propósito:** Dividir las mejoras visuales y de sincronía en tareas atómicas e independientes para que el usuario pueda ejecutarlas asignando el modelo óptimo según su complejidad (**Alta** → modelo frontera de razonamiento/diseño; **Media** → modelo estándar equilibrado; **Baja** → modelo rápido/económico).
> **Referencia de código:** Cualquier tarea que rescate animaciones o estructura de la primera versión debe consultar `git show ce24705:<ruta>` sin mover el puntero de `dev`.

### Lote 1 definido (`00:00 – 00:40` · Bloques `1.1` a `2.1`)

| ID | Bloque y Tramo | Base Elegida | Archivos Objetivo | Complejidad / Modelo Sugerido | Estado | Especificación de Ejecución |
| :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| **T-01** | **1.1 Apertura** (`00:00–00:05`) | Derecha (`432121d`) + nuevo diagrama derecho | `src/scenes/Scene01McpBridge.tsx` (`OpeningHookBlock`) | **ALTA** *(Opus / Gemini Pro High)* | COMPLETADO | Conservar la mitad izquierda concisa de `432121d` (`¿Cómo conectas ChatGPT a tus endpoints?`). Reemplazar los 3 rombos planos de la derecha por una animación arquitectónica clara y expresiva (`ChatGPT` → pulso JSON-RPC sobre `LaserPath` → `Capa MCP /mcp` → `Tu Backend` protegiendo `PostgreSQL` detrás con escudo/barrera visual). |
| **T-02** | **1.2 `FORM 01`** (`00:05–00:16`) | Derecha (`432121d`) + grilla/suavizado | `src/components/primitives/FormCutLayout.tsx`, `src/scenes/Scene01McpBridge.tsx` (`Form01ManualVsMcpBlock`) | **MEDIA** *(Sonnet / Gemini Pro)* | COMPLETADO | Mantener el texto limpio de `432121d` (`Proceso manual` `01–04` vs `Con MCP` `✓`). Atenuar el salto brusco desde negro puro (tono papel piedra cálido menos deslumbrante + fundido corto de entrada/salida + tarjetas semitransparentes que dejen visible la cuadrícula CAD técnica como en `v1` + flecha central `→`). Sincronizar el tachado para que acompañe el cierre de cada frase (`5.08–10.65 s`) sin competir con la lectura, activando `Con MCP` exactamente a los `10.90 s`. |
| **T-03** | **1.3 Puente MCP** (`00:16–00:24.5`) | **Izquierda (`ce24705`)** compactada | `src/scenes/Scene01McpBridge.tsx` (`ArchitectureBridgeBlock`) | **MEDIA** *(Sonnet / Gemini Pro)* | COMPLETADO | Rescatar el diseño y animación de `ce24705` (4 tarjetas con chip interno de ruta/protocolo, doble carril de `DataPacket` ida `JSON-RPC · tools/call` y vuelta `200 OK`, y franja inferior punteada `SQL DIRECTO BLOQUEADO`). Reducir la verbosidad de cada tarjeta al nivel compacto de `432121d` (título claro + 1 chip técnico corto, sin oraciones intermedias largas). |
| **T-04** | **1.4 Definición** (`00:24.5–00:32`) | **Híbrido `ce24705` + `432121d`** | `src/scenes/Scene01McpBridge.tsx` (`ConceptClosureBlock`) | **BAJA** *(Flash / Haiku / Rápido)* | COMPLETADO | Combinar la limpieza de `432121d` con el impacto cromático de `ce24705`: tarjeta principal concisa resaltando en color `no reemplaza tu sistema` (`#FF4D2D`) y `herramientas tipadas` (`#56D364`), acompañada abajo por 3 píldoras/tarjetas de 3–4 palabras con color semántico (`01 · Tu app intacta` `#4C8DFF`, `02 · Cero SQL directo` `#FF7B72`, `03 · Tools tipadas` `#56D364`). |
| **T-05** | **2.1 App Base** (`00:31.5–00:40.5`) | **Izquierda (`ce24705`)** + título `v2` + más UI | `src/scenes/Scene02AppIntegration.tsx` (`BaseAppAlreadyRunningBlock`) | **MEDIA-ALTA** *(Opus / Gemini Pro High)* | COMPLETADO | Rescatar la representación de app real de `ce24705`, pero: (1) cambiar la barra superior encajonada por el encabezado editorial limpio de `432121d` (`ruc-mcp-demo / GET /` + título `Tu aplicación ya está en producción`); (2) quitar el párrafo explicativo inferior redundante; (3) dar mayor fidelidad visual de aplicación web al Dashboard (barra de navegador sutil, pestañas, buscador + botón `+ Registrar RUC`, 2–3 filas limpias en el padrón) y al modal `Registrar RUC` (inputs estilizados + botón `Guardar RUC`). |

### Lote 2 definido (`00:40 – 02:37` · Bloques `2.2` a `5.1`)

| ID | Bloque y Tramo | Base Elegida | Archivos Objetivo | Complejidad / Modelo Sugerido | Estado | Especificación de Ejecución |
| :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| **T-06** | **2.2 Montaje `/mcp`** (`00:40.5–00:50.5`) | Derecha (`432121d`) + piezas clave de `v1` | `src/data/fixtures.ts` (`MAIN_PY_SNIPPET`), `src/scenes/Scene02AppIntegration.tsx` (`MountMcpLayerBlock`) | **BAJA-MEDIA** *(Sonnet / Pro)* | COMPLETADO | Conservar la limpieza y título de sección de `432121d`, pero recuperar lo esencial perdido de `ce24705`: (1) restaurar `health_routes` en `MAIN_PY_SNIPPET`; (2) en el diagrama derecho volver a mostrar **ambas puertas de entrada** (`GET / · /api/v1/*` en azul y `POST /mcp · stateless_http=True` en láser) convergiendo con `LaserPath` hacia `RucService + AuditService` → `PostgreSQL (rucs JSONB + audit_logs)` + badge `0 código duplicado`. |
| **T-07** | **3.1 OAuth 2.1 y JWT** (`01:05–01:19`) | Derecha (`432121d`) + detalles perdidos + TTL `30 días` | `src/components/domain/OAuthHandshakeRail.tsx`, `src/components/domain/JwtAnatomyCard.tsx`, `src/data/fixtures.ts` | **MEDIA** *(Sonnet / Pro)* | COMPLETADO | Mantener el diseño compacto derecho (`432121d`), sumando: (1) mención concisa de `oauth_login.html` en `/oauth/authorize` y código *single-use* en `/oauth/token`; (2) flechas direccionales claras de ida y vuelta (`→` / `←`) entre los 3 carriles con pulso viajero legible; (3) en `JwtAnatomyCard` mostrar nota compacta `Authorization: Bearer <jwt> → /mcp` y **cambiar la vigencia de `240 min` a `30 días`**. |
| **T-08** | **3.2 SUNAT Mod-11** (`01:19–01:32`) | Derecha (`432121d`) con ajuste vertical sutil | `src/components/domain/Mod11Calculator.tsx` | **BAJA** *(Flash / Rápido)* | COMPLETADO | La versión derecha (`432121d`) queda aprobada en contenido y sincronía; únicamente reducir ligeramente la altura vertical (`maxHeight` / `padding`) del contenedor izquierdo y de las 2 tarjetas derechas (`20601820111` / `20601820112`) para dar más aire vertical y añadir en una línea discreta `SERVICIOS GENERALES SIHUES E.I.R.L.` bajo el RUC válido. |
| **T-09** | **3.3 Anti-sobrescritura** (`01:32–01:45`) | **Fusión `ce24705` + `432121d`** (3 pasos con chat real) | `src/components/domain/ConflictFlowCard.tsx` | **MEDIA-ALTA** *(Opus / Gemini Pro High)* | COMPLETADO | Fusionar la claridad procesal de `ce24705` con la brevedad de `432121d` en 3 columnas conectadas (`PASO 01` → `PASO 02` → `PASO 03`): (1) `create_ruc` rechazado con `CONFLICT_EXISTS`, JSON compacto de `existing_record` y `DENIED`; (2) **Confirmación humana representada como burbujas limpias de chat** (IA pregunta si actualiza `20601820111` → Usuario confirma, **no** como JSON); (3) `update_ruc` `ALLOWED` mostrando el JSON compacto del merge en `extra_data`. |
| **T-10** | **5.1 `FORM 02` SDKs** (`02:28–02:37`) | Derecha (`432121d` `2×2`) + comandos y cierre de `v1` | `src/scenes/Scene05AdoptInYourServer.tsx` (`Form02LanguageAgnosticBlock`) | **BAJA-MEDIA** *(Flash / Sonnet)* | COMPLETADO | Conservar la cuadrícula `2×2` limpia de `432121d` (beneficiándose de la mejora de cuadrícula/tono de `FormCutLayout` en `T-02`), e incorporar dentro de cada tarjeta su caja monoespaciada con el comando de instalación (`$ dotnet add package...`, `$ pip install mcp`, etc.), etiqueta `DESTACADO` en `.NET / C#` y la franja inferior verde de `ce24705`: *"No necesitas migrar tu backend: MCP envuelve tus endpoints y servicios actuales."* |

### Bloques Aprobados y Congelados (PROHIBIDO alterar salvo instrucción nueva)
- **Bloque `2.3` (`00:50.5 – 01:05.0` · `ToolCatalogGrid.tsx` en `432121d`):** Aprobado al 100 % (corrige el foco en 3 tiempos separando lectura, escritura `create/update` y `delete_ruc` en rojo).
- **Escena `04` (`01:45.0 – 02:28.0`):** Aprobada tras corrección puntual de orden narrativo (`AUDIT_LOG_EVENTS` arranca en `0` sin fila semilla prematura de `admin`, mostrando `tools/list` de `viewer` en `01:52` y registrando a `viewer` como primera fila en `01:54.1`).
- **Audio (`AudioTrack.tsx` + `subtitles.ts`):** Activado `preservePitch` (`default: false` en `@remotion/media`) y recortados silencios muertos internos para eliminar cualquier elevación de tono (*chipmunk*) manteniendo intacto `public/audio/locucion.mp3`.

### Lote 3 definido (`02:37 – 03:00` · Bloques `5.2` a `5.5`)

| ID | Bloque y Tramo | Base Elegida | Archivos Objetivo | Complejidad / Modelo Sugerido | Estado | Especificación de Ejecución |
| :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| **T-11** | **5.2 Prompt al Asistente** (`02:37–02:48`) | Derecha (`432121d`) + peso real de prompt de `v1` | `src/components/domain/SingleAgentPromptSplit.tsx` | **BAJA-MEDIA** *(Sonnet / Pro)* | COMPLETADO | Conservar la compactación y animación de `Pasos del agente` de `432121d`. En la tarjeta izquierda: (1) cambiar encabezado `"Tu solicitud"` por **`Prompt para tu agente`** (+ badge sutil `Sin multi-agente`); (2) recuperar en tono secundario la apertura senior (*"Actúa como ingeniero backend senior en mi repositorio. Trabaja por pasos sin duplicar lógica:"*) y el guardarraíl inferior (*"Regla: nunca des acceso SQL directo a la IA."*), manteniendo la iluminación/subrayado láser **exclusivamente sobre las 3 instrucciones que pronuncia el guion** (`3.8s`, `5.85s`, `7.8s`). |
| **T-12** | **5.3 Carpeta `mcp/`** (`02:48–02:55`) | **Fusión `ce24705` + `432121d`** (carpeta `mcp/` con **archivos** dentro) | `src/components/domain/AgnosticFolderTree.tsx` | **BAJA-MEDIA** *(Sonnet / Pro)* | COMPLETADO | Mantener los 4 nombres exactos del guion (`server`, `tools`, `auth_rbac`, `audit`), pero corregir su semántica visual: mostrar `tu-proyecto/ └── 📁 mcp/` como carpeta contenedora y sus 4 hijos con ramas de árbol (`├──` / `└──` animados a `1.2s, 1.85s, 2.55s, 3.25s`), **ícono de archivo de código y sin `/` final** (para que se lean inequívocamente como archivos/módulos dentro de `mcp/`, no subcarpetas). En `Program.cs` recuperar comentarios breves de contexto (`// tus endpoints actuales`, `// nueva capa MCP`). |
| **T-13** | **5.4–5.5 Tres Pilares** (`02:55–03:00`) | Derecha (`432121d`) + titular y micro-cierre de `v1` | `src/scenes/Scene05AdoptInYourServer.tsx` (`ZeroTrustClosureBlock`) | **BAJA** *(Flash / Rápido)* | COMPLETADO | Conservar la versión derecha (`432121d`) como ganadora, ampliando el titular superior a **`Tres pilares Zero Trust para abrir tu servidor a la IA`**, agregando en la parte inferior de cada tarjeta una línea concisa de 6–8 palabras (como en `ce24705` pero sin verbosidad) + chip de subtítulo (`OAuth 2.1`, `Validación DTO`, `RBAC + audit_logs`) y pie `● ruc-mcp-demo · Model Context Protocol sobre endpoints existentes`. |

---

### Orden y Agrupación Recomendada por Nivel de Modelo

> **Regla de oro para todos los modelos:** NO alterar `AudioTrack.tsx`, `subtitles.ts`, `ToolCatalogGrid.tsx` (Bloque `2.3`) ni ningún archivo de la **Escena 4** (`Scene04RbacAuditDemo.tsx`, `AuditLogTable.tsx`, `RucTableMock.tsx`), que ya están **100 % aprobados y sincronizados**. Al terminar cada tarea o grupo: validar `npx tsc --noEmit` + `npx remotion still` en los frames afectados, marcar `COMPLETADO` en la tabla, hacer commit en `dev` y `git push origin dev:dev` (prohibido tocar `main`).

1. **Paquete Rápido (Complejidad BAJA — Modelo ligero/rápido como Flash o Haiku):**
   - Tareas: **`T-04`**, **`T-08`**, **`T-13`**
2. **Paquete Intermedio (Complejidad BAJA-MEDIA / MEDIA — Modelo equilibrado como Sonnet o Gemini Pro Medium):**
   - Sub-lote A: **`T-02`**, **`T-03`**, **`T-06`**
   - Sub-lote B: **`T-07`**, **`T-10`**, **`T-11`**, **`T-12`**
3. **Paquete Potente (Complejidad MEDIA-ALTA / ALTA — Modelo frontera como Claude Opus o Gemini Pro High):**
   - Tareas: **`T-01`**, **`T-05`**, **`T-09`**
4. **Cierre Final (`qa-auditor` / exportación MP4 definitivo):**
   - Ejecutar `docs/handoffs/05-qa-auditor-verification.md` y exportar el MP4 final unificado.

#### Plantilla rápida para lanzar cualquier lote en una sesión o cambio de modelo
```text
Actúa estrictamente como `frontend-ui` según `AGENTS.md`. Lee `docs/STATE.md` §9 y ejecuta únicamente las tareas [IDs, ej. T-04, T-08, T-13]. Cuando una tarea pida rescatar elementos de la v1, consulta `git show ce24705:<archivo>`. Respeta los bloques congelados y la sincronización de `locucion.mp3`, verifica con `npx tsc --noEmit` y `npx remotion still`, marca esas tareas como COMPLETADO en `docs/STATE.md` y haz commit + push únicamente a `origin/dev` (sin tocar `main`).
```