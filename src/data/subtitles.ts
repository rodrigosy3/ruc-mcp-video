/**
 * Mapa de sincronización milimétrica con `public/audio/locucion.mp3` y subtítulos
 * fieles palabra por palabra a `docs/voiceover-elevenlabs.md`.
 *
 * Cada bloque del audio continuo de ElevenLabs (`181.16 s`) se ancla al inicio exacto
 * de su bloque visual dentro de `RucMcpFullVideo` (`180.00 s` / `10,800` frames),
 * eliminando el desfase acumulado entre escenas y evitando recortar el cierre.
 */
import { sec, toGlobalSec, VIDEO_FPS, type SceneKey } from "../config/timeline";

export interface VoiceoverSegment {
  readonly blockId: string;
  readonly sceneKey: SceneKey;
  /** Inicio del bloque hablado dentro de `public/audio/locucion.mp3` (s). */
  readonly sourceStartSec: number;
  /** Fin del bloque hablado dentro de `public/audio/locucion.mp3` (s). */
  readonly sourceEndSec: number;
  /** Segundo global del video en que arranca este bloque de locución. */
  readonly videoStartSec: number;
  /** Segundo global límite antes del corte siguiente. */
  readonly videoMaxEndSec: number;
}

/**
 * 18 bloques medidos con `ffmpeg silencedetect` sobre `public/audio/locucion.mp3`.
 * Si el segmento cabe de forma natural (`sourceDur <= windowDur`), se reproduce a `1.00x`.
 */
export const VOICEOVER_SEGMENTS: readonly VoiceoverSegment[] = [
  // Escena 01 (global 0.0 – 31.5 s)
  { blockId: "1.1", sceneKey: "scene01", sourceStartSec: 0.0, sourceEndSec: 4.63, videoStartSec: 0.12, videoMaxEndSec: 4.88 },
  { blockId: "1.2", sceneKey: "scene01", sourceStartSec: 5.0, sourceEndSec: 16.33, videoStartSec: 5.05, videoMaxEndSec: 15.95 },
  { blockId: "1.3", sceneKey: "scene01", sourceStartSec: 16.7, sourceEndSec: 25.94, videoStartSec: 16.04, videoMaxEndSec: 24.48 },
  { blockId: "1.4", sceneKey: "scene01", sourceStartSec: 26.3, sourceEndSec: 34.21, videoStartSec: 24.54, videoMaxEndSec: 31.82 },

  // Escena 02 (global 31.5 – 65.0 s; local 0 = 31.5 s) — todos a 1.00x
  { blockId: "2.1", sceneKey: "scene02", sourceStartSec: 34.59, sourceEndSec: 42.2, videoStartSec: 32.05, videoMaxEndSec: 40.35 },
  { blockId: "2.2", sceneKey: "scene02", sourceStartSec: 42.56, sourceEndSec: 51.9, videoStartSec: 40.65, videoMaxEndSec: 50.35 },
  { blockId: "2.3", sceneKey: "scene02", sourceStartSec: 52.26, sourceEndSec: 64.7, videoStartSec: 50.65, videoMaxEndSec: 64.55 },

  // Escena 03 (global 65.0 – 104.5 s; local 0 = 65.0 s) — 3.1 dividido en pausa natural 70.32–70.70 s
  { blockId: "3.1a", sceneKey: "scene03", sourceStartSec: 65.19, sourceEndSec: 70.32, videoStartSec: 65.15, videoMaxEndSec: 70.05 },
  { blockId: "3.1b", sceneKey: "scene03", sourceStartSec: 70.7, sourceEndSec: 80.5, videoStartSec: 70.12, videoMaxEndSec: 78.96 },
  { blockId: "3.2", sceneKey: "scene03", sourceStartSec: 80.84, sourceEndSec: 94.55, videoStartSec: 79.08, videoMaxEndSec: 91.96 },
  { blockId: "3.3", sceneKey: "scene03", sourceStartSec: 94.88, sourceEndSec: 106.25, videoStartSec: 92.1, videoMaxEndSec: 104.25 },

  // Escena 04 (global 104.5 – 148.0 s; local 0 = 104.5 s) — todos a 1.00x
  { blockId: "4.1", sceneKey: "scene04", sourceStartSec: 106.56, sourceEndSec: 111.37, videoStartSec: 104.58, videoMaxEndSec: 109.4 },
  { blockId: "4.2", sceneKey: "scene04", sourceStartSec: 111.75, sourceEndSec: 123.25, videoStartSec: 109.46, videoMaxEndSec: 120.96 },
  { blockId: "4.3", sceneKey: "scene04", sourceStartSec: 123.6, sourceEndSec: 135.41, videoStartSec: 121.05, videoMaxEndSec: 134.35 },
  { blockId: "4.4", sceneKey: "scene04", sourceStartSec: 135.74, sourceEndSec: 145.32, videoStartSec: 134.9, videoMaxEndSec: 147.2 },

  // Escena 05 (global 148.0 – 180.0 s; local 0 = 148.0 s) — 5.3 y 5.4 divididos en pausas naturales
  { blockId: "5.1", sceneKey: "scene05", sourceStartSec: 145.67, sourceEndSec: 155.06, videoStartSec: 148.12, videoMaxEndSec: 156.96 },
  { blockId: "5.2", sceneKey: "scene05", sourceStartSec: 155.42, sourceEndSec: 165.69, videoStartSec: 157.06, videoMaxEndSec: 166.98 },
  { blockId: "5.3a", sceneKey: "scene05", sourceStartSec: 165.98, sourceEndSec: 171.25, videoStartSec: 167.06, videoMaxEndSec: 171.76 },
  { blockId: "5.3b", sceneKey: "scene05", sourceStartSec: 171.45, sourceEndSec: 174.8, videoStartSec: 171.82, videoMaxEndSec: 174.8 },
  { blockId: "5.4a", sceneKey: "scene05", sourceStartSec: 175.23, sourceEndSec: 177.58, videoStartSec: 174.86, videoMaxEndSec: 177.02 },
  { blockId: "5.4b", sceneKey: "scene05", sourceStartSec: 177.89, sourceEndSec: 180.96, videoStartSec: 177.1, videoMaxEndSec: 179.92 },
];

