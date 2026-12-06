import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { fontSize, semantic, tabularNums, withAlpha } from "../../theme/tokens";
import { pointAtProgress, type Point } from "./geometry";
import { EASE, lifeOpacity, progressBetween } from "./motion";

export interface DataPacketProps {
  readonly from: Point;
  readonly to: Point;
  /** Vértices intermedios opcionales (para seguir el mismo trazo que un `LaserPath`). */
  readonly via?: readonly Point[];
  readonly startSec: number;
  readonly durationSec: number;
  /** Texto corto del paquete (ej. `tools/call`, `JSON-RPC`). */
  readonly label?: string;
  readonly color?: string;
  readonly variant?: "pill" | "dot";
  /** Número de "fantasmas" de estela detrás del paquete. */
  readonly trail?: number;
  readonly easing?: (t: number) => number;
  readonly style?: CSSProperties;
}

/**
 * Paquete JSON-RPC (o etiqueta corta) que viaja entre coordenadas con `Easing`.
 * Se posiciona en el mismo sistema de coordenadas en px que su contenedor.
 */
export const DataPacket: React.FC<DataPacketProps> = ({
  from,
  to,
  via = [],
  startSec,
  durationSec,
  label,
  color = semantic.mcp,
  variant = "pill",
  trail = 3,
  easing = EASE.inOut,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = lifeOpacity(frame, fps, startSec, startSec + durationSec, Math.min(0.18, durationSec / 4));
  if (opacity <= 0) return null;

  const route: Point[] = [from, ...via, to];
  const progress = progressBetween(frame, fps, startSec, durationSec, easing);
  const head = pointAtProgress(route, progress);

  const ghosts = Array.from({ length: trail }, (_, i) => {
    const lag = (i + 1) * 0.035;
    const p = pointAtProgress(route, Math.max(0, progress - lag));
    return { ...p, alpha: 0.35 * (1 - i / Math.max(1, trail)) };
  });

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity, ...style }}>
      {ghosts.map((g, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: g.x,
            top: g.y,
            width: 8,
            height: 8,
            borderRadius: 999,
            translate: "-50% -50%",
            backgroundColor: withAlpha(color, g.alpha),
          }}
        />
      ))}
      {variant === "pill" && label ? (
        <div
          style={{
            position: "absolute",
            left: head.x,
            top: head.y,
            translate: "-50% -50%",
            padding: "6px 14px",
            borderRadius: 999,
            border: `1.5px solid ${color}`,
            backgroundColor: withAlpha("#0B0E14", 0.88),
            color,
            fontSize: fontSize.micro,
            fontWeight: 600,
            whiteSpace: "nowrap",
            boxShadow: `0 0 18px ${withAlpha(color, 0.45)}`,
            ...tabularNums,
          }}
        >
          {label}
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            left: head.x,
            top: head.y,
            width: 14,
            height: 14,
            borderRadius: 999,
            translate: "-50% -50%",
            backgroundColor: color,
            boxShadow: `0 0 16px ${withAlpha(color, 0.8)}`,
          }}
        />
      )}
    </div>
  );
};
