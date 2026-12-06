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

// ── Bloque 5.1 (0.0 – 9.0 s): Corte Claro FORM 02 Minimalista ──────────────
const Form02LanguageAgnosticBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const noteIn = springIn({ frame, fps, delaySec: 0.75, preset: "soft" });

  return (
    <FormCutLayout formLabel="FORM 02" title="Tu backend conserva su lenguaje">
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 26, height: "100%" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: "1fr 1fr",
            gap: 20,
            flex: 1,
            minHeight: 0,
          }}
        >
          {OFFICIAL_SDKS.map((sdk, idx) => {
            const cardIn = springIn({ frame, fps, delaySec: 0.45 + idx * 0.16, preset: "gentle" });
            const isPrimary = sdk.highlighted;

            return (
              <div
                key={sdk.id}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  gap: 12,
                  padding: "28px 34px",
                  backgroundColor: isPrimary ? "#FFFFFF" : withAlpha(form.muted, 0.18),
                  border: `${isPrimary ? 2.5 : form.borderWidth}px solid ${isPrimary ? laser.main : form.border}`,
                  opacity: cardIn,
                  translate: `0px ${lerp(18, 0, cardIn)}px`,
                  fontFamily: fonts.sans,
                }}
              >
                <div
                  style={{
                    fontSize: 42,
                    fontWeight: fontWeight.heavy,
                    color: form.text,
                    letterSpacing: letterSpacing.tight,
                  }}
                >
                  {sdk.label}
                </div>
                <div
                  style={{
                    ...tabularNums,
                    fontSize: 20,
                    color: isPrimary ? laser.main : withAlpha(form.text, 0.68),
                    fontWeight: isPrimary ? fontWeight.semibold : fontWeight.regular,
                  }}
                >
                  {sdk.packageName}
                </div>
                {isPrimary ? (
                  <div style={{ width: 72, height: 3, backgroundColor: laser.main, marginTop: 4 }} />
                ) : null}
              </div>
            );
          })}
        </div>

        <div
          style={{
            fontFamily: fonts.sans,
            fontSize: 24,
            color: withAlpha(form.text, 0.78),
            opacity: noteIn,
          }}
        >
          El SDK conecta las herramientas con los endpoints que ya usas.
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

// ── Bloques 5.4 y 5.5 (27.0 – 32.0 s): 3 Pilares Zero Trust + Fade Out ─────
const PILLAR_COLORS = [semantic.mcp, semantic.allowed, laser.main] as const;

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
    <CadGridBackground perspective focal={{ x: 50, y: 48 }} haloIntensity={0.6}>
      <SafeArea style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 28 }}>
        <div style={{ fontFamily: fonts.sans, opacity: headIn, translate: `0px ${lerp(14, 0, headIn)}px`, marginTop: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>Zero Trust</span>
          </div>
          <div style={{ fontSize: 54, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 8 }}>
            Tres controles para tu servidor
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 28, flex: 1, maxHeight: 280 }}>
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
                  justifyContent: "center",
                  gap: 16,
                  padding: "34px 36px",
                  borderRadius: radius.lg,
                  backgroundColor: cad.surface,
                  border: `1.5px solid ${color}`,
                  boxShadow: `${shadows.elevation2}, 0 0 ${Math.round(16 + 8 * pulse)}px ${withAlpha(color, 0.2)}`,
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
                <div style={{ fontSize: 44, fontWeight: fontWeight.heavy }}>{pillar.title}</div>
                <div style={{ ...tabularNums, fontSize: 22, color: cad.textSecondary }}>{pillar.detail}</div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            opacity: footerIn,
            ...tabularNums,
            fontSize: 20,
            color: cad.textSecondary,
            paddingBottom: 16,
          }}
        >
          {PROJECT_FOOTER}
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
