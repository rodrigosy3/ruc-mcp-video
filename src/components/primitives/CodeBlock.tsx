import type { CSSProperties, ReactNode } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import {
  cad,
  fontSize as fontSizes,
  INACTIVE_CODE_LINE_OPACITY,
  laser,
  lineHeight,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { clampInterpolate, EASE, lerp } from "./motion";
import { PanelCard } from "./PanelCard";
import { TOKEN_COLORS, tokenizeLine, type CodeLanguage } from "./syntax";

export interface HighlightStep {
  /** Segundo local en que este conjunto de líneas pasa a estar activo. */
  readonly atSec: number;
  /** Índices 0-based de las líneas activas. */
  readonly lines: readonly number[];
}

export interface CodeBlockProps {
  readonly lines: readonly string[];
  readonly language?: CodeLanguage;
  /**
   * Índices 0-based de líneas activas (opacidad 100%); el resto se atenúa al 35%.
   * `undefined` = todas activas.
   */
  readonly activeLines?: readonly number[];
  /** Secuencia temporal de resaltado progresivo (tiene prioridad sobre `activeLines` desde su primer paso). */
  readonly highlightSchedule?: readonly HighlightStep[];
  /** Duración del fundido entre pasos de resaltado (s). */
  readonly highlightFadeSec?: number;
  /** Ruta del archivo mostrada en el encabezado (ej. `app/main.py`). */
  readonly path?: string;
  readonly title?: string;
  readonly headerRight?: ReactNode;
  readonly startLineNumber?: number;
  readonly fontSize?: number;
  /** Entrada del panel (s). */
  readonly delaySec?: number;
  /** Revelado línea por línea: segundos entre líneas (0 = sin revelado). */
  readonly revealStaggerSec?: number;
  readonly revealStartSec?: number;
  readonly style?: CSSProperties;
}

const activenessFor = (
  lineIndex: number,
  frame: number,
  fps: number,
  baseline: readonly number[] | undefined,
  schedule: readonly HighlightStep[] | undefined,
  fadeSec: number,
): number => {
  const inSet = (set: readonly number[] | undefined): number =>
    set === undefined ? 1 : set.includes(lineIndex) ? 1 : 0;

  if (!schedule || schedule.length === 0) return inSet(baseline);

  let k = -1;
  for (let i = 0; i < schedule.length; i++) {
    if (frame >= sec(schedule[i].atSec, fps)) k = i;
  }
  if (k < 0) return inSet(baseline);

  const prev = k === 0 ? inSet(baseline) : inSet(schedule[k - 1].lines);
  const cur = inSet(schedule[k].lines);
  const start = sec(schedule[k].atSec, fps);
  const blend = clampInterpolate(frame, [start, start + Math.max(1, sec(fadeSec, fps))], [0, 1], EASE.inOut);
  return lerp(prev, cur, blend);
};

/**
 * Bloque de código monoespaciado con numeración y resaltado progresivo:
 * líneas activas al 100%, inactivas al 35% de opacidad.
 */
export const CodeBlock: React.FC<CodeBlockProps> = ({
  lines,
  language = "plain",
  activeLines,
  highlightSchedule,
  highlightFadeSec = 0.35,
  path,
  title,
  headerRight,
  startLineNumber = 1,
  fontSize = fontSizes.code,
  delaySec = 0,
  revealStaggerSec = 0,
  revealStartSec = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gutterDigits = String(startLineNumber + lines.length - 1).length;
  const rowHeight = Math.round(fontSize * lineHeight.code);

  return (
    <PanelCard
      eyebrow={path}
      title={title}
      headerRight={headerRight}
      delaySec={delaySec}
      padding={20}
      style={style}
      bodyStyle={{ paddingLeft: 0 }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        {lines.map((line, i) => {
          const activeness = activenessFor(i, frame, fps, activeLines, highlightSchedule, highlightFadeSec);
          const revealFrame = sec(revealStartSec + i * revealStaggerSec, fps);
          const reveal =
            revealStaggerSec > 0 ? clampInterpolate(frame, [revealFrame, revealFrame + sec(0.25, fps)], [0, 1], EASE.out) : 1;
          const tokens = tokenizeLine(line, language);

          return (
            <div
              key={i}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                height: rowHeight,
                opacity: lerp(INACTIVE_CODE_LINE_OPACITY, 1, activeness) * reveal,
                translate: `${lerp(0, 6, activeness * (highlightSchedule || activeLines ? 1 : 0)) + lerp(-12, 0, reveal)}px 0px`,
                backgroundColor:
                  highlightSchedule || activeLines ? withAlpha(laser.main, 0.07 * activeness) : "transparent",
              }}
            >
              {/* Barra láser de línea activa */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 2,
                  bottom: 2,
                  width: 3,
                  backgroundColor: laser.main,
                  opacity: highlightSchedule || activeLines ? activeness : 0,
                }}
              />
              <span
                style={{
                  ...tabularNums,
                  width: `${gutterDigits + 2}ch`,
                  paddingRight: "1.2ch",
                  textAlign: "right",
                  fontSize: fontSize * 0.8,
                  color: withAlpha(cad.textSecondary, 0.7),
                  flexShrink: 0,
                  userSelect: "none",
                }}
              >
                {startLineNumber + i}
              </span>
              <span style={{ ...tabularNums, fontSize, whiteSpace: "pre" }}>
                {tokens.map((tk, j) => (
                  <span key={j} style={{ color: TOKEN_COLORS[tk.kind], fontWeight: tk.kind === "function" ? 600 : 400 }}>
                    {tk.text}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </PanelCard>
  );
};
