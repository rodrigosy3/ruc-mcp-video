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
import { StatusBadge, type BadgeStatus } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";

interface HandshakeRow {
  readonly id: string;
  readonly atSec: number;
  readonly fromLane: 0 | 1 | 2;
  readonly toLane: 0 | 1 | 2;
  readonly methodPath: string;
  readonly summary: string;
  readonly badge: BadgeStatus;
  readonly badgeLabel?: string;
  readonly color: string;
}

const LANES = [
  { id: "client", title: "Cliente MCP", color: semantic.mcp },
  { id: "server", title: "oauth_routes.py", color: laser.main },
  { id: "human", title: "Usuario", color: semantic.allowed },
] as const;

// Tiempos locales exactos de Escena 3.1 alineados con locucion.mp3.
const HANDSHAKE_ROWS: readonly HandshakeRow[] = [
  {
    id: "step-401",
    atSec: 0.6,
    fromLane: 0,
    toLane: 1,
    methodPath: "POST /mcp",
    summary: "Sin token · WWW-Authenticate",
    badge: "401",
    color: semantic.denied,
  },
  {
    id: "step-wellknown",
    atSec: 5.05,
    fromLane: 0,
    toLane: 1,
    methodPath: "/.well-known/*",
    summary: "Descubre el servidor",
    badge: "200",
    color: semantic.mcp,
  },
  {
    id: "step-dcr",
    atSec: 6.55,
    fromLane: 0,
    toLane: 1,
    methodPath: "POST /oauth/register",
    summary: "Registro dinámico (DCR)",
    badge: "201",
    color: semantic.mcp,
  },
  {
    id: "step-login",
    atSec: 8.15,
    fromLane: 2,
    toLane: 1,
    methodPath: "/oauth/authorize",
    summary: "Login humano + CSRF",
    badge: "302",
    badgeLabel: "PKCE S256",
    color: semantic.allowed,
  },
  {
    id: "step-token",
    atSec: 11.25,
    fromLane: 0,
    toLane: 1,
    methodPath: "POST /oauth/token",
    summary: "Verifica code_verifier y emite JWT",
    badge: "200",
    badgeLabel: "JWT HS256",
    color: laser.main,
  },
];

export interface OAuthHandshakeRailProps {
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

/**
 * Carril limpio de 3 actores (`Cliente MCP`, `oauth_routes.py`, `Usuario`)
 * sincronizado paso a paso con la narración de OAuth 2.1.
 */
export const OAuthHandshakeRail: React.FC<OAuthHandshakeRailProps> = ({ delaySec = 0.2, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const panelIn = springIn({ frame, fps, delaySec, preset: "soft" });
  const flowPulse = 0.5 + 0.5 * oscillate(frame, fps, 1.8);
  const laneCentersPct = [16.66, 50, 83.33] as const;

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        padding: "24px 28px",
        backgroundColor: cad.surface,
        borderRadius: radius.lg,
        border: `1px solid ${cad.border}`,
        boxShadow: shadows.elevation1,
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        opacity: panelIn,
        translate: `${lerp(-28, 0, panelIn)}px 0px`,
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
          width: `${panelIn * 100}%`,
          backgroundColor: semantic.mcp,
        }}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 18, zIndex: 2 }}>
        {LANES.map((lane, idx) => {
          const laneIn = springIn({ frame, fps, delaySec: delaySec + idx * 0.1, preset: "gentle" });
          return (
            <div
              key={lane.id}
              style={{
                padding: "12px 14px",
                borderRadius: radius.md,
                border: `1.5px solid ${withAlpha(lane.color, 0.65)}`,
                backgroundColor: withAlpha(lane.color, 0.08),
                textAlign: "center",
                opacity: laneIn,
              }}
            >
              <div style={{ ...tabularNums, fontSize: 19, fontWeight: fontWeight.bold, color: lane.color }}>
                {lane.title}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
        {laneCentersPct.map((pct, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${pct}%`,
              top: 0,
              bottom: 0,
              width: 1,
              backgroundImage: `linear-gradient(to bottom, ${withAlpha(LANES[i].color, 0.45)}, ${withAlpha(cad.border, 0.35)})`,
              pointerEvents: "none",
            }}
          />
        ))}

        {HANDSHAKE_ROWS.map((row, idx) => {
          const startFrame = sec(row.atSec, fps);
          const rowIn = springIn({ frame, fps, delaySec: row.atSec, preset: "gentle" });
          const reached = frame >= startFrame;
          const nextRow = HANDSHAKE_ROWS[idx + 1];
          const isCurrent = reached && (nextRow === undefined || frame < sec(nextRow.atSec, fps));

          const fromPct = laneCentersPct[row.fromLane];
          const toPct = laneCentersPct[row.toLane];
          const leftPct = Math.min(fromPct, toPct);
          const spanPct = Math.abs(toPct - fromPct);
          const beamP = clampInterpolate(frame, [startFrame, startFrame + sec(0.45, fps)], [0, 1], EASE.out);

          return (
            <div
              key={row.id}
              style={{
                position: "relative",
                zIndex: 2,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                padding: "13px 18px",
                borderRadius: radius.md,
                backgroundColor: withAlpha(cad.background, isCurrent ? 0.92 : 0.7),
                border: `1px solid ${isCurrent ? row.color : cad.border}`,
                boxShadow: isCurrent
                  ? `0 0 ${Math.round(16 + 8 * flowPulse)}px ${withAlpha(row.color, 0.24)}`
                  : "none",
                opacity: reached ? Math.min(1, rowIn * 1.4) : 0.22,
                translate: `0px ${lerp(12, 0, reached ? rowIn : 1)}px`,
              }}
            >
              <div style={{ position: "relative", height: 8, width: "100%" }}>
                <div
                  style={{
                    position: "absolute",
                    left: `${leftPct}%`,
                    top: 3,
                    height: 2.5,
                    width: `${spanPct * beamP}%`,
                    backgroundColor: row.color,
                  }}
                />
                {reached ? (
                  <div
                    style={{
                      position: "absolute",
                      left: `${lerp(fromPct, toPct, beamP)}%`,
                      top: 4,
                      width: 8,
                      height: 8,
                      borderRadius: 999,
                      translate: "-50% -50%",
                      backgroundColor: row.color,
                    }}
                  />
                ) : null}
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                  <span style={{ ...tabularNums, fontSize: 19, fontWeight: fontWeight.bold, color: cad.textPrimary }}>
                    {row.methodPath}
                  </span>
                  <span style={{ fontSize: 18, color: cad.textSecondary }}>· {row.summary}</span>
                </div>
                {reached ? (
                  <StatusBadge
                    status={row.badge}
                    label={row.badgeLabel}
                    size="sm"
                    delaySec={row.atSec + 0.1}
                    pulse={isCurrent}
                  />
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
