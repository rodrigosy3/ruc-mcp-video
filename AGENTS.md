# AGENTS.md — Constitución Local Autocontenida (`ruc-mcp-video`)

> **Portabilidad:** Este contrato es 100% autocontenido para poder ejecutarse en cualquier máquina (Antigravity, Codex/CLI o entornos locales) tras clonar el repositorio, sin depender de rutas absolutas externas. Si existe `C:\Users\Usuario\.agents\AGENTS.md` en el entorno local, sus reglas de seguridad se mantienen vigentes.

---

## 1. Propósito y Audiencia del Video
`ruc-mcp-video` es un video técnico programático en **Remotion** (`3m 00s`, `1920x1080`, `60 fps`) dirigido en segunda persona a un dueño de empresa de software / docente que ya opera un backend en producción (referencia principal `.NET / C#`, agnóstico al lenguaje) y desea comprender cómo acoplar un servidor **MCP** (*Model Context Protocol*) encima de sus endpoints existentes sin comprometer seguridad.

- **Fuente de verdad funcional:** `docs/video-brief.md` (fidelidad estricta a `ruc-mcp-demo`).
- **Fuente de verdad temporal y narrativa:** `docs/technical-script.md`.
- **Fuente de verdad espacial:** `docs/storyboards.md` (y lámina interactiva `docs/storyboard-ruc-mcp-video.html`).
- **Sin backend vivo:** Todos los datos (RUCs, JWTs sintéticos, JSON-RPC, `audit_logs`, snippets `.NET` y Python) provienen de fixtures determinísticos en `src/data/fixtures.ts`.

---

## 2. Stack Técnico Congelado
- **Ubicación del scaffold:** Raíz de `ruc-mcp-video/` (`package.json`, `tsconfig.json`, `remotion.config.ts`, `src/`, `public/` conviviendo con `AGENTS.md`, `docs/`, `.agents/` y `skills-lock.json`).
- **Runtime:** Node.js LTS + TypeScript estricto (`"strict": true`).
- **Motor de Video:** Remotion 4.x (`remotion`, `@remotion/cli`, `@remotion/transitions`).
- **Skills locales obligatorias:** Antes de escribir código Remotion, leer `.agents/skills/remotion-best-practices/SKILL.md` y `.agents/skills/remotion-create/SKILL.md`.
- **Estilos:** Tokens TypeScript/CSS nativos en `src/theme/tokens.ts`. Prohibido Tailwind o librerías UI externas innecesarias.
- **Formato y Framerate:** `1920x1080` (16:9 horizontal), `VIDEO_FPS = 60` (`10,800` frames netos para `180.0 s` tras descontar 4 transiciones de `30` frames). Toda animación debe parametrizarse por `fps` mediante `sec(s, fps)`.
- **Audio y subtítulos:** Capa `<AudioTrack>` condicional preparada para pista de locución/TTS opcional en `public/audio/` + `SubtitleOverlay` sincronizado por bloque desde `src/data/subtitles.ts`.

---

## 3. Estructura de Directorios Objetivo
```text
ruc-mcp-video/
├── AGENTS.md
├── package.json
├── tsconfig.json
├── remotion.config.ts
├── skills-lock.json
├── .agents/skills/                  # remotion-best-practices, remotion-create, remotion-render
├── docs/
│   ├── video-brief.md
│   ├── STATE.md
│   ├── technical-script.md
│   ├── storyboards.md
│   ├── storyboard-ruc-mcp-video.html
│   └── handoffs/
├── src/
│   ├── index.ts
│   ├── Root.tsx                     # RucMcpFullVideo (10800f @60fps) + 5 composiciones aisladas
│   ├── config/
│   │   └── timeline.ts              # VIDEO_FPS = 60, sec(), duraciones y rangos de sección
│   ├── theme/
│   │   └── tokens.ts                # Paleta CAD oscura + cortes FORM claros + láser #FF4D2D
│   ├── data/
│   │   ├── fixtures.ts              # RUCs reales/inválidos, OAuth, RBAC, audit_logs, prompt agente
│   │   └── subtitles.ts             # Guion de subtítulos en español (segunda persona al docente)
│   ├── components/
│   │   ├── primitives/              # CadGridBackground, LaserPath, PanelCard, StatusBadge, CodeBlock, JsonPayloadCard, FormCutLayout, DataPacket
│   │   ├── chrome/                  # SectionHud, SubtitleOverlay, AudioTrack, MinimalChatFrame, DashboardFrame, SplitWorkspace, KpiStrip
│   │   └── domain/                  # ToolCatalogGrid, OAuthHandshakeRail, JwtAnatomyCard, Mod11Calculator, ConflictFlowCard, AuditLogTable, RucTableMock, SingleAgentPromptSplit, AgnosticFolderTree
│   └── scenes/
│       ├── Scene01McpBridge.tsx
│       ├── Scene02AppIntegration.tsx
│       ├── Scene03ZeroTrustSecurity.tsx
│       ├── Scene04RbacAuditDemo.tsx
│       └── Scene05AdoptInYourServer.tsx
└── public/
    └── audio/                       # Pista opcional de narración (no requerida para compilar)
```

