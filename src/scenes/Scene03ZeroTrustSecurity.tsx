import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ConflictFlowCard } from "../components/domain/ConflictFlowCard";
import { JwtAnatomyCard } from "../components/domain/JwtAnatomyCard";
import { Mod11Calculator } from "../components/domain/Mod11Calculator";
import { OAuthHandshakeRail } from "../components/domain/OAuthHandshakeRail";
import { CadGridBackground, SafeArea, StatusBadge, lerp, springIn } from "../components/primitives";
import { sec } from "../config/timeline";
import { cad, fontSize, fontWeight, fonts, laser, letterSpacing, semantic } from "../theme/tokens";

// ── Bloque 3.1 (0.0 – 14.0 s): Handshake OAuth 2.1 + PKCE + JWT ────────────
const OAuthHandshakeBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Respeta margen inicial de 0.5 s: cabecera estable y pasos de red desde 0.6 s.
  const headIn = springIn({ frame, fps, delaySec: 0.5, preset: "soft" });

  return (
    <CadGridBackground focal={{ x: 64, y: 48 }} haloIntensity={0.6}>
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
                fontSize: fontSize.micro,
                color: semantic.mcp,
                fontWeight: fontWeight.bold,
                letterSpacing: letterSpacing.hud,
              }}
            >
              PILAR 01 · IDENTIDAD HUMANA VERIFICADA
            </div>
            <div style={{ fontSize: 42, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 2 }}>
              OAuth 2.1 + Registro Dinámico (DCR) + PKCE S256
            </div>
          </div>
          <StatusBadge status="401" label="Sin token → 401 inmediato" size="sm" delaySec={0.6} />
        </div>

        <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "1.34fr 0.96fr", gap: 26 }}>
          <OAuthHandshakeRail delaySec={0.5} />
          <JwtAnatomyCard appearAtSec={0.65} focusRoleAtSec={10.4} />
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
    <CadGridBackground focal={{ x: 42, y: 52 }} haloColor={semantic.allowed} haloIntensity={0.55}>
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
                fontSize: fontSize.micro,
                color: semantic.allowed,
                fontWeight: fontWeight.bold,
                letterSpacing: letterSpacing.hud,
              }}
            >
              PILAR 02 · INTEGRIDAD DE PARÁMETROS ANTE ALUCINACIONES
            </div>
            <div style={{ fontSize: 42, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 2 }}>
              Validación matemática SUNAT Módulo 11 antes de tocar SQL
            </div>
          </div>
          <StatusBadge status="422" size="sm" delaySec={9.8} />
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
    <CadGridBackground focal={{ x: 50, y: 54 }} haloColor={semantic.warning} haloIntensity={0.55}>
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
                fontSize: fontSize.micro,
                color: laser.main,
                fontWeight: fontWeight.bold,
                letterSpacing: letterSpacing.hud,
              }}
            >
              PILAR 03 · PROTECCIÓN CONTRA SOBRESCRITURA ACCIDENTAL (ADR-003)
            </div>
            <div style={{ fontSize: 42, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 2 }}>
              Bloqueo CONFLICT_EXISTS, confirmación humana y merge JSONB
            </div>
          </div>
          <StatusBadge status="CONFLICT_EXISTS" size="sm" delaySec={2.6} />
        </div>

        <div style={{ flex: 1, minHeight: 0 }}>
          <ConflictFlowCard delaySec={0.2} />
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

/**
 * Escena 3 (`40.0 s` | `2400 f` @60fps):
 * Seguridad Zero Trust — Handshake OAuth 2.1 + DCR + PKCE S256 + JWT HS256,
 * validador SUNAT Módulo 11 y flujo en dos pasos anti-sobrescritura (`ADR-003`).
 */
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
