import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { SINGLE_AGENT_PROMPT_FOOTER } from "../../data/fixtures";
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
import { StatusBadge } from "../primitives/StatusBadge";
import { lerp, springIn } from "../primitives/motion";

export interface SingleAgentPromptSplitProps {
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

const PROMPT_CONTEXT_LINE =
  "Actúa como ingeniero backend senior en mi repositorio. Trabaja por pasos sin duplicar lógica:";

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
 * Split híbrido de la Escena 5.2 (`9.0 – 19.1 s`, T-11):
 * Izquierda: `Prompt para tu agente` con contexto senior y guardarraíl Zero Trust en tono
 * secundario, iluminando/subrayando exclusivamente las 3 cláusulas pronunciadas en la locución.
 * Derecha: `Pasos del agente` compacto y reactivo.
 */
export const SingleAgentPromptSplit: React.FC<SingleAgentPromptSplitProps> = ({
  delaySec = 0.2,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Locución 5.2 (local 0 = 157.0 s global):
  // 3.8s: "auditar tus endpoints..." | 5.85s: "instalar el SDK oficial..." | 7.8s: "y envolver tus servicios..."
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
        gridTemplateColumns: "1.14fr 0.86fr",
        gap: 32,
        width: "100%",
        height: "100%",
        fontFamily: fonts.sans,
        ...style,
      }}
    >
      {/* Izquierda: Prompt para tu agente */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 18,
          padding: "30px 36px",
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

        {/* Encabezado con peso real de prompt */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 19, fontWeight: fontWeight.bold, color: cad.textPrimary }}>
              Prompt para tu agente
            </span>
          </div>
          <StatusBadge status="MCP" label="Sin multi-agente" size="sm" delaySec={0.35} />
        </div>

        {/* Apertura de rol senior en tono secundario (contexto del prompt) */}
        <div
          style={{
            padding: "12px 16px",
            borderRadius: radius.sm,
            backgroundColor: withAlpha(cad.background, 0.72),
            borderLeft: `3px solid ${withAlpha(semantic.mcp, 0.7)}`,
            fontSize: 18,
            color: cad.textSecondary,
            lineHeight: 1.35,
          }}
        >
          &ldquo;{PROMPT_CONTEXT_LINE}&rdquo;
        </div>

        {/* Cuerpo principal del prompt sincronizado con la locución */}
        <div style={{ fontSize: 30, lineHeight: 1.48, color: cad.textSecondary }}>
          {PROMPT_CLAUSES.map((clause, idx) => {
            const isCurrent = activeClause === idx;
            const reached = frame >= sec(clauseAt[idx], fps) || idx === 0;
            return (
              <span
                key={clause}
                style={{
                  color: isCurrent ? cad.textPrimary : reached ? withAlpha(cad.textPrimary, 0.86) : cad.textSecondary,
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

        {/* Guardarraíl inferior Zero Trust */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 14px",
            borderRadius: radius.sm,
            backgroundColor: withAlpha(semantic.denied, 0.08),
            border: `1px dashed ${withAlpha(semantic.denied, 0.55)}`,
            ...tabularNums,
            fontSize: 15,
          }}
        >
          <span style={{ color: withAlpha(cad.textPrimary, 0.88) }}>
            <span style={{ color: semantic.denied, fontWeight: fontWeight.bold }}>Regla: </span>
            &ldquo;{SINGLE_AGENT_PROMPT_FOOTER}&rdquo;
          </span>
          <span style={{ color: cad.textSecondary, fontSize: 13 }}>Zero Trust</span>
        </div>
      </div>

      {/* Derecha: Pasos del agente (compactación y animación aprobadas de 432121d) */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
          padding: "34px 38px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${cad.border}`,
          boxShadow: shadows.elevation1,
          color: cad.textPrimary,
          opacity: rightIn,
          translate: `${lerp(24, 0, rightIn)}px 0px`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 3,
            width: `${rightIn * 100}%`,
            backgroundColor: semantic.allowed,
          }}
        />

        <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>Pasos del agente</span>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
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
