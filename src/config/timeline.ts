/**
 * Núcleo temporal determinístico de `ruc-mcp-video`.
 *
 * Fuente de verdad: `docs/technical-script.md`.
 * Toda marca de tiempo se define en segundos y se convierte a frames con `sec(s, fps)`.
 */

export const VIDEO_FPS = 60;
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;

/** Duración de cada transición solapada de `<TransitionSeries>` (30 f @60fps). */
export const TRANSITION_DURATION_SEC = 0.5;

/** Duración neta contractual del video completo @60fps (180.0 s). */
export const EXPECTED_TOTAL_DURATION_FRAMES = 10800;

/** Convierte segundos a frames enteros para un `fps` dado. */
export const sec = (seconds: number, fps: number = VIDEO_FPS): number =>
  Math.round(seconds * fps);

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

export type SceneKey = "scene01" | "scene02" | "scene03" | "scene04" | "scene05";
export type SceneId = "01" | "02" | "03" | "04" | "05";

export type SceneComponentName =
  | "Scene01McpBridge"
  | "Scene02AppIntegration"
  | "Scene03ZeroTrustSecurity"
  | "Scene04RbacAuditDemo"
  | "Scene05AdoptInYourServer";

/** Transición de salida hacia la escena siguiente (ver tabla maestra del guion). */
export type ExitTransition =
  | { readonly kind: "slide"; readonly direction: "from-right" | "from-bottom" }
  | { readonly kind: "wipe"; readonly direction: "from-left" }
  | { readonly kind: "fade" }
  | { readonly kind: "internal-fade-out"; readonly durationSec: number };

export type VisualMode = "cad-dark" | "form-light" | "split";

export interface TimeRangeSec {
  readonly startSec: number;
  readonly endSec: number;
}

export interface SceneBlock extends TimeRangeSec {
  /** Identificador del sub-bloque en el guion técnico (ej. `"1.2"`). */
  readonly id: string;
  readonly label: string;
  readonly visualMode: VisualMode;
}

export interface SceneMeta {
  readonly key: SceneKey;
  readonly id: SceneId;
  readonly hudTitle: string;
  readonly componentName: SceneComponentName;
  readonly durationSec: number;
  readonly exitTransition: ExitTransition;
  /** Rangos locales (segundos) en los que la escena muestra un corte claro `FORM`. */
  readonly lightFormRanges: readonly TimeRangeSec[];
  readonly blocks: readonly SceneBlock[];
}

// ---------------------------------------------------------------------------
// Metadatos de escenas (docs/technical-script.md §1 y §2)
// ---------------------------------------------------------------------------

