import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { AgnosticFolderTree } from "../components/domain/AgnosticFolderTree";
import { SingleAgentPromptSplit } from "../components/domain/SingleAgentPromptSplit";
import {
  CadGridBackground,
  EASE,
  FormCutLayout,
  SafeArea,
  clampInterpolate,
  lerp,
  oscillate,
  springIn,
} from "../components/primitives";
import { sec } from "../config/timeline";
import { OFFICIAL_SDKS, PROJECT_FOOTER, ZERO_TRUST_PILLARS } from "../data/fixtures";
import {
  cad,
  fontWeight,
  fonts,
  form,
  laser,
  letterSpacing,
  radius,
  semantic,
  shadows,
  tabularNums,
  withAlpha,
} from "../theme/tokens";

// ── Bloque 5.1 (0.0 – 9.0 s): Corte Claro FORM 02 (2x2 + comandos + cierre v1) ─
const Form02LanguageAgnosticBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const noteIn = springIn({ frame, fps, delaySec: 3.1, preset: "gentle" });

  return (
    <FormCutLayout
      formLabel="FORM 02"
      kicker="ESTÁNDAR ABIERTO · ADOPCIÓN AGNÓSTICA AL LENGUAJE"
      title="Tu backend conserva su lenguaje"
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 18, height: "100%" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: "1fr 1fr",
            gap: 18,
            flex: 1,
            minHeight: 0,
          }}
        >
          {OFFICIAL_SDKS.map((sdk, idx) => {
            const cardIn = springIn({ frame, fps, delaySec: 0.4 + idx * 0.16, preset: "gentle" });
            const isPrimary = sdk.highlighted;
            const cmdPrefix = sdk.id === "java" ? "" : "$ ";

            return (
              <div
                key={sdk.id}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "22px 28px",
                  backgroundColor: isPrimary ? withAlpha("#FFFFFF", 0.78) : withAlpha(form.background, 0.56),
                  border: `${isPrimary ? 2.5 : form.borderWidth}px solid ${isPrimary ? laser.main : form.border}`,
                  opacity: cardIn,
                  translate: `0px ${lerp(16, 0, cardIn)}px`,
                  fontFamily: fonts.sans,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: isPrimary ? 5 : 2.5,
                    backgroundColor: isPrimary ? laser.main : form.border,
                  }}
                />

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div
                    style={{
                      fontSize: 38,
                      fontWeight: fontWeight.heavy,
                      color: form.text,
                      letterSpacing: letterSpacing.tight,
                      lineHeight: 1.05,
                    }}
                  >
                    {sdk.label}
                  </div>
                  {isPrimary ? (
                    <span
                      style={{
                        ...tabularNums,
                        padding: "4px 11px",
                        backgroundColor: laser.main,
                        color: "#FFFFFF",
                        fontSize: 13,
                        fontWeight: fontWeight.bold,
                        letterSpacing: letterSpacing.wide,
                      }}
                    >
                      DESTACADO
                    </span>
                  ) : (
                    <span
                      style={{
                        ...tabularNums,
                        padding: "3px 9px",
                        border: `1px solid ${withAlpha(form.border, 0.45)}`,
                        color: withAlpha(form.text, 0.65),
                        fontSize: 12,
                        fontWeight: fontWeight.semibold,
                      }}
                    >
                      SDK OFICIAL
                    </span>
                  )}
                </div>

                <div
                  style={{
                    ...tabularNums,
                    fontSize: 18,
                    color: isPrimary ? laser.main : withAlpha(form.text, 0.72),
                    fontWeight: fontWeight.semibold,
                  }}
                >
                  {sdk.packageName}
                </div>

                {/* Caja monoespaciada con el comando de instalación */}
                <div
                  style={{
                    ...tabularNums,
                    padding: "9px 14px",
                    backgroundColor: isPrimary ? "#111418" : withAlpha(form.muted, 0.36),
                    border: `1px solid ${form.border}`,
                    color: isPrimary ? "#F4F3EE" : form.text,
                    fontSize: 15,
                    fontWeight: fontWeight.medium,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <span style={{ color: isPrimary ? laser.main : withAlpha(form.text, 0.55), fontWeight: fontWeight.bold }}>
                    {cmdPrefix}
                  </span>
                  {sdk.installCommand}
                </div>
              </div>
            );
          })}
        </div>

        {/* Franja inferior verde rescatada de v1 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "13px 22px",
            border: `1.5px solid ${form.border}`,
            backgroundColor: withAlpha(semantic.allowed, 0.18),
            opacity: noteIn,
            translate: `0px ${lerp(12, 0, noteIn)}px`,
            fontFamily: fonts.sans,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                ...tabularNums,
                padding: "4px 10px",
                backgroundColor: semantic.allowed,
                border: `1.5px solid ${form.border}`,
                color: form.text,
                fontSize: 13,
                fontWeight: fontWeight.heavy,
              }}
            >
              ✓ SIN MIGRACIÓN
            </span>
            <span style={{ fontSize: 21, fontWeight: fontWeight.bold, color: form.text }}>
              No necesitas migrar tu backend: MCP envuelve tus endpoints y servicios actuales.
            </span>
          </div>
          <span style={{ ...tabularNums, fontSize: 14, color: withAlpha(form.text, 0.65) }}>
            Streamable HTTP · JSON-RPC
          </span>
        </div>
      </div>
    </FormCutLayout>
  );
};

// ── Bloque 5.2 (9.0 – 20.0 s): Flujo con un Único Agente de IA ─────────────
const SingleAgentWorkflowBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = springIn({ frame, fps, delaySec: 0.15, preset: "soft" });

  return (
    <CadGridBackground focal={{ x: 45, y: 50 }} haloIntensity={0.55}>
      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ fontFamily: fonts.sans, opacity: headIn, translate: `0px ${lerp(12, 0, headIn)}px` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>Integración en tu proyecto</span>
          </div>
          <div style={{ fontSize: 52, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 6 }}>
            Un encargo para tu asistente
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0 }}>
          <SingleAgentPromptSplit delaySec={0.2} />
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloque 5.3 (20.0 – 27.0 s): Qué Crea el Agente en tu Proyecto ──────────
const GeneratedMcpFolderBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = springIn({ frame, fps, delaySec: 0.15, preset: "soft" });

  return (
    <CadGridBackground focal={{ x: 55, y: 52 }} haloColor={semantic.mcp} haloIntensity={0.5}>
      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ fontFamily: fonts.sans, opacity: headIn, translate: `0px ${lerp(12, 0, headIn)}px` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>Estructura del adaptador</span>
          </div>
          <div style={{ fontSize: 52, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 6 }}>
            Cuatro piezas en tu proyecto
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0 }}>
          <AgnosticFolderTree delaySec={0.15} />
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloques 5.4 y 5.5 (26.8 – 32.0 s): 3 Pilares Zero Trust + Fade Out (T-13) ─
const PILLAR_COLORS = [semantic.mcp, semantic.allowed, laser.main] as const;
const PILLAR_TAKEAWAYS = [
  "Login humano con PKCE y rol en JWT.",
  "Esquemas y reglas antes de tocar tu base.",
  "Doble filtro por rol y evidencia en audit_logs.",
] as const;

const ZeroTrustClosureBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = springIn({ frame, fps, delaySec: 0.1, preset: "soft" });
  const footerIn = springIn({ frame, fps, delaySec: 1.6, preset: "soft" });
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.2);

  // Aparición exacta con "Identidad, integridad y trazabilidad"
  const pillarDelays = [0.15, 0.72, 1.32] as const;

  const fadeOutOverlay = clampInterpolate(
    frame,
    [sec(4.2, fps), sec(5.2, fps) - 1],
    [0, 1],
    EASE.inOut,
  );

  return (
    <CadGridBackground perspective focal={{ x: 50, y: 48 }} haloIntensity={0.62}>
      <SafeArea style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 26 }}>
        <div style={{ fontFamily: fonts.sans, opacity: headIn, translate: `0px ${lerp(14, 0, headIn)}px`, marginTop: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: laser.main, fontWeight: fontWeight.bold, letterSpacing: letterSpacing.wide }}>
              SÍNTESIS DE ARQUITECTURA · PRODUCCIÓN SEGURA
            </span>
          </div>
          <div style={{ fontSize: 52, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 8 }}>
            Tres pilares Zero Trust para abrir tu servidor a la IA
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 28, flex: 1, maxHeight: 365 }}>
          {ZERO_TRUST_PILLARS.map((pillar, idx) => {
            const pIn = springIn({ frame, fps, delaySec: pillarDelays[idx], preset: "gentle" });
            const color = PILLAR_COLORS[idx];
            return (
              <div
                key={pillar.id}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: "30px 32px",
                  borderRadius: radius.lg,
                  backgroundColor: cad.surface,
                  border: `1.5px solid ${color}`,
                  boxShadow: `${shadows.elevation2}, 0 0 ${Math.round(16 + 8 * pulse)}px ${withAlpha(color, 0.22)}`,
                  fontFamily: fonts.sans,
                  color: cad.textPrimary,
                  opacity: pIn,
                  translate: `0px ${lerp(22, 0, pIn)}px`,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    height: 4,
                    width: `${pIn * 100}%`,
                    backgroundColor: color,
                  }}
                />
                <div>
                  <div style={{ ...tabularNums, fontSize: 15, fontWeight: fontWeight.bold, color }}>
                    PILAR 0{idx + 1}
                  </div>
                  <div style={{ fontSize: 42, fontWeight: fontWeight.heavy, marginTop: 6 }}>{pillar.title}</div>
                  <div
                    style={{
                      ...tabularNums,
                      display: "inline-block",
                      marginTop: 12,
                      padding: "6px 14px",
                      borderRadius: radius.sm,
                      backgroundColor: withAlpha(color, 0.14),
                      border: `1px solid ${withAlpha(color, 0.6)}`,
                      color,
                      fontSize: 18,
                      fontWeight: fontWeight.bold,
                    }}
                  >
                    {pillar.detail}
                  </div>
                </div>

                <div style={{ fontSize: 20, color: cad.textSecondary, lineHeight: 1.35, fontWeight: fontWeight.medium }}>
                  {PILLAR_TAKEAWAYS[idx]}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            opacity: footerIn,
            ...tabularNums,
            fontSize: 19,
            color: cad.textSecondary,
            paddingBottom: 14,
          }}
        >
          <span style={{ color: laser.main, fontWeight: fontWeight.bold }}>● {PROJECT_FOOTER}</span>
          <span>·</span>
          <span>Model Context Protocol sobre endpoints existentes</span>
        </div>
      </SafeArea>

      {fadeOutOverlay > 0 ? (
        <AbsoluteFill style={{ backgroundColor: cad.background, opacity: fadeOutOverlay, zIndex: 30 }} />
      ) : null}
    </CadGridBackground>
  );
};

export const Scene05AdoptInYourServer: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Sequence name="5.1 FORM 02 SDKs Oficiales" from={0} durationInFrames={sec(9.0, fps)}>
        <Form02LanguageAgnosticBlock />
      </Sequence>
      <Sequence name="5.2 Prompt Agente Unico" from={sec(9.0, fps)} durationInFrames={sec(10.1, fps)}>
        <SingleAgentWorkflowBlock />
      </Sequence>
      <Sequence name="5.3 Carpeta Agnostica mcp" from={sec(19.1, fps)} durationInFrames={sec(7.7, fps)}>
        <GeneratedMcpFolderBlock />
      </Sequence>
      <Sequence name="5.4-5.5 Cierre Zero Trust y Fade Out" from={sec(26.8, fps)} durationInFrames={sec(5.2, fps)}>
        <ZeroTrustClosureBlock />
      </Sequence>
    </AbsoluteFill>
  );
};