---

## 4. Dirección de Arte, Motion Design y Libertad Acotada

### A. Paleta y Atmósfera (Inmutable)
- **Lienzo CAD oscuro:** `#0B0E14` (fondo profundo con grilla técnica sutil y perspectiva 3D en escenas arquitectónicas) y `#131822` (superficies/tarjetas con borde `#252D3D` y sombra de elevación).
- **Acento de flujo / láser narrativo:** `#FF4D2D` (línea guía SVG animada con `strokeDashoffset`, nodos activos y tachados de procesos manuales).
- **Estados semánticos heredados de `ruc-mcp-demo`:** `#4C8DFF` (protocolo MCP / azul técnico), `#56D364` (`ALLOWED` / `ACTIVO` / RUC válido), `#FF7B72` (`DENIED` / `FORBIDDEN` / `401` / RUC inválido), `#E3B341` (`ERROR` / `CONFLICT_EXISTS` / confirmación).
- **Cortes de alto contraste (`FORM 01` y `FORM 02`):** Lienzo técnico claro `#F4F3EE` con texto `#111418`, bordes `#111418` de `1.5px` y acento `#FF4D2D`, reservados exclusivamente para la comparativa *Manual vs. MCP* (Escena 1) y la matriz *Adopción Agnóstica `.NET / Python / Node / Java`* (Escena 5).
- **Tipografía:** Sans-serif geométrica/técnica para títulos y subtítulos; **monoespaciada con `fontVariantNumeric: "tabular-nums"`** obligatoria para RUCs, JSON-RPC, JWTs, rutas de archivo y contadores KPI.

### B. Reglas de Motion Design (Prohibido estático/soso)
1. **HUD superior persistente (`SectionHud`):** Montado fuera y por encima de `<TransitionSeries>`. Muestra siempre en la franja superior (`height: 54px`): índice (`01 / 05`), título corto de la sección activa y barra de progreso continua en `#FF4D2D`. Debe adaptar automáticamente su contraste cuando entra un bloque `FORM` claro.
2. **Movimiento continuo con propósito:** Ningún bloque visual permanece congelado más de `2.0 s`. Usar paquetes JSON-RPC viajando sobre `LaserPath`, resaltado progresivo línea por línea en `CodeBlock` (atenuando líneas inactivas al 35% de opacidad), cámara con ligero *zoom/pan* al enfocar fórmulas o JWT y entradas con física `spring()`.
3. **Interacción de chat minimalista:** Representar ChatGPT/Cliente MCP con burbujas limpias y tarjeta compacta JSON-RPC (no replicar una ventana web saturada).

### C. Libertad Creativa Acotada para `frontend-ui`
El rol `frontend-ui` **tiene autorización explícita** para refinar y elevar la calidad visual sobre el storyboard base en: curvas `spring()` (*damping*, *mass*, *stiffness*), intensidad de halos/resplandores SVG, ritmo de micro-transiciones internas, densidad de la grilla CAD, jerarquía tipográfica y detalles de pulido visual. **No tiene autorización** para alterar la paleta principal, introducir degradados morados genéricos, omitir el `SectionHud`, modificar hechos técnicos de `video-brief.md` ni alterar la duración neta de `10,800` frames.

---

## 5. Reglas de Ingeniería, Seguridad y Roles
1. **Determinismo absoluto:** Prohibido `Math.random()`, `Date.now()`, `setTimeout` o CSS `transition`/`@keyframes`. Todo deriva de `useCurrentFrame()` y `fps`.
2. **Idiomas:** Código, componentes, tipos, props y rutas en **inglés**. Textos visibles en pantalla, subtítulos y documentación en **español latinoamericano** (conservando literales técnicos reales como `tools/list`, `tools/call`, `ALLOWED`, `DENIED`, `FORBIDDEN`, `CONFLICT_EXISTS`, `stateless_http=True`, `get_ruc`).
3. **Cero secretos reales:** Tokens JWT, claves PKCE y contraseñas ilustradas deben ser estrictamente sintéticos.
4. **Instalación de dependencias:** Antes de ejecutar `npm install` de paquetes adicionales al scaffold base de Remotion, proponer la lista y esperar confirmación del usuario.
5. **Control de versiones:** No tocar `main` ni ejecutar `git push` sin autorización explícita; trabajar en `dev` o rama local.
6. **Renderizado:** No ejecutar `npx remotion render` completo sin aprobación explícita; validar en Remotion Studio y mediante `npx remotion still` para muestreo.
7. **Frontera de roles:** `architect` solo escribe en `AGENTS.md` y `docs/**`; `frontend-ui` escribe en raíz de proyecto (`package.json`, `tsconfig.json`, `remotion.config.ts`), `src/**`, `public/**` y `docs/STATE.md`; `qa-auditor` solo audita, ejecuta `tsc`/verificaciones y actualiza `docs/STATE.md` (sin editar código de producción).