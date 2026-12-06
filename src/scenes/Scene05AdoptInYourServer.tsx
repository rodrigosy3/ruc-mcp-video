import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { AgnosticFolderTree } from "../components/domain/AgnosticFolderTree";
import { SingleAgentPromptSplit } from "../components/domain/SingleAgentPromptSplit";
import {
  CadGridBackground,
  EASE,
  FormCutLayout,
  SafeArea,
  StatusBadge,
  clampInterpolate,
  lerp,
  oscillate,
  springIn,
} from "../components/primitives";
import { sec } from "../config/timeline";
import { OFFICIAL_SDKS, PROJECT_FOOTER, ZERO_TRUST_PILLARS } from "../data/fixtures";
import {
  cad,
  fontSize,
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

// ── Bloque 5.1 (0.0 – 9.0 s): Corte Claro FORM 02 (SDKs Agnósticos) ────────
const Form02LanguageAgnosticBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Respeta margen seguro inicial de 0.5 s tras la transición fade desde Escena 4.
  const bannerIn = springIn({ frame, fps, delaySec: 0.55, preset: "soft" });

  return (
    <FormCutLayout
      formLabel="FORM 02"
      kicker="ESTÁNDAR ABIERTO · ADOPCIÓN EN TU PROPIO BACKEND"
      title="Conecta MCP sin migrar tu servidor"
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 22, height: "100%" }}>
        {/* Matriz de 4 SDKs oficiales (.NET / C# destacado con borde #FF4D2D) */}
        <div style={{ display: "grid", gridTemplateColumns: "1.28fr 1fr 1fr 1fr", gap: 22, flex: 1, minHeight: 0 }}>
          {OFFICIAL_SDKS.map((sdk, idx) => {
            const cardIn = springIn({ frame, fps, delaySec: 0.5 + idx * 0.18, preset: "gentle" });
            const isPrimary = sdk.highlighted;

            return (
              <div
                key={sdk.id}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: isPrimary ? "26px 26px" : "24px 22px",
                  backgroundColor: isPrimary ? "#FFFFFF" : withAlpha(form.muted, 0.24),
                  border: `${isPrimary ? 2.5 : form.borderWidth}px solid ${isPrimary ? laser.main : form.border}`,
                  opacity: cardIn,
                  translate: `0px ${lerp(22, 0, cardIn)}px`,
                  fontFamily: fonts.sans,
                }}
              >
                {/* Franja superior destacada */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: isPrimary ? 6 : 3,
                    backgroundColor: isPrimary ? laser.main : form.border,
                  }}
                />

                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <span
                      style={{
                        ...tabularNums,
                        fontSize: 13,
                        fontWeight: fontWeight.bold,
                        letterSpacing: letterSpacing.wide,
                        color: isPrimary ? laser.main : withAlpha(form.text, 0.65),
                      }}
                    >
                      {isPrimary ? "SDK PRINCIPAL RECOMENDADO" : "SDK OFICIAL MCP"}
                    </span>
                    {isPrimary ? (
                      <span
                        style={{
                          ...tabularNums,
                          fontSize: 12,
                          fontWeight: fontWeight.heavy,
                          padding: "3px 8px",
                          backgroundColor: laser.main,
                          color: "#FFFFFF",
                        }}
                      >
                        DESTACADO
                      </span>
                    ) : null}
                  </div>

                  <div
                    style={{
                      fontSize: isPrimary ? 40 : 32,
                      fontWeight: fontWeight.heavy,
                      color: form.text,
                      marginTop: 12,
                      letterSpacing: letterSpacing.tight,
                    }}
                  >
                    {sdk.label}
                  </div>

                  <div
                    style={{
                      ...tabularNums,
                      fontSize: 16,
                      fontWeight: fontWeight.semibold,
                      color: isPrimary ? laser.main : withAlpha(form.text, 0.78),
                      marginTop: 8,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {sdk.packageName}
                  </div>
                </div>

                {/* Comando de instalación */}
                <div
                  style={{
                    padding: "12px 14px",
                    border: `1.5px solid ${form.border}`,
                    backgroundColor: form.background,
                    ...tabularNums,
                    fontSize: 14,
                    color: form.text,
                    lineHeight: 1.4,
                    overflowWrap: "anywhere",
                  }}
                >
                  $ {sdk.installCommand}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mensaje clave inferior */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 26px",
            border: `2px solid ${form.border}`,
            backgroundColor: withAlpha(semantic.allowed, 0.16),
            fontFamily: fonts.sans,
            opacity: bannerIn,
            translate: `0px ${lerp(14, 0, bannerIn)}px`,
          }}
        >
          <span style={{ fontSize: 26, fontWeight: fontWeight.bold, color: form.text }}>
            No necesitas migrar tu backend: MCP envuelve tus endpoints y servicios actuales.
          </span>
          <StatusBadge status="ALLOWED" label="Estándar abierto JSON-RPC" tone="light" size="sm" delaySec={0.8} />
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
    <CadGridBackground focal={{ x: 45, y: 50 }} haloIntensity={0.6}>
      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            fontFamily: fonts.sans,
            opacity: headIn,
            translate: `0px ${lerp(12, 0, headIn)}px`,
          }}
        >
          <div>
            <div
              style={{
                ...tabularNums,
                fontSize: fontSize.micro,
                color: laser.main,
                fontWeight: fontWeight.bold,
                letterSpacing: letterSpacing.hud,
              }}
            >
              GUÍA PRÁCTICA · ADOPCIÓN MAÑANA MISMO
            </div>
            <div style={{ fontSize: 42, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 2 }}>
              Tres pasos claros con un único asistente de IA
            </div>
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
    <CadGridBackground focal={{ x: 55, y: 52 }} haloColor={semantic.mcp} haloIntensity={0.55}>
      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            fontFamily: fonts.sans,
            opacity: headIn,
            translate: `0px ${lerp(12, 0, headIn)}px`,
          }}
        >
          <div>
            <div
              style={{
                ...tabularNums,
                fontSize: fontSize.micro,
                color: semantic.mcp,
                fontWeight: fontWeight.bold,
                letterSpacing: letterSpacing.hud,
              }}
            >
              ARQUITECTURA RESULTANTE · CARPETA mcp/
            </div>
            <div style={{ fontSize: 42, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 2 }}>
              Cuatro módulos limpios encima de tus servicios actuales
            </div>
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0 }}>
          <AgnosticFolderTree delaySec={0.18} />
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloques 5.4 y 5.5 (27.0 – 32.0 s): 3 Pilares Zero Trust + Fade Out ─────
const PILLAR_STYLES = [
  { color: semantic.mcp, subtitle: "Autenticación humana con DCR + PKCE S256 y rol embebido en JWT." },
  { color: semantic.allowed, subtitle: "Esquemas estrictos y reglas como Módulo 11 antes de tocar tu base." },
  { color: laser.main, subtitle: "Doble filtro tools/list + tools/call y evidencia forense en audit_logs." },
] as const;

const ZeroTrustClosureBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleIn = springIn({ frame, fps, delaySec: 0.15, preset: "soft" });
  const footerIn = springIn({ frame, fps, delaySec: 0.85, preset: "soft" });
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.2);

  // Bloque 5.5 (local 4.0 -> 5.0 s dentro de esta Sequence = 31.0 -> 32.0 s de Escena 5): fade out a #0B0E14.
  const fadeOutOverlay = clampInterpolate(
    frame,
    [sec(4.0, fps), sec(5.0, fps) - 1],
    [0, 1],
    EASE.inOut,
  );

  return (
    <CadGridBackground perspective focal={{ x: 50, y: 46 }} haloIntensity={0.7}>
      <SafeArea style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 28 }}>
        <div
          style={{
            textAlign: "center",
            fontFamily: fonts.sans,
            opacity: titleIn,
            translate: `0px ${lerp(18, 0, titleIn)}px`,
            marginTop: 18,
          }}
        >
          <div
            style={{
              ...tabularNums,
              fontSize: fontSize.micro,
              color: laser.main,
              fontWeight: fontWeight.bold,
              letterSpacing: letterSpacing.hud,
            }}
          >
             SÍNTESIS DE ARQUITECTURA · PRODUCCIÓN SEGURA
          </div>
          <div style={{ fontSize: 56, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 8 }}>
            Tres pilares Zero Trust para abrir tu servidor a la IA
          </div>
        </div>

        {/* 3 tarjetas compactas de pilares */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 28, flex: 1, maxHeight: 430 }}>
          {ZERO_TRUST_PILLARS.map((pillar, idx) => {
            const pIn = springIn({ frame, fps, delaySec: 0.3 + idx * 0.2, preset: "gentle" });
            const st = PILLAR_STYLES[idx];
            return (
              <div
                key={pillar.id}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: "32px 30px",
                  borderRadius: radius.lg,
                  backgroundColor: cad.surface,
                  border: `1.5px solid ${st.color}`,
                  boxShadow: `${shadows.elevation2}, 0 0 ${Math.round(18 + 10 * pulse)}px ${withAlpha(st.color, 0.22)}`,
                  fontFamily: fonts.sans,
                  color: cad.textPrimary,
                  opacity: pIn,
                  translate: `0px ${lerp(26, 0, pIn)}px`,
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
                    backgroundColor: st.color,
                  }}
                />
                <div>
                  <div style={{ ...tabularNums, fontSize: 15, fontWeight: fontWeight.bold, color: st.color }}>
                    PILAR 0{idx + 1}
                  </div>
                  <div style={{ fontSize: 40, fontWeight: fontWeight.heavy, marginTop: 8 }}>{pillar.title}</div>
                  <div
                    style={{
                      ...tabularNums,
                      display: "inline-block",
                      marginTop: 12,
                      padding: "6px 14px",
                      borderRadius: 6,
                      backgroundColor: withAlpha(st.color, 0.14),
                      border: `1px solid ${withAlpha(st.color, 0.6)}`,
                      color: st.color,
                      fontSize: 18,
                      fontWeight: fontWeight.bold,
                    }}
                  >
                    {pillar.detail}
                  </div>
                </div>
                <div style={{ fontSize: 20, color: cad.textSecondary, lineHeight: 1.38 }}>{st.subtitle}</div>
              </div>
            );
          })}
        </div>

        {/* Pie ruc-mcp-demo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            paddingBottom: 10,
            opacity: footerIn,
            ...tabularNums,
            fontSize: 20,
            color: cad.textSecondary,
          }}
        >
          <span style={{ color: laser.main, fontWeight: fontWeight.bold }}>● {PROJECT_FOOTER}</span>
          <span>·</span>
          <span>Model Context Protocol sobre endpoints existentes</span>
        </div>
      </SafeArea>

      {/* Fade out final interno a #0B0E14 (31.0 – 32.0 s) */}
      {fadeOutOverlay > 0 ? (
        <AbsoluteFill style={{ backgroundColor: cad.background, opacity: fadeOutOverlay, zIndex: 30 }} />
      ) : null}
    </CadGridBackground>
  );
};

/**
 * Escena 5 (`32.0 s` | `1920 f` @60fps):
 * Adopción en tu Servidor — Corte claro `FORM 02` (`.NET / C#` destacado),
 * flujo práctico con un único agente de IA, carpeta `mcp/` y cierre Zero Trust.
 */
export const Scene05AdoptInYourServer: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Sequence name="5.1 FORM 02 SDKs Oficiales" from={0} durationInFrames={sec(9.0, fps)}>
        <Form02LanguageAgnosticBlock />
      </Sequence>
      <Sequence name="5.2 Prompt Agente Unico" from={sec(9.0, fps)} durationInFrames={sec(11.0, fps)}>
        <SingleAgentWorkflowBlock />
      </Sequence>
      <Sequence name="5.3 Carpeta Agnostica mcp" from={sec(20.0, fps)} durationInFrames={sec(7.0, fps)}>
        <GeneratedMcpFolderBlock />
      </Sequence>
      <Sequence name="5.4-5.5 Cierre Zero Trust y Fade Out" from={sec(27.0, fps)} durationInFrames={sec(5.0, fps)}>
        <ZeroTrustClosureBlock />
      </Sequence>
    </AbsoluteFill>
  );
};
