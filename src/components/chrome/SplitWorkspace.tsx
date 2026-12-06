import type { CSSProperties, ReactNode } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { cad, laser, layout, withAlpha } from "../../theme/tokens";
import { oscillate, springIn } from "../primitives/motion";

export interface SplitWorkspaceProps {
  /** Columna izquierda (por defecto 42%: `MinimalChatFrame`). */
  readonly left: ReactNode;
  /** Columna derecha (por defecto 58%: `DashboardFrame`). */
  readonly right: ReactNode;
  /** Proporción de la columna izquierda (0..1). Por defecto `0.42`. */
  readonly leftRatio?: number;
  /** Separación horizontal entre columnas (px). */
  readonly gap?: number;
  /** Muestra un riel divisor técnico con pulso láser sutil entre ambas columnas. */
  readonly showDividerRail?: boolean;
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

/**
 * Contenedor de pantalla dividida (`42% / 58%` por defecto) anclado estrictamente
 * dentro de `layout.safeArea` (`x: 50, y: 84, 1820×870`), garantizando cero solape
 * con `SectionHud` (`54px` superiores) ni con `SubtitleOverlay` (`96px` inferiores).
 */
export const SplitWorkspace: React.FC<SplitWorkspaceProps> = ({
  left,
  right,
  leftRatio = layout.splitWorkspace.left,
  gap = 28,
  showDividerRail = true,
  delaySec = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const safe = layout.safeArea;
  const clampedRatio = Math.min(Math.max(leftRatio, 0.2), 0.8);
  const usableWidth = safe.width - gap;
  const leftWidth = Math.round(usableWidth * clampedRatio);
  const rightWidth = usableWidth - leftWidth;

  const railIn = springIn({ frame, fps, delaySec: delaySec + 0.15, preset: "soft" });
  const nodeY = 0.5 + 0.34 * oscillate(frame, fps, 5.5);

  return (
    <div
      style={{
        position: "absolute",
        left: safe.x,
        top: safe.y,
        width: safe.width,
        height: safe.height,
        display: "flex",
        alignItems: "stretch",
        gap,
        boxSizing: "border-box",
        ...style,
      }}
    >
      <div style={{ width: leftWidth, height: "100%", minWidth: 0, display: "flex", flexDirection: "column" }}>
        {left}
      </div>

      {showDividerRail ? (
        <div
          style={{
            position: "absolute",
            left: leftWidth + Math.floor(gap / 2),
            top: 24,
            bottom: 24,
            width: 1,
            backgroundColor: withAlpha(cad.border, 0.85),
            opacity: railIn,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: -3,
              top: `${nodeY * 100}%`,
              width: 7,
              height: 7,
              borderRadius: 999,
              backgroundColor: laser.main,
              boxShadow: `0 0 12px ${withAlpha(laser.main, 0.8)}`,
            }}
          />
        </div>
      ) : null}

      <div style={{ width: rightWidth, height: "100%", minWidth: 0, display: "flex", flexDirection: "column" }}>
        {right}
      </div>
    </div>
  );
};
