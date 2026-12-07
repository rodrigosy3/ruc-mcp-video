import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { JWT_FIXTURE, JWT_TTL_DAYS } from "../../data/fixtures";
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
import { JsonPayloadCard } from "../primitives/JsonPayloadCard";
import { StatusBadge } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";

export interface JwtAnatomyCardProps {
  readonly appearAtSec?: number;
  readonly focusRoleAtSec?: number;
  readonly style?: CSSProperties;
}

/**
 * Tarjeta limpia de anatomía del JWT `HS256` (T-07):
 * destaca `"role": "operator"`, muestra la cabecera `Authorization: Bearer <jwt> -> POST /mcp`
 * y presenta la vigencia solicitada de `30 días`.
 */
export const JwtAnatomyCard: React.FC<JwtAnatomyCardProps> = ({
  appearAtSec = 0.5,
  focusRoleAtSec = 11.4,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = springIn({ frame, fps, delaySec: appearAtSec, preset: "soft" });
  const focus = clampInterpolate(
    frame,
    [sec(focusRoleAtSec, fps), sec(focusRoleAtSec + 0.55, fps)],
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
        justifyContent: "space-between",
        gap: 16,
        padding: 26,
        backgroundColor: cad.surface,
        borderRadius: radius.lg,
        border: `1.5px solid ${focus > 0.2 ? laser.main : cad.border}`,
        boxShadow:
          focus > 0.2
            ? `${shadows.elevation2}, 0 0 ${Math.round(22 + 12 * pulse)}px ${withAlpha(laser.main, 0.28)}`
            : shadows.elevation1,
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        opacity: lerp(0.45, 1, focus) * enter,
        translate: `${lerp(28, 0, enter)}px 0px`,
        scale: lerp(0.985, lerp(1, 1.02, focus), enter),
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

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div>
          <div style={{ ...tabularNums, fontSize: 15, color: cad.textSecondary }}>JWT · HS256</div>
          <div style={{ fontSize: 28, fontWeight: fontWeight.bold, marginTop: 2 }}>Token con rol embebido</div>
        </div>
        <StatusBadge status="200" label="Bearer" size="sm" delaySec={appearAtSec + 0.2} />
      </div>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          alignItems: "center",
          padding: "14px 12px",
          borderRadius: radius.md,
          border: `1px solid ${focus > 0.2 ? withAlpha(laser.main, 0.7) : cad.border}`,
          backgroundColor: withAlpha(cad.background, 0.85),
        }}
      >
        <JsonPayloadCard
          bare
          data={{
            sub: JWT_FIXTURE.payload.sub,
            role: JWT_FIXTURE.payload.role,
            iat: JWT_FIXTURE.payload.iat,
            exp: JWT_FIXTURE.payload.exp,
          }}
          highlightKeys={["role"]}
          highlightFromSec={focusRoleAtSec}
          accentColor={laser.main}
          fontSize={21}
        />
      </div>

      <div
        style={{
          ...tabularNums,
          padding: "9px 12px",
          borderRadius: radius.sm,
          backgroundColor: withAlpha(semantic.mcp, 0.1),
          border: `1px solid ${withAlpha(semantic.mcp, 0.45)}`,
          fontSize: 14,
          color: semantic.mcp,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span>Authorization: Bearer &lt;jwt&gt;</span>
        <span style={{ color: cad.textPrimary }}>→ POST /mcp</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", ...tabularNums, fontSize: 16 }}>
        <span style={{ color: semantic.allowed, fontWeight: fontWeight.bold }}>Vigencia · {JWT_TTL_DAYS} días</span>
        <span style={{ color: cad.textSecondary }}>token sintético</span>
      </div>
    </div>
  );
};