export const SCENES = {
  scene01: {
    key: "scene01",
    id: "01",
    hudTitle: "QUÉ ES MCP",
    componentName: "Scene01McpBridge",
    durationSec: 32.0,
    exitTransition: { kind: "slide", direction: "from-right" },
    lightFormRanges: [{ startSec: 5.0, endSec: 16.0 }],
    blocks: [
      { id: "1.1", label: "Apertura Editorial", startSec: 0.0, endSec: 5.0, visualMode: "cad-dark" },
      { id: "1.2", label: "FORM 01: Manual vs. MCP", startSec: 5.0, endSec: 16.0, visualMode: "form-light" },
      { id: "1.3", label: "Arquitectura Puente", startSec: 16.0, endSec: 25.0, visualMode: "cad-dark" },
      { id: "1.4", label: "Cierre de Concepto", startSec: 25.0, endSec: 31.0, visualMode: "cad-dark" },
      { id: "1.5", label: "Margen de Salida", startSec: 31.0, endSec: 32.0, visualMode: "cad-dark" },
    ],
  },
  scene02: {
    key: "scene02",
    id: "02",
    hudTitle: "CAPA SOBRE APP EXISTENTE",
    componentName: "Scene02AppIntegration",
    durationSec: 34.0,
    exitTransition: { kind: "wipe", direction: "from-left" },
    lightFormRanges: [],
    blocks: [
      { id: "2.1", label: "La App Base Ya Opera", startSec: 0.0, endSec: 9.0, visualMode: "cad-dark" },
      { id: "2.2", label: "Montaje de la Capa /mcp", startSec: 9.0, endSec: 19.0, visualMode: "split" },
      { id: "2.3", label: "Catálogo de 5 Herramientas", startSec: 19.0, endSec: 33.0, visualMode: "cad-dark" },
      { id: "2.4", label: "Margen de Salida", startSec: 33.0, endSec: 34.0, visualMode: "cad-dark" },
    ],
  },
  scene03: {
    key: "scene03",
    id: "03",
    hudTitle: "OAUTH 2.1 Y VALIDACIÓN",
    componentName: "Scene03ZeroTrustSecurity",
    durationSec: 40.0,
    exitTransition: { kind: "slide", direction: "from-bottom" },
    lightFormRanges: [],
    blocks: [
      { id: "3.1", label: "Handshake OAuth 2.1 + PKCE", startSec: 0.0, endSec: 14.0, visualMode: "cad-dark" },
      { id: "3.2", label: "Integridad: Validador SUNAT Mod-11", startSec: 14.0, endSec: 27.0, visualMode: "split" },
      { id: "3.3", label: "Anti-sobrescritura (ADR-003)", startSec: 27.0, endSec: 39.0, visualMode: "cad-dark" },
      { id: "3.4", label: "Margen de Salida", startSec: 39.0, endSec: 40.0, visualMode: "cad-dark" },
    ],
  },
  scene04: {
    key: "scene04",
    id: "04",
    hudTitle: "RBAC Y AUDITORÍA EN VIVO",
    componentName: "Scene04RbacAuditDemo",
    durationSec: 44.0,
    exitTransition: { kind: "fade" },
    lightFormRanges: [],
    blocks: [
      { id: "4.1", label: "Entrada Split Workspace", startSec: 0.0, endSec: 4.0, visualMode: "split" },
      { id: "4.2", label: "viewer: Solo Lectura + Bloqueo", startSec: 4.0, endSec: 16.0, visualMode: "split" },
      { id: "4.3", label: "operator: Alta RUC + Bloqueo Delete", startSec: 16.0, endSec: 30.0, visualMode: "split" },
      { id: "4.4", label: "admin: Borrado Auditado", startSec: 30.0, endSec: 43.0, visualMode: "split" },
      { id: "4.5", label: "Margen de Salida", startSec: 43.0, endSec: 44.0, visualMode: "split" },
    ],
  },
  scene05: {
    key: "scene05",
    id: "05",
    hudTitle: "INTEGRACIÓN EN TU SERVIDOR",
    componentName: "Scene05AdoptInYourServer",
    durationSec: 32.0,
    exitTransition: { kind: "internal-fade-out", durationSec: 1.0 },
    lightFormRanges: [{ startSec: 0.0, endSec: 9.0 }],
    blocks: [
      { id: "5.1", label: "FORM 02: Agnóstico al Lenguaje", startSec: 0.0, endSec: 9.0, visualMode: "form-light" },
      { id: "5.2", label: "Flujo con un Único Agente de IA", startSec: 9.0, endSec: 20.0, visualMode: "split" },
      { id: "5.3", label: "Qué Crea el Agente en tu Proyecto", startSec: 20.0, endSec: 27.0, visualMode: "cad-dark" },
      { id: "5.4", label: "Cierre — 3 Pilares Zero Trust", startSec: 27.0, endSec: 31.0, visualMode: "cad-dark" },
      { id: "5.5", label: "Fade Out Final", startSec: 31.0, endSec: 32.0, visualMode: "cad-dark" },
    ],
  },
} as const satisfies Record<SceneKey, SceneMeta>;

/** Orden de reproducción dentro de `<TransitionSeries>`. */
export const SCENE_ORDER: readonly SceneKey[] = [
  "scene01",
  "scene02",
  "scene03",
  "scene04",
  "scene05",
];

export const SCENE_COUNT = SCENE_ORDER.length;

// ---------------------------------------------------------------------------
// Helpers de duración y rangos
// ---------------------------------------------------------------------------

export const getTransitionDurationFrames = (fps: number = VIDEO_FPS): number =>
  sec(TRANSITION_DURATION_SEC, fps);

export const getSceneDurationFrames = (key: SceneKey, fps: number = VIDEO_FPS): number =>
  sec(SCENES[key].durationSec, fps);

/** Número de transiciones solapadas (la última escena cierra con fade interno). */
export const TRANSITION_COUNT = SCENE_COUNT - 1;

/** Duración neta: suma de escenas menos los solapamientos de las transiciones. */
export const getTotalDurationFrames = (fps: number = VIDEO_FPS): number =>
  SCENE_ORDER.reduce((acc, key) => acc + getSceneDurationFrames(key, fps), 0) -
  TRANSITION_COUNT * getTransitionDurationFrames(fps);