export interface ResolvedVoiceoverSegment extends VoiceoverSegment {
  readonly playbackRate: number;
  readonly videoEndSec: number;
}

export const resolveVoiceoverSegment = (seg: VoiceoverSegment): ResolvedVoiceoverSegment => {
  const sourceDur = seg.sourceEndSec - seg.sourceStartSec;
  const maxWin = seg.videoMaxEndSec - seg.videoStartSec;
  const playbackRate = sourceDur > maxWin ? sourceDur / maxWin : 1;
  const videoEndSec = seg.videoStartSec + sourceDur / playbackRate;
  return { ...seg, playbackRate, videoEndSec };
};

export const RESOLVED_VOICEOVER_SEGMENTS: readonly ResolvedVoiceoverSegment[] =
  VOICEOVER_SEGMENTS.map(resolveVoiceoverSegment);

// ---------------------------------------------------------------------------
// Subtítulos sincronizados palabra por palabra con la locución
// ---------------------------------------------------------------------------

export type SubtitleLines = readonly [string] | readonly [string, string];

export interface SubtitleCue {
  readonly id: string;
  readonly sceneKey: SceneKey;
  readonly blockId: string;
  readonly localStartSec: number;
  readonly localEndSec: number;
  readonly lines: SubtitleLines;
}

