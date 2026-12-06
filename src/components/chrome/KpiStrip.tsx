import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { AuditDecision, AuditKpis } from "../../data/fixtures";
import { cad, fontSize, fontWeight, fonts, radius, semantic, tabularNums, withAlpha } from "../../theme/tokens";
import { clampInterpolate, EASE, lerp } from "../primitives/motion";

const KPI_ORDER: readonly AuditDecision[] = ["ALLOWED", "DENIED", "ERROR"];

const KPI_COLORS: Record<AuditDecision, string> = {
  ALLOWED: semantic.allowed,
  DENIED: semantic.denied,
  ERROR: semantic.warning,
};

/** Ventana (s) del pulso/rodillo cuando cambia un contador. */
const CHANGE_WINDOW_SEC = 0.8;

export interface KpiStripProps {
  /** Función pura que devuelve los KPIs vigentes en un segundo local (p. ej. `getAuditKpisAt`). */
  readonly valuesAt: (localSec: number) => AuditKpis;
  /** Desfase (s) entre el frame local del componente y el reloj de `valuesAt`. */
  readonly timeOffsetSec?: number;
  readonly compact?: boolean;
  readonly style?: CSSProperties;
}

/**
 * Contadores animados (`tabular-nums`) para `ALLOWED`, `DENIED` y `ERROR`.
 * Cuando un valor cambia, el dígito rueda verticalmente y el borde pulsa en su color.
 */
export const KpiStrip: React.FC<KpiStripProps> = ({ valuesAt, timeOffsetSec = 0, compact = false, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (f: number): AuditKpis => valuesAt(f / fps + timeOffsetSec);
  const windowFrames = Math.max(1, Math.round(CHANGE_WINDOW_SEC * fps));
  const current = at(frame);

  return (
    <div style={{ display: "flex", gap: 16, fontFamily: fonts.sans, ...style }}>
      {KPI_ORDER.map((key) => {
        // Último frame de cambio dentro de la ventana (búsqueda determinística hacia atrás).
        let changeFrame = -1;
        for (let k = 0; k < windowFrames; k++) {
          const f = frame - k;
          if (f <= 0) break;
          if (at(f)[key] !== at(f - 1)[key]) {
            changeFrame = f;
            break;
          }
        }
        const changing = changeFrame >= 0;
        const t = changing ? clampInterpolate(frame - changeFrame, [0, windowFrames], [0, 1]) : 1;
        const roll = changing ? EASE.out(clampInterpolate(frame - changeFrame, [0, Math.round(windowFrames * 0.5)], [0, 1])) : 1;
        const previous = changing ? at(changeFrame - 1)[key] : current[key];
        const color = KPI_COLORS[key];
        const pulse = changing ? 1 - t : 0;
        const numberSize = compact ? 34 : 44;

        return (
          <div
            key={key}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              padding: compact ? "10px 16px" : "14px 20px",
              borderRadius: radius.md,
              backgroundColor: withAlpha(color, 0.06 + 0.1 * pulse),
              border: `1.5px solid ${withAlpha(color, lerp(0.35, 1, pulse))}`,
              boxShadow: pulse > 0 ? `0 0 ${Math.round(26 * pulse)}px ${withAlpha(color, 0.45 * pulse)}` : "none",
            }}
          >
            <span
              style={{
                ...tabularNums,
                fontSize: fontSize.micro,
                fontWeight: fontWeight.bold,
                letterSpacing: "0.08em",
                color,
              }}
            >
              {key}
            </span>
            <span
              style={{
                position: "relative",
                display: "inline-block",
                height: numberSize * 1.1,
                minWidth: "2ch",
                overflow: "hidden",
                ...tabularNums,
                fontSize: numberSize,
                fontWeight: fontWeight.bold,
                color: cad.textPrimary,
                textAlign: "right",
                lineHeight: 1.1,
              }}
            >
              {changing && roll < 1 ? (
                <span style={{ position: "absolute", right: 0, top: 0, translate: `0px ${lerp(0, -numberSize * 1.1, roll)}px`, opacity: 1 - roll }}>
                  {previous}
                </span>
              ) : null}
              <span
                style={{
                  position: "absolute",
                  right: 0,
                  top: 0,
                  translate: `0px ${lerp(numberSize * 1.1, 0, roll)}px`,
                  opacity: roll,
                }}
              >
                {current[key]}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
};