export const TOTAL_DURATION_FRAMES = getTotalDurationFrames(VIDEO_FPS);

if (TOTAL_DURATION_FRAMES !== EXPECTED_TOTAL_DURATION_FRAMES) {
  throw new Error(
    `[timeline] TOTAL_DURATION_FRAMES=${TOTAL_DURATION_FRAMES} no coincide con el contrato (${EXPECTED_TOTAL_DURATION_FRAMES} f @${VIDEO_FPS}fps).`,
  );
}

export interface FrameRange {
  /** Primer frame global (inclusivo). */
  readonly from: number;
  /** Último frame global (inclusivo). */
  readonly to: number;
  readonly durationInFrames: number;
}

/** Rango global de una escena considerando los solapamientos de transición. */
export const getSceneGlobalRange = (key: SceneKey, fps: number = VIDEO_FPS): FrameRange => {
  const index = SCENE_ORDER.indexOf(key);
  const transition = getTransitionDurationFrames(fps);
  let from = 0;
  for (let i = 0; i < index; i++) {
    from += getSceneDurationFrames(SCENE_ORDER[i], fps) - transition;
  }
  const durationInFrames = getSceneDurationFrames(key, fps);
  return { from, to: from + durationInFrames - 1, durationInFrames };
};

/** Convierte un tiempo local de escena (segundos) a segundos globales del video. */
export const toGlobalSec = (key: SceneKey, localSec: number, fps: number = VIDEO_FPS): number =>
  getSceneGlobalRange(key, fps).from / fps + localSec;

const isWithinRanges = (localSec: number, ranges: readonly TimeRangeSec[]): boolean =>
  ranges.some((r) => localSec >= r.startSec && localSec < r.endSec);

// ---------------------------------------------------------------------------
// Sección activa para el `SectionHud`
// ---------------------------------------------------------------------------

export interface ActiveSection {
  /** Índice 1-based de la sección activa (1..5). */
  readonly index: number;
  readonly total: number;
  readonly key: SceneKey;
  readonly id: SceneId;
  readonly title: string;
  /** Progreso global continuo del video (0..1) para la barra láser del HUD. */
  readonly progress: number;
  /** Progreso local de la sección activa (0..1). */
  readonly sectionProgress: number;
  /** Frame local dentro de la escena activa. */
  readonly localFrame: number;
  /** `true` cuando la escena activa está en un corte claro (`FORM 01` / `FORM 02`). */
  readonly isLightForm: boolean;
}

/**
 * Devuelve la sección activa para un frame global.
 *
 * Durante un solapamiento de transición (30 f), el HUD cambia a la escena entrante
 * en el punto medio de la transición, para que el cambio de título coincida con el
 * instante en que la escena entrante domina visualmente el cuadro.
 */
export const getActiveSectionAtGlobalFrame = (
  frame: number,
  fps: number = VIDEO_FPS,
): ActiveSection => {
  const total = getTotalDurationFrames(fps);
  const clamped = Math.min(Math.max(Math.floor(frame), 0), total - 1);
  const halfTransition = Math.floor(getTransitionDurationFrames(fps) / 2);

  let activeIndex = 0;
  for (let i = 1; i < SCENE_ORDER.length; i++) {
    const { from } = getSceneGlobalRange(SCENE_ORDER[i], fps);
    if (clamped >= from + halfTransition) {
      activeIndex = i;
    }
  }

  const key = SCENE_ORDER[activeIndex];
  const meta: SceneMeta = SCENES[key];
  const range = getSceneGlobalRange(key, fps);
  const localFrame = clamped - range.from;
  const localSec = localFrame / fps;

  return {
    index: activeIndex + 1,
    total: SCENE_COUNT,
    key,
    id: meta.id,
    title: meta.hudTitle,
    progress: total > 1 ? clamped / (total - 1) : 1,
    sectionProgress: range.durationInFrames > 1 ? localFrame / (range.durationInFrames - 1) : 1,
    localFrame,
    isLightForm: isWithinRanges(localSec, meta.lightFormRanges),
  };
};

/** Formatea frames como `MM:SS` para el timecode del HUD. */
export const formatTimecode = (frame: number, fps: number = VIDEO_FPS): string => {
  const totalSeconds = Math.max(0, Math.floor(frame / fps));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};
