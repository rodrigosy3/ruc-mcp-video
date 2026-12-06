import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import {
  cad,
  fontWeight,
  fonts,
  laser,
  radius,
  semantic,
  shadows,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { lerp, springIn } from "../primitives/motion";

export interface SingleAgentPromptSplitProps {
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

const PROMPT_CLAUSES = [
  "Revisa las versiones y endpoints de mi proyecto.",
  "Instala el SDK oficial de MCP para mi lenguaje.",
  "Expón mis servicios en /mcp con OAuth 2.1, validación DTO y audit_logs.",
] as const;

const CHECKLIST_ITEMS = [
  "Auditar versiones y endpoints",
  "Instalar el SDK oficial",
  "Exponer servicios en /mcp",
  "Aplicar OAuth 2.1, DTOs y audit_logs",
] as const;

/**
 * Split limpio de la Escena 5.2 (`9.0 – 20.0 s`):
 * Izquierda: un único prompt conciso iluminado cláusula por cláusula con la voz.
 * Derecha: pasos claros del asistente sin texto redundante.
 */
export const SingleAgentPromptSplit: React.FC<SingleAgentPromptSplitProps> = ({
  delaySec = 0.2,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Locución 5.2 (local 0 = 157.0 s global):
  // 3.9s: "auditar tus endpoints..." | 5.9s: "instalar el SDK oficial..." | 7.8s: "y envolver tus servicios..."
  const clauseAt = [3.8, 5.85, 7.8] as const;
  const checkAt = [3.8, 5.85, 7.8, 8.9] as const;

  const leftIn = springIn({ frame, fps, delaySec, preset: "soft" });
  const rightIn = springIn({ frame, fps, delaySec: delaySec + 0.2, preset: "soft" });

  let activeClause = 0;
  for (let i = 0; i < clauseAt.length; i++) {
    if (frame >= sec(clauseAt[i], fps)) activeClause = i;
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1.12fr 0.88fr",
        gap: 32,
        width: "100%",
        height: "100%",
        fontFamily: fonts.sans,
        ...style,
      }}
    >
      {/* Izquierda: Tu solicitud */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
          padding: "36px 40px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${cad.border}`,
          boxShadow: shadows.elevation2,
          color: cad.textPrimary,
          opacity: leftIn,
          translate: `${lerp(-24, 0, leftIn)}px 0px`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 3,
            width: `${leftIn * 100}%`,
            backgroundColor: laser.main,
          }}
        />

        <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>Tu solicitud</span>

        <div style={{ fontSize: 33, lineHeight: 1.46, color: cad.textSecondary }}>
          {PROMPT_CLAUSES.map((clause, idx) => {
            const isCurrent = activeClause === idx;
            const reached = frame >= sec(clauseAt[idx], fps) || idx === 0;
            return (
              <span
                key={clause}
                style={{
                  color: isCurrent ? cad.textPrimary : reached ? withAlpha(cad.textPrimary, 0.85) : cad.textSecondary,
                  fontWeight: isCurrent ? fontWeight.bold : fontWeight.regular,
                  borderBottom: isCurrent ? `3px solid ${laser.main}` : "3px solid transparent",
                  paddingBottom: 2,
                  marginRight: 10,
                }}
              >
                {clause}
              </span>
            );
          })}
        </div>
      </div>

      {/* Derecha: Pasos del agente */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
          padding: "36px 40px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${cad.border}`,
          boxShadow: shadows.elevation1,
          color: cad.textPrimary,
          opacity: rightIn,
          translate: `${lerp(24, 0, rightIn)}px 0px`,
        }}
      >
        <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>Pasos del agente</span>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {CHECKLIST_ITEMS.map((label, idx) => {
            const reached = idx === 0 || frame >= sec(checkAt[idx], fps);
            return (
              <div
                key={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  opacity: reached ? 1 : 0.42,
                }}
              >
                <span
                  style={{
                    ...tabularNums,
                    fontSize: 22,
                    fontWeight: fontWeight.bold,
                    color: reached ? semantic.allowed : cad.textSecondary,
                  }}
                >
                  {reached ? "→" : "·"}
                </span>
                <span
                  style={{
                    fontSize: 26,
                    fontWeight: reached ? fontWeight.semibold : fontWeight.regular,
                    color: reached ? cad.textPrimary : cad.textSecondary,
                  }}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
