# STATE.md — Estado del Proyecto (`ruc-mcp-video`)

**Última actualización:** 2026-12-06
**Fase actual:** Fase 2 completada — Contratos, Storyboards y Handoffs congelados. Listo para ejecución de `frontend-ui`.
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
| 1 | `docs/handoffs/01-frontend-ui-scaffold-and-core.md` | `frontend-ui` | PENDIENTE | Scaffold raíz Remotion 4, `timeline.ts` (60fps), `tokens.ts`, `fixtures.ts`, `subtitles.ts` |
| 2 | `docs/handoffs/02-frontend-ui-primitives-and-chrome.md` | `frontend-ui` | PENDIENTE | Primitivas CAD/Láser/`FORM` + `SectionHud`, `SubtitleOverlay`, `AudioTrack`, marcos |
| 3 | `docs/handoffs/03-frontend-ui-scenes-01-02-03.md` | `frontend-ui` | PENDIENTE | Escenas 1, 2 y 3 (Puente MCP, Capa sobre App, OAuth 2.1 + Mod-11 + Anti-sobrescritura) |
| 4 | `docs/handoffs/04-frontend-ui-scenes-04-05-root.md` | `frontend-ui` | PENDIENTE | Escenas 4 y 5 (RBAC en vivo + Adopción `.NET`/Agente único) y `src/Root.tsx` |
| 5 | `docs/handoffs/05-qa-auditor-verification.md` | `qa-auditor` | PENDIENTE | Auditoría TypeScript, determinismo, fidelidad `video-brief.md` y capturas `still` |

---

## 3. Artefactos de Planificación Disponibles
- `AGENTS.md` (autocontenido)
- `docs/video-brief.md`
- `docs/technical-script.md` (`180 s` / `10,800 f` @60fps)
- `docs/storyboards.md` (wireframes 16:9 + Mermaid listo para Excalidraw)
- `docs/storyboard-ruc-mcp-video.html` (presentación interactiva 16:9 / exportación PDF)