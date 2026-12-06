# Handoff 05 — Auditoría Técnica, Determinismo, Fidelidad y Capturas Visuales

- **Rol asignado:** `qa-auditor`
- **Dependencias previas:** Handoffs `01` al `04` completados.
- **Archivos dentro de alcance:** Solo lectura sobre `src/**`, `docs/**`, `package.json`; escritura únicamente en `docs/STATE.md` (y reporte en chat; pedir permiso antes de escribir un archivo `docs/handoffs/qa-*.md`).

## 1. Objetivo
Ejecutar una auditoría adversarial independiente del proyecto Remotion antes de que el usuario realice el renderizado final del MP4.

## 2. Lista de Verificación Obligatoria
1. **Compilación y configuración:**
   - Ejecutar `npx tsc --noEmit` (debe devolver código `0`).
   - Ejecutar `npx remotion compositions` verificando `RucMcpFullVideo` en `1920x1080`, `60 fps`, `10800` frames exactos.
2. **Auditoría de Determinismo Remotion (CRÍTICO):**
   - Buscar en `src/**` cualquier ocurrencia de `Math.random`, `Date.now`, `new Date()`, `setTimeout`, `setInterval`, `@keyframes` o `transition:` en estilos CSS. Cualquier coincidencia es hallazgo **BLOQUEANTE**.
3. **Auditoría de Fidelidad contra `docs/video-brief.md`:**
   - Verificar nombres reales de archivos (`app/main.py`, `app/mcp/server.py`, `app/mcp/rbac.py`, `app/schemas/ruc.py`, `app/api/oauth_routes.py`), herramientas (`get_ruc`, `search_rucs`, `create_ruc`, `update_ruc`, `delete_ruc`), matriz RBAC (`2 / 4 / 5`), aritmética SUNAT Módulo 11 (`20601820111` -> suma `98`, resto `10`, dígito `1`; `20601820112` inválido) y ausencia de credenciales reales.
4. **Muestreo Visual Real (`npx remotion still`):**
   - Renderizar en una carpeta temporal (ej. `out/qa-stills/`, excluida en `.gitignore`) 6 fotogramas clave de `RucMcpFullVideo` para verificar ausencia de errores de consola, superposición de `SectionHud`/`SubtitleOverlay` y contraste en cortes `FORM`:
     - Frame `600` (Escena 1 — `FORM 01` claro)
     - Frame `1200` (Escena 1 — Puente MCP CAD oscuro)
     - Frame `2700` (Escena 2 — Split código / capa MCP)
     - Frame `5100` (Escena 3 — Calculadora SUNAT Mod-11)
     - Frame `7200` (Escena 4 — Split Workspace RBAC `operator`/`viewer`)
     - Frame `9100` (Escena 5 — `FORM 02` `.NET / C#`)
5. **Validación de `<AudioTrack>`:** Confirmar que el proyecto renderiza los *stills* sin fallar cuando `public/audio/` no contiene archivos de audio.

## 3. Criterios de Aceptación
- [ ] Veredicto explícito (`APROBADO` o `BLOQUEADO`) con evidencia real de comandos ejecutados.
- [ ] Cero modificaciones a `src/**` por parte de `qa-auditor`.
- [ ] `docs/STATE.md` actualizado con el veredicto final.