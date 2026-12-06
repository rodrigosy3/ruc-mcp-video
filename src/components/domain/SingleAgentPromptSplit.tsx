import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import {
  SINGLE_AGENT_PROMPT_FOOTER,
  SINGLE_AGENT_PROMPT_INTRO,
  SINGLE_AGENT_PROMPT_STEPS,
} from "../../data/fixtures";
import {
  cad,
  fontWeight,
  fonts,
  laser,
  letterSpacing,
  radius,
  semantic,
  shadows,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { StatusBadge } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";

export interface SingleAgentPromptSplitProps {
  /** Segundo local (relativo al bloque 5.2) en que entra el componente. */
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

const STEP_DETAILS = [
  "Lee csproj / package.json / pyproject.toml y mapea controladores y servicios actuales.",
  "Agrega ModelContextProtocol.AspNetCore (o el paquete oficial de tu runtime) sin tocar tu dominio.",
  "Expone POST /mcp reutilizando tus servicios con OAuth 2.1, validación DTO, RBAC y audit_logs.",
] as const;

/**
 * Pantalla dividida de la Escena 5.2 (`9.0 – 20.0 s`):
 * Izquierda: prompt conciso y copiable para un único agente de IA.
 * Derecha: checklist reactiva que marca cada etapa conforme avanza el resaltado.
 */
export const SingleAgentPromptSplit: React.FC<SingleAgentPromptSplitProps> = ({
  delaySec = 0.2,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Tiempos internos dentro del bloque 5.2 (duración 11.0 s: 9.0 -> 20.0 s).
  const stepTimes = [0.6, 3.8, 7.2] as const;
  const leftIn = springIn({ frame, fps, delaySec, preset: "soft" });
  const rightIn = springIn({ frame, fps, delaySec: delaySec + 0.2, preset: "soft" });
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.2);

  let activeStepIndex = 0;
  for (let i = 0; i < stepTimes.length; i++) {
    if (frame >= sec(stepTimes[i], fps)) activeStepIndex = i;
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.08fr 0.92fr", gap: 30, width: "100%", height: "100%", fontFamily: fonts.sans, ...style }}>
      {/* Izquierda: Prompt directo para un único asistente de IA */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "26px 28px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${cad.border}`,
          boxShadow: shadows.elevation2,
          color: cad.textPrimary,
          opacity: leftIn,
          translate: `${lerp(-30, 0, leftIn)}px 0px`,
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

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div style={{ ...tabularNums, fontSize: 14, color: laser.main, fontWeight: fontWeight.bold, letterSpacing: letterSpacing.wide }}>
              ● FLUJO DIRECTO · UN SOLO ASISTENTE DE IA
            </div>
            <div style={{ fontSize: 27, fontWeight: fontWeight.bold, marginTop: 4 }}>
              Prompt práctico para copiar en tu proyecto
            </div>
          </div>
          <StatusBadge status="MCP" label="Sin multi-agente" size="sm" delaySec={0.4} />
        </div>

        {/* Intro del prompt */}
        <div
          style={{
            padding: "14px 18px",
            borderRadius: radius.sm,
            backgroundColor: withAlpha(cad.background, 0.78),
            border: `1px solid ${cad.border}`,
            fontSize: 19,
            color: cad.textSecondary,
            lineHeight: 1.38,
          }}
        >
          &ldquo;{SINGLE_AGENT_PROMPT_INTRO}&rdquo;
        </div>

        {/* 3 instrucciones con resaltado progresivo */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {SINGLE_AGENT_PROMPT_STEPS.map((item, idx) => {
            const reached = frame >= sec(stepTimes[idx], fps);
            const isCurrent = activeStepIndex === idx;
            const focusP = clampInterpolate(
              frame,
              [sec(stepTimes[idx], fps), sec(stepTimes[idx] + 0.4, fps)],
              [0, 1],
              EASE.out,
            );

            return (
              <div
                key={item.step}
                style={{
                  position: "relative",
                  padding: "16px 18px 16px 22px",
                  borderRadius: radius.md,
                  backgroundColor: isCurrent
                    ? withAlpha(laser.main, 0.12)
                    : reached
                      ? withAlpha(semantic.allowed, 0.06)
                      : withAlpha(cad.background, 0.55),
                  border: `1px solid ${
                    isCurrent ? laser.main : reached ? withAlpha(semantic.allowed, 0.5) : cad.border
                  }`,
                  opacity: reached ? 1 : 0.42,
                  translate: `${lerp(0, 6, isCurrent ? focusP : 0)}px 0px`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: 4,
                    backgroundColor: isCurrent ? laser.main : semantic.allowed,
                    opacity: reached ? 1 : 0,
                  }}
                />
                <div style={{ ...tabularNums, fontSize: 19, lineHeight: 1.38, color: cad.textPrimary }}>
                  {item.promptLine}
                </div>
              </div>
            );
          })}
        </div>

        {/* Guardarraíl final */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 16px",
            borderRadius: radius.sm,
            backgroundColor: withAlpha(semantic.denied, 0.1),
            border: `1px solid ${withAlpha(semantic.denied, 0.55)}`,
            ...tabularNums,
            fontSize: 16,
            fontWeight: fontWeight.bold,
            color: semantic.denied,
          }}
        >
          <span>⚠ Regla explícita: &ldquo;{SINGLE_AGENT_PROMPT_FOOTER}&rdquo;</span>
          <span>Zero Trust</span>
        </div>
      </div>

      {/* Derecha: Lista reactiva de ejecución paso a paso */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 18,
          opacity: rightIn,
          translate: `${lerp(30, 0, rightIn)}px 0px`,
        }}
      >
        {SINGLE_AGENT_PROMPT_STEPS.map((item, idx) => {
          const checkIn = springIn({ frame, fps, delaySec: stepTimes[idx] + 0.25, preset: "snappy" });
          const reached = frame >= sec(stepTimes[idx], fps);
          const isCurrent = activeStepIndex === idx;
          const color = isCurrent ? laser.main : reached ? semantic.allowed : cad.textSecondary;

          return (
            <div
              key={item.step}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "22px 24px",
                borderRadius: radius.lg,
                backgroundColor: cad.surface,
                border: `1.5px solid ${reached ? color : cad.border}`,
                boxShadow: isCurrent
                  ? `${shadows.elevation2}, 0 0 ${Math.round(18 + 10 * pulse)}px ${withAlpha(laser.main, 0.24)}`
                  : shadows.elevation1,
                opacity: reached ? 1 : 0.48,
                scale: lerp(0.98, isCurrent ? 1.012 : 1, checkIn || 1),
              }}
            >
              {/* Indicador circular de estado */}
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: radius.md,
                  border: `2px solid ${color}`,
                  backgroundColor: withAlpha(color, reached ? 0.16 : 0.05),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  ...tabularNums,
                  fontSize: 24,
                  fontWeight: fontWeight.heavy,
                  color,
                  flexShrink: 0,
                }}
              >
                {reached ? "✓" : `0${item.step}`}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ ...tabularNums, fontSize: 14, fontWeight: fontWeight.bold, color }}>
                    ETAPA 0{item.step}
                  </span>
                  <span style={{ fontSize: 24, fontWeight: fontWeight.bold, color: cad.textPrimary }}>
                    {item.title}
                  </span>
                </div>
                <div style={{ fontSize: 18, color: cad.textSecondary, lineHeight: 1.35 }}>
                  {STEP_DETAILS[idx]}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
