import type { CSSProperties, ReactNode } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { cad, laser, lineHeight, tabularNums, withAlpha } from "../../theme/tokens";
import { clampInterpolate, EASE, lerp, oscillate } from "./motion";
import { PanelCard } from "./PanelCard";
import { TOKEN_COLORS, tokenizeLine } from "./syntax";

export interface JsonPayloadCardProps {
  /** Valor JSON a mostrar (se serializa con indentación de 2 espacios). */
  readonly data: unknown;
  /** Clave(s) a resaltar, ej. `"role"`, `"existing_record"`, `"extra_data"`. */
  readonly highlightKeys?: readonly string[];
  /** Segundo local en que se activa el resaltado de la(s) clave(s). */
  readonly highlightFromSec?: number;
  readonly title?: string;
  readonly eyebrow?: string;
  readonly headerRight?: ReactNode;
  readonly accentColor?: string;
  readonly fontSize?: number;
  readonly delaySec?: number;
  /** Revelado línea por línea (s entre líneas; 0 = sin revelado). */
  readonly revealStaggerSec?: number;
  readonly revealStartSec?: number;
  /** Renderiza sin `PanelCard` (para incrustar en otros marcos). */
  readonly bare?: boolean;
  readonly style?: CSSProperties;
}

/** Devuelve los índices de línea que pertenecen a cada clave resaltada (incluido su bloque). */
export const findKeyLineIndices = (lines: readonly string[], keys: readonly string[]): Set<number> => {
  const result = new Set<number>();
  keys.forEach((key) => {
    const needle = `"${key}":`;
    lines.forEach((line, i) => {
      const trimmed = line.trimStart();
      if (!trimmed.startsWith(needle)) return;
      result.add(i);
      const opensBlock = /[{[]$/.test(trimmed);
      if (!opensBlock) return;
      const indent = line.length - trimmed.length;
      for (let j = i + 1; j < lines.length; j++) {
        result.add(j);
        const t = lines[j].trimStart();
        const ind = lines[j].length - t.length;
        if (ind === indent && /^[}\]]/.test(t)) break;
      }
    });
  });
  return result;
};

/** Visor JSON compacto con resaltado sintáctico determinístico y foco en claves. */
export const JsonPayloadCard: React.FC<JsonPayloadCardProps> = ({
  data,
  highlightKeys = [],
  highlightFromSec = 0,
  title,
  eyebrow,
  headerRight,
  accentColor = laser.main,
  fontSize = 22,
  delaySec = 0,
  revealStaggerSec = 0,
  revealStartSec = 0,
  bare = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = JSON.stringify(data, null, 2).split("\n");
  const highlighted = findKeyLineIndices(lines, highlightKeys);
  const hasHighlight = highlighted.size > 0;
  const hlStart = sec(highlightFromSec, fps);
  const emphasis = hasHighlight ? clampInterpolate(frame, [hlStart, hlStart + sec(0.4, fps)], [0, 1], EASE.out) : 0;
  const breathe = 0.5 + 0.5 * oscillate(frame, fps, 1.8);
  const rowHeight = Math.round(fontSize * lineHeight.code);

  const body = (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {lines.map((line, i) => {
        const isHl = highlighted.has(i);
        const revealFrame = sec(revealStartSec + i * revealStaggerSec, fps);
        const reveal =
          revealStaggerSec > 0 ? clampInterpolate(frame, [revealFrame, revealFrame + sec(0.2, fps)], [0, 1], EASE.out) : 1;
        const dim = hasHighlight && !isHl ? lerp(1, 0.5, emphasis) : 1;
        const tokens = tokenizeLine(line, "json");
        const keyHit = isHl && highlightKeys.some((k) => line.trimStart().startsWith(`"${k}":`));

        return (
          <div
            key={i}
            style={{
              position: "relative",
              minHeight: rowHeight,
              display: "flex",
              alignItems: "flex-start",
              paddingTop: 2,
              paddingBottom: 2,
              paddingLeft: 14,
              paddingRight: 10,
              opacity: dim * reveal,
              backgroundColor: isHl ? withAlpha(accentColor, (0.08 + 0.05 * breathe) * emphasis) : "transparent",
            }}
          >
            {isHl ? (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 3,
                  backgroundColor: accentColor,
                  opacity: emphasis,
                }}
              />
            ) : null}
            <span style={{ ...tabularNums, fontSize, lineHeight: lineHeight.code, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {tokens.map((tk, j) => {
                const isKeyToken = keyHit && tk.kind === "key" && j <= 2;
                return (
                  <span
                    key={j}
                    style={{
                      color: isKeyToken && emphasis > 0.5 ? accentColor : TOKEN_COLORS[tk.kind],
                      fontWeight: isKeyToken ? 700 : 400,
                      textShadow: isKeyToken ? `0 0 ${12 * emphasis}px ${withAlpha(accentColor, 0.6)}` : "none",
                    }}
                  >
                    {tk.text}
                  </span>
                );
              })}
            </span>
          </div>
        );
      })}
    </div>
  );

  if (bare) {
    return <div style={{ color: cad.textPrimary, ...style }}>{body}</div>;
  }

  return (
    <PanelCard
      title={title}
      eyebrow={eyebrow}
      headerRight={headerRight}
      accentColor={accentColor}
      delaySec={delaySec}
      padding={16}
      style={style}
      bodyStyle={{ paddingLeft: 0 }}
    >
      {body}
    </PanelCard>
  );
};
