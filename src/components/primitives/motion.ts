/**
 * Utilidades de motion design compartidas por primitivas y chrome.
 * 100% determinísticas: todo deriva de `frame` + `fps` (nunca de reloj ni aleatoriedad).
 */
import { Easing, interpolate, spring, type SpringConfig } from "remotion";
import { sec } from "../../config/timeline";

/** Presets de `spring()` afinados para 60 fps. */
export const SPRINGS = {
  /** Entrada editorial sin rebote (paneles, layouts). */
  soft: { damping: 200, mass: 1, stiffness: 110 },
  /** Entrada con micro-rebote controlado (tarjetas, badges). */
  gentle: { damping: 22, mass: 0.9, stiffness: 130 },
  /** Respuesta rápida (pops, pulsos, contadores). */
  snappy: { damping: 18, mass: 0.55, stiffness: 210 },
} as const satisfies Record<string, Partial<SpringConfig>>;

export type SpringPreset = keyof typeof SPRINGS;

/** Curvas bezier editoriales. */
export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.55, 0, 1, 0.45),
  linear: Easing.linear,
} as const;

/** `interpolate()` con extrapolación fija (clamp) en ambos extremos. */
export const clampInterpolate = (
  value: number,
  input: readonly number[],
  output: readonly number[],
  easing?: (t: number) => number,
): number =>
  interpolate(value, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Progreso `spring()` (0..1) que arranca tras `delaySec`. */
export const springIn = ({
  frame,
  fps,
  delaySec = 0,
  preset = "gentle",
  durationSec,
}: {
  frame: number;
  fps: number;
  delaySec?: number;
  preset?: SpringPreset;
  durationSec?: number;
}): number =>
  spring({
    frame: frame - sec(delaySec, fps),
    fps,
    config: SPRINGS[preset],
    durationInFrames: durationSec === undefined ? undefined : sec(durationSec, fps),
  });

/** Progreso lineal 0..1 entre `startSec` y `startSec + durationSec`, con easing opcional. */
export const progressBetween = (
  frame: number,
  fps: number,
  startSec: number,
  durationSec: number,
  easing: (t: number) => number = EASE.inOut,
): number => {
  const start = sec(startSec, fps);
  const end = start + Math.max(1, sec(durationSec, fps));
  return clampInterpolate(frame, [start, end], [0, 1], easing);
};

/** Opacidad de entrada/salida simétrica para elementos con vida limitada. */
export const lifeOpacity = (
  frame: number,
  fps: number,
  startSec: number,
  endSec: number,
  fadeSec: number = 0.2,
): number => {
  const s = sec(startSec, fps);
  const e = sec(endSec, fps);
  const f = Math.max(1, sec(fadeSec, fps));
  if (frame < s || frame > e) return 0;
  return Math.min(clampInterpolate(frame, [s, s + f], [0, 1]), clampInterpolate(frame, [e - f, e], [1, 0]));
};

/** Oscilación senoidal determinística (micro-movimiento continuo). */
export const oscillate = (frame: number, fps: number, periodSec: number = 4, phase: number = 0): number =>
  Math.sin((frame / Math.max(1, periodSec * fps)) * Math.PI * 2 + phase);

/** Interpolación lineal simple. */
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
