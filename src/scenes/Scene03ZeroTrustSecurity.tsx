import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ConflictFlowCard } from "../components/domain/ConflictFlowCard";
import { JwtAnatomyCard } from "../components/domain/JwtAnatomyCard";
import { Mod11Calculator } from "../components/domain/Mod11Calculator";
import { OAuthHandshakeRail } from "../components/domain/OAuthHandshakeRail";
import { CadGridBackground, SafeArea, lerp, springIn } from "../components/primitives";
import { sec } from "../config/timeline";
import { cad, fontWeight, fonts, laser, semantic, tabularNums } from "../theme/tokens";

// ── Bloque 3.1 (0.0 – 14.0 s): Handshake OAuth 2.1 + PKCE + JWT ────────────
const OAuthHandshakeBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = springIn({ frame, fps, delaySec: 0.45, preset: "soft" });

  return (
    <CadGridBackground focal={{ x: 64, y: 48 }} haloIntensity={0.55}>
      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontFamily: fonts.sans, opacity: headIn, translate: `0px ${lerp(12, 0, headIn)}px` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>
              OAuth 2.1 / app/api/oauth_routes.py
            </span>
          </div>
          <div style={{ fontSize: 50, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 6 }}>
            Cómo obtiene el cliente su token
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "1.32fr 0.88fr", gap: 28 }}>
          <OAuthHandshakeRail delaySec={0.5} />
          <JwtAnatomyCard appearAtSec={0.6} focusRoleAtSec={11.35} />
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloque 3.2 (14.0 – 27.0 s): Validador SUNAT Módulo 11 ──────────────────
const Mod11ValidationBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = springIn({ frame, fps, delaySec: 0.15, preset: "soft" });

  return (
    <CadGridBackground focal={{ x: 42, y: 52 }} haloColor={semantic.allowed} haloIntensity={0.5}>
      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontFamily: fonts.sans, opacity: headIn, translate: `0px ${lerp(12, 0, headIn)}px` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>
              app/schemas/ruc.py / validate_sunat_ruc
            </span>
          </div>
          <div style={{ fontSize: 50, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 6 }}>
            El dígito que comprueba el RUC
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0 }}>
          <Mod11Calculator delaySec={0.2} />
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloques 3.3 y 3.4 (27.0 – 40.0 s): Anti-sobrescritura ADR-003 + Margen ─
const ConflictPreventionBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = springIn({ frame, fps, delaySec: 0.15, preset: "soft" });

  return (
    <CadGridBackground focal={{ x: 50, y: 54 }} haloColor={semantic.warning} haloIntensity={0.5}>
      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontFamily: fonts.sans, opacity: headIn, translate: `0px ${lerp(12, 0, headIn)}px` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>
              RucService.mcp_create_ruc / ADR-003
            </span>
          </div>
          <div style={{ fontSize: 50, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 6 }}>
            Antes de modificar, confirma
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0 }}>
          <ConflictFlowCard delaySec={0.2} />
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

export const Scene03ZeroTrustSecurity: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Sequence name="3.1 OAuth 2.1 DCR PKCE y JWT" from={0} durationInFrames={sec(14.0, fps)}>
        <OAuthHandshakeBlock />
      </Sequence>
      <Sequence name="3.2 Validador SUNAT Mod-11" from={sec(14.0, fps)} durationInFrames={sec(13.0, fps)}>
        <Mod11ValidationBlock />
      </Sequence>
      <Sequence name="3.3-3.4 Anti-sobrescritura y Margen" from={sec(27.0, fps)} durationInFrames={sec(13.0, fps)}>
        <ConflictPreventionBlock />
      </Sequence>
    </AbsoluteFill>
  );
};
