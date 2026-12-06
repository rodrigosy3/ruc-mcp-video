# Handoff 02 — Primitivas Visuales CAD/Láser, `SectionHud`, `SubtitleOverlay` y Marcos

- **Rol asignado:** `frontend-ui`
- **Dependencias previas:** Handoff 01 completado.
- **Archivos dentro de alcance:** `src/components/primitives/**`, `src/components/chrome/**`, `docs/STATE.md`.

## 1. Objetivo
Construir la biblioteca de componentes reutilizables de *Motion Design* (estética CAD oscura + acento láser `#FF4D2D` + cortes `FORM` claros) y la capa global de interfaz (`SectionHud`, `SubtitleOverlay`, `AudioTrack` y marcos de pantalla dividida).

## 2. Libertad Creativa Acotada
Aplica criterio de especialista en *Motion Design* para lograr fluidez profesional: ajusta curvas `spring()` suaves (`60 fps`), profundidad de grilla en perspectiva, resplandores discretos en líneas láser SVG, espaciado editorial y micro-movimientos continuos. Mantén estrictamente los tokens de `src/theme/tokens.ts` y la regla de determinismo (`useCurrentFrame()`).

## 3. Componentes Obligatorios

### A. `src/components/primitives/`
1. **`CadGridBackground.tsx`:** Lienzo `#0B0E14` con grilla ortogonal + plano opcional en perspectiva 3D (`perspective` + `rotateX`), desplazamiento lento derivado de `frame` y halo radial sutil detrás del punto focal.
2. **`LaserPath.tsx`:** Conector SVG en `#FF4D2D` (o color semántico configurable) animado con `strokeDashoffset`, nodo de pulso en la punta y flecha opcional.
3. **`DataPacket.tsx`:** Paquete JSON-RPC o etiqueta corta que viaja a lo largo de coordenadas `(x1, y1) -> (x2, y2)` interpoladas con `Easing`.
4. **`PanelCard.tsx`:** Tarjeta `#131822` con borde `#252D3D`, sombra de elevación, encabezado técnico opcional y entrada controlada por `spring`.
5. **`StatusBadge.tsx`:** Etiqueta monoespaciada de alto contraste para `ALLOWED`, `DENIED`, `FORBIDDEN`, `CONFLICT_EXISTS`, `401`, `422`, `ACTIVO`, `read_only_hint`, `destructive_hint`.
6. **`CodeBlock.tsx`:** Bloque de código monoespaciado con numeración de líneas y prop `activeLines: number[]` que ilumina las líneas activas y atenúa las inactivas al `35%` de opacidad.
7. **`JsonPayloadCard.tsx`:** Visor compacto de JSON con resaltado sintáctico determinístico y soporte para resaltar una clave específica (ej. `"role"`, `"existing_record"`, `"extra_data"`).
8. **`FormCutLayout.tsx`:** Plantilla editorial de alto contraste claro (`#F4F3EE`, bordes `#111418`, etiqueta `FORM 01` / `FORM 02` en esquina superior derecha) con espacio reservado para el `SectionHud` y `SubtitleOverlay`.

### B. `src/components/chrome/`
1. **`SectionHud.tsx`:** Franja superior persistente (`54px`) montada sobre `<TransitionSeries>`. Consume `getActiveSectionAtGlobalFrame(frame, fps)` para mostrar: indicador `01 / 05`, título corto de sección, tiempo formateado `MM:SS` en `tabular-nums` y barra de progreso continua en `#FF4D2D`. Transiciona suavemente a contraste claro cuando `isLightForm === true`.
2. **`SubtitleOverlay.tsx`:** Franja inferior limpia (máx. 2 líneas centradas sobre píldora translúcida con alto contraste) sincronizada con `src/data/subtitles.ts` y entrada/salida suave de `6 frames`.
3. **`AudioTrack.tsx`:** Componente desacoplado que acepta `audioSrc?: string` (por defecto `undefined`). Cuando se proporcione un archivo en `public/audio/`, renderiza `<Audio src={staticFile(audioSrc)} />`; si no existe o es `undefined`, retorna `null` sin romper el render ni lanzar advertencias.
4. **`MinimalChatFrame.tsx`:** Marco minimalista estilo mensajería limpia (burbujas de prompt del usuario + respuesta concisa + tarjeta JSON-RPC colapsable + badge de rol activo), sin clutter de interfaz web completa.
5. **`DashboardFrame.tsx`:** Marco estilizado fiel al Dashboard SSR de `ruc-mcp-demo` con pestañas conmutables (`Directorio RUC` / `Auditoría MCP`) y barra `KpiStrip` integrada.
6. **`KpiStrip.tsx`:** Contadores animados (`tabular-nums`) para `ALLOWED`, `DENIED` y `ERROR` con pulso de color en el borde cuando cambia un valor.
7. **`SplitWorkspace.tsx`:** Contenedor 42% / 58% con área segura respetando `SectionHud` (arriba) y `SubtitleOverlay` (abajo).

## 4. Criterios de Aceptación
- [ ] Cero usos de `Math.random()`, `Date.now()` o `transition`/`@keyframes` de CSS en todos los componentes.
- [ ] Ningún componente se solapa con los `54px` superiores (`SectionHud`) ni los `96px` inferiores (`SubtitleOverlay`).
- [ ] `npx tsc --noEmit` pasa sin errores.
- [ ] `docs/STATE.md` actualizado marcando Handoff 02 como `COMPLETADO`.