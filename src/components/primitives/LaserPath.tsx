import { useId, type CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { layout, laser, withAlpha } from "../../theme/tokens";
import { pointAtProgress, pointsToPath, polylineLength, type Point } from "./geometry";
import { clampInterpolate, EASE, oscillate, progressBetween } from "./motion";

export interface LaserPathProps {
  /** Vértices de la polilínea en el sistema de coordenadas del `viewBox`. */
  readonly points: readonly Point[];
  /** Segundo local en que empieza a trazarse. */
  readonly startSec?: number;
  /** Duración del trazado (s). */
  readonly drawSec?: number;
  readonly color?: string;
  readonly strokeWidth?: number;
  /** Intensidad del resplandor (0..1). */
  readonly glow?: number;
  /** Nodo de pulso en la punta mientras se traza (y en el destino al terminar). */
  readonly showHead?: boolean;
  readonly arrow?: boolean;
  /** Tras completarse, superpone guiones que fluyen sobre el trazo (movimiento continuo). */
  readonly flowAfterDraw?: boolean;
  /** Dibuja un trazo base tenue con la ruta completa antes de trazarse. */
  readonly showGuide?: boolean;
  readonly viewBoxWidth?: number;
  readonly viewBoxHeight?: number;
  readonly style?: CSSProperties;
}

/**
 * Conector SVG láser animado con `strokeDashoffset`, nodo de pulso en la punta,
 * flecha opcional y flujo continuo posterior.
 */
export const LaserPath: React.FC<LaserPathProps> = ({
  points,
  startSec = 0,
  drawSec = 1.2,
  color = laser.main,
  strokeWidth = 3,
  glow = 0.8,
  showHead = true,
  arrow = false,
  flowAfterDraw = true,
  showGuide = true,
  viewBoxWidth = layout.width,
  viewBoxHeight = layout.height,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const filterId = `laser-glow-${useId().replace(/:/g, "")}`;

  const d = pointsToPath(points);
  const length = Math.max(1, polylineLength(points));
  const progress = progressBetween(frame, fps, startSec, drawSec, EASE.inOut);
  const head = pointAtProgress(points, progress);
  const done = progress >= 1;
  const started = progress > 0;

  const pulse = 1 + 0.35 * (0.5 + 0.5 * oscillate(frame, fps, 1.1));
  const arrowScale = clampInterpolate(progress, [0.92, 1], [0, 1], EASE.out);
  const flowOffset = -((frame / fps) * 90) % 36;

  return (
    <svg
      viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none", ...style }}
    >
      <defs>
        <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={4 * glow} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {showGuide ? (
        <path d={d} fill="none" stroke={withAlpha(color, 0.14)} strokeWidth={strokeWidth * 0.6} strokeDasharray="4 8" />
      ) : null}

      {started ? (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - progress)}
          filter={glow > 0 ? `url(#${filterId})` : undefined}
        />
      ) : null}

      {done && flowAfterDraw ? (
        <path
          d={d}
          fill="none"
          stroke={withAlpha("#FFFFFF", 0.55)}
          strokeWidth={Math.max(1, strokeWidth * 0.45)}
          strokeLinecap="round"
          strokeDasharray="6 30"
          strokeDashoffset={flowOffset}
        />
      ) : null}

      {arrow && arrowScale > 0 ? (
        <g transform={`translate(${head.x} ${head.y}) rotate(${head.angle}) scale(${arrowScale})`}>
          <path d="M 2 0 L -14 -8 L -10 0 L -14 8 Z" fill={color} filter={glow > 0 ? `url(#${filterId})` : undefined} />
        </g>
      ) : null}

      {showHead && started ? (
        <g>
          <circle cx={head.x} cy={head.y} r={strokeWidth * 3.2 * pulse} fill={withAlpha(color, 0.18)} />
          <circle cx={head.x} cy={head.y} r={strokeWidth * 1.5} fill={color} filter={glow > 0 ? `url(#${filterId})` : undefined} />
        </g>
      ) : null}
    </svg>
  );
};
