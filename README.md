# `ruc-mcp-video`

Video técnico programático desarrollado en **Remotion** (`3m 00s`, `1920x1080`, `60 fps`) que explica cómo acoplar un servidor **MCP** (*Model Context Protocol*) encima de un backend existente en producción (referencia principal en `.NET / C#` y demo basada en `ruc-mcp-demo`) aplicando principios **Zero Trust**.

---

## Especificaciones Técnicas

- **Resolución:** `1920x1080` (16:9 Full HD)
- **Framerate:** `60 fps` (`10,800` frames netos para `180.0 s` tras descontar 4 transiciones de `30` frames)
- **Motor:** Remotion 4.x + TypeScript estricto (`"strict": true`)
- **Datos:** 100% determinísticos mediante fixtures locales (sin backend vivo ni secretos reales)
- **Audio y Subtítulos:** Capa `<AudioTrack>` condicional para locución opcional en `public/audio/` + `SubtitleOverlay` sincronizado

---

## Estructura de Escenas

1. **Escena 01 (`Scene01McpBridge` · `32.0 s`):** Qué es MCP, comparativa *Manual vs. MCP* (`FORM 01`) y puente sobre Streamable HTTP.
2. **Escena 02 (`Scene02AppIntegration` · `34.0 s`):** Capa MCP acoplada sobre una aplicación existente sin duplicar lógica y catálogo de 5 herramientas.
3. **Escena 03 (`Scene03ZeroTrustSecurity` · `40.0 s`):** Seguridad OAuth 2.1 + DCR + PKCE `S256`, validación SUNAT Módulo 11 y regla anti-sobrescritura (`CONFLICT_EXISTS`).
4. **Escena 04 (`Scene04RbacAuditDemo` · `44.0 s`):** Demo en vivo en pantalla dividida comparando roles `viewer`, `operator` y `admin` con trazabilidad en `audit_logs`.
5. **Escena 05 (`Scene05AdoptInYourServer` · `32.0 s`):** Adopción agnóstica (`.NET / C#`, Python, Node, Java — `FORM 02`) y guía para agente único.

---

## Documentación de Planificación y Contratos

- [`AGENTS.md`](AGENTS.md) — Constitución local, dirección de arte, tokens y reglas de ingeniería.
- [`docs/video-brief.md`](docs/video-brief.md) — Fuente de verdad funcional basada en `ruc-mcp-demo`.
- [`docs/STATE.md`](docs/STATE.md) — Estado actual del proyecto y tablero de handoffs.
- [`docs/technical-script.md`](docs/technical-script.md) — Guion técnico cuadro a cuadro a `60 fps`.
- [`docs/storyboards.md`](docs/storyboards.md) — Storyboards espaciales 16:9 y diagrama Mermaid.
- [`docs/storyboard_ruc_mcp_video.html`](docs/storyboard_ruc_mcp_video.html) — Lámina visual interactiva del storyboard.
- [`docs/handoffs/`](docs/handoffs/) — Contratos atómicos (`01` al `05`) para implementación (`frontend-ui`) y verificación (`qa-auditor`).

---

## Estado Actual

Fase 2 completada: arquitectura, storyboards, guion técnico y handoffs congelados. Pendiente de ejecutar el scaffold e implementación de Remotion siguiendo el orden definido en [`docs/STATE.md`](docs/STATE.md).
