import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { JWT_FIXTURE, JWT_TTL_MINUTES } from "../../data/fixtures";
import {
  cad,
  fontSize,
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
import { JsonPayloadCard } from "../primitives/JsonPayloadCard";
import { StatusBadge } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";

export interface JwtAnatomyCardProps {
  /** Segundo local en que entra la tarjeta. */
  readonly appearAtSec?: number;
  /** Segundo local en que se activa el zoom/foco sobre `"role": "operator"` y TTL. */
  readonly focusRoleAtSec?: number;
  readonly style?: CSSProperties;
}

/**
 * Anatomía visual del JWT `HS256` emitido por `POST /oauth/token`:
 * segmentos codificados (`header.payload.signature`), payload decodificado con foco
 * en `"role": "operator"`, TTL `240 min` y nota explícita de firma sintética.
 */
export const JwtAnatomyCard: React.FC<JwtAnatomyCardProps> = ({
  appearAtSec = 0.4,
  focusRoleAtSec = 10.2,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = springIn({ frame, fps, delaySec: appearAtSec, preset: "soft" });
  const focus = clampInterpolate(
    frame,
    [sec(focusRoleAtSec, fps), sec(focusRoleAtSec + 0.65, fps)],
    [0, 1],
    EASE.out,
  );
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.0);

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        padding: 24,
        backgroundColor: cad.surface,
        borderRadius: radius.lg,
        border: `1.5px solid ${focus > 0.2 ? laser.main : cad.border}`,
        boxShadow:
          focus > 0.2
            ? `${shadows.elevation2}, 0 0 ${Math.round(22 + 12 * pulse)}px ${withAlpha(laser.main, 0.28)}`
            : shadows.elevation1,
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        opacity: enter,
        translate: `${lerp(36, 0, enter)}px 0px`,
        scale: lerp(0.98, lerp(1, 1.022, focus), enter),
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 3,
          width: `${enter * 100}%`,
          backgroundColor: focus > 0.2 ? laser.main : semantic.mcp,
        }}
      />

      {/* Cabecera */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div>
          <div
            style={{
              ...tabularNums,
              fontSize: fontSize.micro - 2,
              letterSpacing: letterSpacing.wide,
              color: cad.textSecondary,
            }}
          >
            ● POST /oauth/token · ACCESS TOKEN
          </div>
          <div style={{ fontSize: 26, fontWeight: fontWeight.bold, marginTop: 2 }}>Anatomía JWT HS256</div>
        </div>
        <StatusBadge status="200" label="Bearer JWT" size="sm" delaySec={appearAtSec + 0.2} />
      </div>

      {/* Token compacto segmentado por color */}
      <div
        style={{
          padding: "10px 14px",
          borderRadius: radius.sm,
          backgroundColor: withAlpha(cad.background, 0.78),
          border: `1px solid ${cad.border}`,
          ...tabularNums,
          fontSize: 14,
          lineHeight: 1.45,
          overflowWrap: "anywhere",
        }}
      >
        <span style={{ color: semantic.mcp }}>{JWT_FIXTURE.encodedHeader}</span>
        <span style={{ color: cad.textSecondary }}>.</span>
        <span style={{ color: focus > 0.2 ? laser.main : semantic.allowed }}>
          {JWT_FIXTURE.encodedPayload.slice(0, 56)}…
        </span>
        <span style={{ color: cad.textSecondary }}>.</span>
        <span style={{ color: cad.textSecondary }}>{JWT_FIXTURE.signature}</span>
      </div>

      {/* Header + TTL */}
      <div style={{ display: "flex", gap: 12 }}>
        <div
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: radius.sm,
            border: `1px solid ${withAlpha(semantic.mcp, 0.45)}`,
            backgroundColor: withAlpha(semantic.mcp, 0.08),
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ ...tabularNums, fontSize: 15, color: cad.textSecondary }}>alg / typ</span>
          <span style={{ ...tabularNums, fontSize: 17, fontWeight: fontWeight.bold, color: semantic.mcp }}>
            HS256 · JWT
          </span>
        </div>
        <div
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: radius.sm,
            border: `1px solid ${withAlpha(semantic.allowed, lerp(0.4, 0.95, focus))}`,
            backgroundColor: withAlpha(semantic.allowed, lerp(0.08, 0.16, focus)),
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ ...tabularNums, fontSize: 15, color: cad.textSecondary }}>TTL</span>
          <span style={{ ...tabularNums, fontSize: 17, fontWeight: fontWeight.bold, color: semantic.allowed }}>
            {JWT_TTL_MINUTES} min
          </span>
        </div>
      </div>

      {/* Payload decodificado con zoom suave sobre "role": "operator" */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          padding: "12px 10px",
          borderRadius: radius.md,
          border: `1px solid ${focus > 0.2 ? withAlpha(laser.main, 0.7) : cad.border}`,
          backgroundColor: withAlpha(cad.background, 0.85),
          scale: lerp(1, 1.018, focus),
        }}
      >
        <div
          style={{
            ...tabularNums,
            fontSize: 14,
            color: focus > 0.2 ? laser.main : cad.textSecondary,
            fontWeight: fontWeight.bold,
            letterSpacing: letterSpacing.wide,
            paddingLeft: 14,
            marginBottom: 6,
          }}
        >
          PAYLOAD DECODIFICADO · CLAIM EMBEBIDO
        </div>
        <JsonPayloadCard
          bare
          data={JWT_FIXTURE.payload}
          highlightKeys={["role"]}
          highlightFromSec={focusRoleAtSec}
          accentColor={laser.main}
          fontSize={18}
        />
      </div>

      {/* Pie de seguridad */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          ...tabularNums,
          fontSize: 14,
          color: cad.textSecondary,
        }}
      >
        <span>Viaja en Authorization: Bearer &lt;jwt&gt; hacia /mcp</span>
        <span style={{ color: semantic.warning }}>token sintético</span>
      </div>
    </div>
  );
};
