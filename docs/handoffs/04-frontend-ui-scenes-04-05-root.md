# Handoff 04 — Escenas 4 y 5 (RBAC en Vivo, Adopción `.NET`/Agente Único) y `Root.tsx`

- **Rol asignado:** `frontend-ui`
- **Dependencias previas:** Handoff 03 completado.
- **Archivos dentro de alcance:** `src/components/domain/AuditLogTable.tsx`, `src/components/domain/RucTableMock.tsx`, `src/components/domain/SingleAgentPromptSplit.tsx`, `src/components/domain/AgnosticFolderTree.tsx`, `src/scenes/Scene04RbacAuditDemo.tsx`, `src/scenes/Scene05AdoptInYourServer.tsx`, `src/VideoComposition.tsx`, `src/Root.tsx`, `src/index.ts`, `docs/STATE.md`.

## 1. Objetivo
Implementar la demostración en pantalla dividida de RBAC + auditoría (Escena 4), el cierre práctico de adopción en servidores existentes con un único agente de IA (Escena 5) y ensamblar `RucMcpFullVideo` + las 5 composiciones aisladas en `src/Root.tsx`.

## 2. Especificaciones por Escena y Ensamblaje

### A. `Scene04RbacAuditDemo.tsx` (`44.0 s` | `2640 f` @60fps)
Usar `SplitWorkspace` (`MinimalChatFrame` izquierda + `DashboardFrame` derecha):
- `0.0 – 4.0 s`: Entrada del workspace con RUC semilla `20601820111` y KPIs iniciales (`ALLOWED: 1`, `DENIED: 0`, `ERROR: 0`).
- `4.0 – 16.0 s` (**Rol `viewer`**): `tools/list` muestra solo 2 herramientas (`get_ruc`, `search_rucs`). `get_ruc` -> fila verde `ALLOWED` (`KPI -> 2`). Llamada forzada a `create_ruc` -> `_rbac_mcp_middleware` devuelve `FORBIDDEN` (`isError: true`) -> inserción animada de fila roja `DENIED` en `AuditLogTable` (`KPI -> 1` con pulso).
- `16.0 – 30.0 s` (**Rol `operator`**): `tools/list` habilita 4 herramientas. Invoca `create_ruc` con el segundo RUC válido -> pestaña conmuta a **Directorio RUC** (`RucTableMock`) apareciendo la nueva fila y un *drawer*/modal breve con `extra_data` JSONB. Luego intenta `delete_ruc` -> bloqueado `FORBIDDEN` -> pestaña regresa a **Auditoría MCP** agregando fila `DENIED` (`KPI -> 2`).
- `30.0 – 44.0 s` (**Rol `admin`**): `tools/list` expone las 5 herramientas. Ejecuta `delete_ruc` con `reason: "Registro duplicado de prueba"` -> fila verde `ALLOWED` destacando `audit_logs.detail`.

### B. `Scene05AdoptInYourServer.tsx` (`32.0 s` | `1920 f` @60fps)
- `0.0 – 9.0 s`: Corte `FormCutLayout` (`FORM 02`) mostrando SDKs oficiales MCP en **`.NET / C#`** (resaltado como tarjeta principal con borde `#FF4D2D`), `Python`, `TypeScript / Node` y `Java`, dejando claro que MCP envuelve endpoints existentes sin migrar tecnología.
- `9.0 – 20.0 s`: `SingleAgentPromptSplit` sobre lienzo CAD oscuro. Izquierda: prompt directo que el docente envía a su único asistente de IA (auditar proyecto -> instalar SDK oficial -> envolver endpoints con OAuth + DTO + `audit_logs`). Derecha: checklist reactiva iluminándose paso a paso sin mencionar arquitecturas multi-rol.
- `20.0 – 27.0 s`: `AgnosticFolderTree` mostrando la carpeta `mcp/` que crea la IA en su proyecto (`server`, `tools`, `auth_rbac`, `audit`) con descripción en una línea de cada módulo.
- `27.0 – 32.0 s`: Cierre con los 3 pilares Zero Trust (**Identidad · Integridad · Trazabilidad**) + pie `ruc-mcp-demo` + fade out final (`31.0 – 32.0 s`).

### C. `src/VideoComposition.tsx` y `src/Root.tsx`
- `VideoComposition.tsx`: Monta `<AbsoluteFill>` conteniendo:
  1. `<TransitionSeries>` con las 5 escenas y las 4 transiciones exactas de `docs/technical-script.md` (`slide from-right`, `wipe from-left`, `slide from-bottom`, `fade`, todas de `sec(0.5, fps)`).
  2. `<SectionHud />` renderizado **encima** de `<TransitionSeries>` (nunca dentro de las escenas).
  3. `<SubtitleOverlay />` renderizado encima en la zona inferior.
  4. `<AudioTrack audioSrc={props.audioSrc} />` opcional tipado con props por defecto (`audioSrc: undefined`).
- `src/Root.tsx`: Registrar:
  - `RucMcpFullVideo` (`1920x1080`, `60 fps`, `10800` frames).
  - Las 5 composiciones individuales (`Scene01McpBridge` a `Scene05AdoptInYourServer`) para iteración rápida en Remotion Studio.

## 3. Criterios de Aceptación
- [ ] `npx tsc --noEmit` pasa con 0 errores.
- [ ] `npx remotion compositions` lista `RucMcpFullVideo` con `10800` frames @ `60 fps` y las 5 composiciones aisladas.
- [ ] `docs/STATE.md` actualizado marcando Handoff 04 como `COMPLETADO`.