export const SUBTITLE_CUES: readonly SubtitleCue[] = [
  // ── Escena 1 · QUÉ ES MCP (local 0 = global 0.0 s) ───────────────────────
  {
    id: "s01-01",
    sceneKey: "scene01",
    blockId: "1.1",
    localStartSec: 0.15,
    localEndSec: 2.55,
    lines: ["¿Cómo conectar ChatGPT a tus endpoints", "en producción"],
  },
  {
    id: "s01-02",
    sceneKey: "scene01",
    blockId: "1.1",
    localStartSec: 2.55,
    localEndSec: 4.85,
    lines: ["sin exponer tu base de datos?"],
  },
  {
    id: "s01-03",
    sceneKey: "scene01",
    blockId: "1.2",
    localStartSec: 5.08,
    localEndSec: 7.75,
    lines: ["Hoy, registrar un RUC", "implica buscarlo en la web,"],
  },
  {
    id: "s01-04",
    sceneKey: "scene01",
    blockId: "1.2",
    localStartSec: 7.75,
    localEndSec: 10.65,
    lines: ["copiar cada campo", "y tipearlo a mano en tu sistema."],
  },
  {
    id: "s01-05",
    sceneKey: "scene01",
    blockId: "1.2",
    localStartSec: 10.90,
    localEndSec: 13.45,
    lines: ["Con MCP, un lenguaje natural en el chat"],
  },
  {
    id: "s01-06",
    sceneKey: "scene01",
    blockId: "1.2",
    localStartSec: 13.45,
    localEndSec: 15.90,
    lines: ["ejecuta tus propios endpoints de forma segura."],
  },
  {
    id: "s01-07",
    sceneKey: "scene01",
    blockId: "1.3",
    localStartSec: 16.08,
    localEndSec: 21.60,
    lines: ["El cliente envía peticiones JSON-RPC sobre HTTP", "hacia una capa MCP intermedia,"],
  },
  {
    id: "s01-08",
    sceneKey: "scene01",
    blockId: "1.3",
    localStartSec: 21.60,
    localEndSec: 24.38,
    lines: ["que valida todo antes de tocar", "tu backend y PostgreSQL."],
  },
  {
    id: "s01-09",
    sceneKey: "scene01",
    blockId: "1.4",
    localStartSec: 24.55,
    localEndSec: 28.20,
    lines: ["MCP no reemplaza tu sistema", "ni da acceso SQL a la IA:"],
  },
  {
    id: "s01-10",
    sceneKey: "scene01",
    blockId: "1.4",
    localStartSec: 28.20,
    localEndSec: 31.45,
    lines: ["solo expone herramientas tipadas", "sobre la lógica que ya tienes."],
  },

  // ── Escena 2 · CAPA SOBRE APP EXISTENTE (local 0 = global 31.5 s) ────────
  {
    id: "s02-01",
    sceneKey: "scene02",
    blockId: "2.1",
    localStartSec: 0.55,
    localEndSec: 3.55,
    lines: ["Partimos de una aplicación real", "que ya opera por sí sola,"],
  },
  {
    id: "s02-02",
    sceneKey: "scene02",
    blockId: "2.1",
    localStartSec: 3.55,
    localEndSec: 8.25,
    lines: ["con su tablero web y sus rutas para consultar", "y registrar contribuyentes manualmente."],
  },
  {
    id: "s02-03",
    sceneKey: "scene02",
    blockId: "2.2",
    localStartSec: 9.15,
    localEndSec: 13.95,
    lines: ["En lugar de duplicar código, montamos", "el servidor MCP dentro del mismo proceso,"],
  },
  {
    id: "s02-04",
    sceneKey: "scene02",
    blockId: "2.2",
    localStartSec: 13.95,
    localEndSec: 18.55,
    lines: ["reutilizando exactamente los mismos servicios", "de negocio que ya usa tu aplicación."],
  },
  {
    id: "s02-05",
    sceneKey: "scene02",
    blockId: "2.3",
    localStartSec: 19.15,
    localEndSec: 22.00,
    lines: ["Desde ahí publicamos", "cinco herramientas controladas:"],
  },
  {
    id: "s02-06",
    sceneKey: "scene02",
    blockId: "2.3",
    localStartSec: 22.00,
    localEndSec: 25.35,
    lines: ["dos de solo lectura: get_ruc y search_rucs;"],
  },
  {
    id: "s02-07",
    sceneKey: "scene02",
    blockId: "2.3",
    localStartSec: 25.35,
    localEndSec: 28.60,
    lines: ["dos de escritura: create_ruc y update_ruc;"],
  },
  {
    id: "s02-08",
    sceneKey: "scene02",
    blockId: "2.3",
    localStartSec: 28.60,
    localEndSec: 31.75,
    lines: ["y una destructiva marcada en rojo: delete_ruc."],
  },

  // ── Escena 3 · OAUTH 2.1 Y VALIDACIÓN (local 0 = global 65.0 s) ──────────
  {
    id: "s03-01",
    sceneKey: "scene03",
    blockId: "3.1",
    localStartSec: 0.45,
    localEndSec: 5.05,
    lines: ["¿Y la seguridad? Si un cliente intenta entrar", "sin token, recibe un 401 inmediato."],
  },
  {
    id: "s03-02",
    sceneKey: "scene03",
    blockId: "3.1",
    localStartSec: 5.05,
    localEndSec: 8.15,
    lines: ["Primero descubre el servidor", "y se registra dinámicamente,"],
  },
  {
    id: "s03-03",
    sceneKey: "scene03",
    blockId: "3.1",
    localStartSec: 8.15,
    localEndSec: 11.45,
    lines: ["pasa por login humano con PKCE S256"],
  },
  {
    id: "s03-04",
    sceneKey: "scene03",
    blockId: "3.1",
    localStartSec: 11.45,
    localEndSec: 13.88,
    lines: ["y obtiene un JWT con su rol embebido."],
  },
  {
    id: "s03-05",
    sceneKey: "scene03",
    blockId: "3.2",
    localStartSec: 14.12,
    localEndSec: 17.35,
    lines: ["Luego aplicamos Zero Trust", "a los datos que genera la IA."],
  },
  {
    id: "s03-06",
    sceneKey: "scene03",
    blockId: "3.2",
    localStartSec: 17.35,
    localEndSec: 21.70,
    lines: ["El validador verifica el prefijo", "y el dígito verificador Módulo 11 de SUNAT:"],
  },
  {
    id: "s03-07",
    sceneKey: "scene03",
    blockId: "3.2",
    localStartSec: 21.70,
    localEndSec: 26.88,
    lines: ["si el modelo alucina un dígito, el esquema", "lo rechaza con 422 antes de tocar la base."],
  },
  {
    id: "s03-08",
    sceneKey: "scene03",
    blockId: "3.3",
    localStartSec: 27.12,
    localEndSec: 31.95,
    lines: ["Y si la IA intenta crear un RUC que ya existe,", "el servicio bloquea la sobrescritura,"],
  },
  {
    id: "s03-09",
    sceneKey: "scene03",
    blockId: "3.3",
    localStartSec: 31.95,
    localEndSec: 35.05,
    lines: ["devuelve CONFLICT_EXISTS con el registro actual"],
  },
  {
    id: "s03-10",
    sceneKey: "scene03",
    blockId: "3.3",
    localStartSec: 35.05,
    localEndSec: 38.55,
    lines: ["y exige confirmación humana", "para actualizar sin perder datos."],
  },

  // ── Escena 4 · RBAC Y AUDITORÍA EN VIVO (local 0 = global 104.5 s) ───────
  {
    id: "s04-01",
    sceneKey: "scene04",
    blockId: "4.1",
    localStartSec: 0.45,
    localEndSec: 4.68,
    lines: ["Veamos cómo funciona en vivo: el chat a la izquierda", "y el tablero de auditoría a la derecha."],
  },
  {
    id: "s04-02",
    sceneKey: "scene04",
    blockId: "4.2",
    localStartSec: 4.90,
    localEndSec: 9.30,
    lines: ["Con el rol viewer, el servidor oculta", "las herramientas de escritura desde tools/list."],
  },
  {
    id: "s04-03",
    sceneKey: "scene04",
    blockId: "4.2",
    localStartSec: 9.30,
    localEndSec: 12.60,
    lines: ["Puede consultar un RUC,", "pero si fuerza un create_ruc,"],
  },
  {
    id: "s04-04",
    sceneKey: "scene04",
    blockId: "4.2",
    localStartSec: 12.60,
    localEndSec: 16.25,
    lines: ["el middleware lo bloquea con FORBIDDEN", "y registra el rechazo en rojo."],
  },
  {
    id: "s04-05",
    sceneKey: "scene04",
    blockId: "4.3",
    localStartSec: 16.55,
    localEndSec: 19.90,
    lines: ["Al cambiar a operator,", "se habilitan cuatro herramientas."],
  },
  {
    id: "s04-06",
    sceneKey: "scene04",
    blockId: "4.3",
    localStartSec: 19.90,
    localEndSec: 23.70,
    lines: ["Ahora registra un RUC válido", "que aparece al instante en el directorio,"],
  },
  {
    id: "s04-07",
    sceneKey: "scene04",
    blockId: "4.3",
    localStartSec: 23.70,
    localEndSec: 28.45,
    lines: ["pero si intenta borrar, el servidor vuelve", "a frenarlo y suma otro bloqueo en el tablero."],
  },
  {
    id: "s04-08",
    sceneKey: "scene04",
    blockId: "4.4",
    localStartSec: 30.40,
    localEndSec: 34.80,
    lines: ["Solo el rol admin ve las cinco herramientas", "y puede ejecutar delete_ruc,"],
  },
  {
    id: "s04-09",
    sceneKey: "scene04",
    blockId: "4.4",
    localStartSec: 34.80,
    localEndSec: 40.05,
    lines: ["enviando siempre un motivo obligatorio", "grabado como evidencia forense en audit_logs."],
  },

  // ── Escena 5 · INTEGRACIÓN EN TU SERVIDOR (local 0 = global 148.0 s) ─────
  {
    id: "s05-01",
    sceneKey: "scene05",
    blockId: "5.1",
    localStartSec: 0.42,
    localEndSec: 3.15,
    lines: ["Lo mejor es que MCP es agnóstico al lenguaje."],
  },
  {
    id: "s05-02",
    sceneKey: "scene05",
    blockId: "5.1",
    localStartSec: 3.15,
    localEndSec: 8.86,
    lines: ["Operes en .NET y C#, Python, Node o Java,", "no necesitas migrar tu backend."],
  },
  {
    id: "s05-03",
    sceneKey: "scene05",
    blockId: "5.2",
    localStartSec: 9.12,
    localEndSec: 12.90,
    lines: ["Basta un único asistente de IA en tu proyecto", "con un prompt claro:"],
  },
  {
    id: "s05-04",
    sceneKey: "scene05",
    blockId: "5.2",
    localStartSec: 12.90,
    localEndSec: 18.92,
    lines: ["auditar tus endpoints, instalar el SDK oficial", "de MCP y envolver tus servicios existentes."],
  },
  {
    id: "s05-05",
    sceneKey: "scene05",
    blockId: "5.3",
    localStartSec: 19.15,
    localEndSec: 23.40,
    lines: ["En cuatro módulos —servidor, herramientas,", "permisos OAuth y auditoría—"],
  },
  {
    id: "s05-06",
    sceneKey: "scene05",
    blockId: "5.3",
    localStartSec: 23.40,
    localEndSec: 26.72,
    lines: ["dejas tu API lista para conectarse con IA."],
  },
  {
    id: "s05-07",
    sceneKey: "scene05",
    blockId: "5.4",
    localStartSec: 26.88,
    localEndSec: 29.15,
    lines: ["Identidad, integridad y trazabilidad:"],
  },
  {
    id: "s05-08",
    sceneKey: "scene05",
    blockId: "5.4",
    localStartSec: 29.15,
    localEndSec: 31.82,
    lines: ["los tres pilares de un MCP listo para producción."],
  },
];

export interface ResolvedSubtitle extends SubtitleCue {
  readonly globalStartSec: number;
  readonly globalEndSec: number;
  readonly startFrame: number;
  readonly endFrame: number;
}

export const resolveSubtitles = (fps: number = VIDEO_FPS): readonly ResolvedSubtitle[] =>
  SUBTITLE_CUES.map((cue) => {
    const globalStartSec = toGlobalSec(cue.sceneKey, cue.localStartSec, fps);
    const globalEndSec = toGlobalSec(cue.sceneKey, cue.localEndSec, fps);
    return {
      ...cue,
      globalStartSec,
      globalEndSec,
      startFrame: sec(globalStartSec, fps),
      endFrame: sec(globalEndSec, fps),
    };
  });

export const SUBTITLES: readonly ResolvedSubtitle[] = resolveSubtitles(VIDEO_FPS);

export const getSubtitleAtGlobalFrame = (
  frame: number,
  subtitles: readonly ResolvedSubtitle[] = SUBTITLES,
): ResolvedSubtitle | null =>
  subtitles.find((s) => frame >= s.startFrame && frame < s.endFrame) ?? null;
