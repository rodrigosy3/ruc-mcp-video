# Handoff 01 — Scaffold Remotion en Raíz, Timeline (`60 fps`), Tokens y Fixtures

- **Rol asignado:** `frontend-ui`
- **Dependencias previas:** Ninguna. Leer obligatoriamente `.agents/skills/remotion-create/SKILL.md` y `.agents/skills/remotion-best-practices/SKILL.md` antes de ejecutar comandos.
- **Archivos dentro de alcance:** `package.json`, `tsconfig.json`, `remotion.config.ts`, `src/index.ts`, `src/config/timeline.ts`, `src/theme/tokens.ts`, `src/data/fixtures.ts`, `src/data/subtitles.ts`, `public/audio/.gitkeep`, `docs/STATE.md`.

## 1. Objetivo
Inicializar el proyecto Remotion 4.x en la raíz de `ruc-mcp-video/` sin sobrescribir `AGENTS.md`, `docs/`, `.agents/` ni `skills-lock.json`, y crear el núcleo determinístico de tiempos, tokens visuales, fixtures fieles a `docs/video-brief.md` y guion de subtítulos.

## 2. Instrucciones de Scaffold Seguro en Raíz
- `create-video` rechaza carpetas no vacías. Crear el scaffold base de TypeScript en un directorio temporal (o configurar manualmente `package.json` + `tsconfig.json` + `remotion.config.ts` siguiendo `remotion-create`) y copiar únicamente los archivos del scaffold a la raíz sin tocar `AGENTS.md`, `docs/`, `.agents/` ni `skills-lock.json`.
- **Aprobación obligatoria de paquetes:** Antes de ejecutar `npm install`, listar al usuario las dependencias exactas (`remotion`, `@remotion/cli`, `@remotion/transitions`, `@remotion/media` o fuentes si aplica, `react`, `react-dom`, `typescript`) y esperar confirmación.
- Configurar `tsconfig.json` con `"strict": true` y `remotion.config.ts` sin dependencias de Tailwind.

## 3. Contratos de Archivos Core

### A. `src/config/timeline.ts`
- `export const VIDEO_FPS = 60;`
- `export const VIDEO_WIDTH = 1920;`
- `export const VIDEO_HEIGHT = 1080;`
- `export const TRANSITION_DURATION_SEC = 0.5;` (`30` frames @60fps).
- Helper `export const sec = (seconds: number, fps: number = VIDEO_FPS): number => Math.round(seconds * fps);`
- Objeto `SCENES` con metadatos exactos de `docs/technical-script.md`:
  - `scene01`: `32.0 s` (`id: "01"`, `hudTitle: "QUÉ ES MCP"`)
  - `scene02`: `34.0 s` (`id: "02"`, `hudTitle: "CAPA SOBRE APP EXISTENTE"`)
  - `scene03`: `40.0 s` (`id: "03"`, `hudTitle: "OAUTH 2.1 Y VALIDACIÓN"`)
  - `scene04`: `44.0 s` (`id: "04"`, `hudTitle: "RBAC Y AUDITORÍA EN VIVO"`)
  - `scene05`: `32.0 s` (`id: "05"`, `hudTitle: "INTEGRACIÓN EN TU SERVIDOR"`)
- Calcular `TOTAL_DURATION_FRAMES` dinámicamente (`10800` @60fps) y exportar helper `getActiveSectionAtGlobalFrame(frame: number, fps: number)` que devuelva `{ index, total: 5, title, progress, isLightForm }` para que `SectionHud` adapte su contraste en `FORM 01` (Escena 1: `5.0–16.0 s`) y `FORM 02` (Escena 5: `0.0–9.0 s` locales).

### B. `src/theme/tokens.ts`
- Exportar tokens de `AGENTS.md` §4: modo oscuro CAD (`#0B0E14`, `#131822`, `#252D3D`, texto `#E6EDF3`/`#8B949E`), láser narrativo (`#FF4D2D`), semánticos (`#4C8DFF`, `#56D364`, `#FF7B72`, `#E3B341`), modo claro `FORM` (`#F4F3EE`, `#111418`, `#D5D2C8`), escalas tipográficas, radios estrictos y helpers de `tabular-nums`.

### C. `src/data/fixtures.ts`
Todos los datos estrictamente fieles a `docs/video-brief.md`:
- Catálogo de las 5 herramientas MCP (`get_ruc`, `search_rucs`, `create_ruc`, `update_ruc`, `delete_ruc`) con `read_only_hint` / `destructive_hint` y roles autorizados (`viewer`: 2, `operator`: 4, `admin`: 5).
- RUC válido `20601820111` (`SERVICIOS GENERALES SIHUES E.I.R.L.`, pesos `[5,4,3,2,7,6,5,4,3,2]`, productos `[10,0,18,0,7,48,10,0,3,2]`, suma `98`, resto `10`, verificador `1`) y RUC inválido `20601820112` (`422 VALIDATION_ERROR`).
- Segundo RUC válido real/matemáticamente correcto para la demostración de alta con `operator` (verificar módulo 11 en código antes de guardarlo en fixture).
- Secuencia OAuth 2.1 sintética (cabecera `WWW-Authenticate`, `/.well-known/*`, DCR, JWT payload ilustrativo con `"role": "operator"` y TTL `240 min`).
- Eventos cronológicos de `audit_logs` para Escena 4 (`ALLOWED`, `DENIED`, `reason: "Registro duplicado de prueba"`).
- Matriz de SDKs oficiales (`.NET / C#` destacado, `Python`, `TypeScript / Node`, `Java`) y texto conciso del prompt para un único agente de IA + árbol agnóstico `mcp/` (`server`, `tools`, `auth_rbac`, `audit`).

### D. `src/data/subtitles.ts`
- Array tipado de subtítulos en español latinoamericano (tono técnico claro, dirigido en segunda persona al docente, máx. 2 líneas por bloque) cubriendo de `0.0 s` a `179.0 s` alineado exactamente a cada sub-bloque de `docs/technical-script.md`.

## 4. Criterios de Aceptación
- [ ] `npx tsc --noEmit` pasa con 0 errores.
- [ ] `TOTAL_DURATION_FRAMES === 10800` cuando `VIDEO_FPS === 60`.
- [ ] Todo RUC marcado como válido en `fixtures.ts` cumple el algoritmo SUNAT Módulo 11.
- [ ] `AGENTS.md`, `docs/` y `.agents/` permanecen intactos; `docs/STATE.md` actualizado marcando Handoff 01 como `COMPLETADO`.