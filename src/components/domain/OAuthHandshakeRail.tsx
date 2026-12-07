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
  { id: "client", title: "Cliente MCP", sub: "ChatGPT", color: semantic.mcp },
  { id: "server", title: "oauth_routes.py", sub: "OAuth 2.1", color: laser.main },
  { id: "human", title: "Usuario", sub: "Navegador", color: semantic.allowed },
] as const;

// Tiempos locales exactos de Escena 3.1 alineados con locucion.mp3 (T-07).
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
    methodPath: "GET /.well-known/*",
    summary: "Descubre metadatos OAuth",
    badge: "200",
    color: semantic.mcp,
  },
  {
    id: "step-dcr",
    atSec: 6.55,
    fromLane: 0,
    toLane: 1,
    methodPath: "POST /oauth/register",
    summary: "Registro dinámico (DCR) · client_id",
    badge: "201",
    color: semantic.mcp,
  },
  {
    id: "step-login",
    atSec: 8.15,
    fromLane: 2,
    toLane: 1,
    methodPath: "/oauth/authorize",
    summary: "oauth_login.html · CSRF + PKCE",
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
    summary: "Código single-use + code_verifier",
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
 * Carril compacto de 3 actores (`Cliente MCP`, `oauth_routes.py`, `Usuario`)
 * con animación clara de consulta (ida) y respuesta (vuelta) entre carriles (T-07).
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
        padding: "22px 26px",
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

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 16, zIndex: 2 }}>
        {LANES.map((lane, idx) => {
          const laneIn = springIn({ frame, fps, delaySec: delaySec + idx * 0.1, preset: "gentle" });
          return (
            <div
              key={lane.id}
              style={{
                padding: "10px 14px",
                borderRadius: radius.md,
                border: `1.5px solid ${withAlpha(lane.color, 0.65)}`,
                backgroundColor: withAlpha(lane.color, 0.08),
                textAlign: "center",
                opacity: laneIn,
              }}
            >
              <div style={{ ...tabularNums, fontSize: 18, fontWeight: fontWeight.bold, color: lane.color }}>
                {lane.title}
              </div>
              <div style={{ ...tabularNums, fontSize: 12, color: cad.textSecondary, marginTop: 2 }}>
                {lane.sub}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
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
          const goingRight = toPct > fromPct;
          const leftPct = Math.min(fromPct, toPct);
          const spanPct = Math.abs(toPct - fromPct);

          // Fase 1: consulta de ida (0.0 -> 0.55 s) | Fase 2: respuesta de vuelta (0.58 -> 1.15 s)
          const reqP = clampInterpolate(frame, [startFrame, startFrame + sec(0.55, fps)], [0, 1], EASE.inOut);
          const resP = clampInterpolate(frame, [startFrame + sec(0.58, fps), startFrame + sec(1.15, fps)], [0, 1], EASE.inOut);

          return (
            <div
              key={row.id}
              style={{
                position: "relative",
                zIndex: 2,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                padding: "11px 18px",
                borderRadius: radius.md,
                backgroundColor: withAlpha(cad.background, isCurrent ? 0.92 : 0.72),
                border: `1px solid ${isCurrent ? row.color : cad.border}`,
                boxShadow: isCurrent
                  ? `0 0 ${Math.round(16 + 8 * flowPulse)}px ${withAlpha(row.color, 0.24)}`
                  : "none",
                opacity: reached ? Math.min(1, rowIn * 1.4) : 0.22,
                translate: `0px ${lerp(12, 0, reached ? rowIn : 1)}px`,
              }}
            >
              {/* Riel visual de ida y vuelta entre actores */}
              <div style={{ position: "relative", height: 14, width: "100%" }}>
                {/* Línea de solicitud (ida) */}
                <div
                  style={{
                    position: "absolute",
                    left: goingRight ? `${leftPct}%` : `${toPct + spanPct * (1 - reqP)}%`,
                    top: 3,
                    height: 2.2,
                    width: `${spanPct * reqP}%`,
                    backgroundColor: withAlpha(cad.textPrimary, 0.75),
                  }}
                />
                {/* Línea de respuesta (vuelta en color semántico) */}
                {resP > 0 ? (
                  <div
                    style={{
                      position: "absolute",
                      left: goingRight ? `${fromPct + spanPct * (1 - resP)}%` : `${toPct}%`,
                      top: 9,
                      height: 2.2,
                      width: `${spanPct * resP}%`,
                      backgroundColor: row.color,
                    }}
                  />
                ) : null}

                {/* Pulso viajero activo (ida -> vuelta) */}
                {reached ? (
                  <div
                    style={{
                      position: "absolute",
                      left: `${resP > 0 ? lerp(toPct, fromPct, resP) : lerp(fromPct, toPct, reqP)}%`,
                      top: resP > 0 ? 10 : 4,
                      width: 8,
                      height: 8,
                      borderRadius: 999,
                      translate: "-50% -50%",
                      backgroundColor: resP > 0 ? row.color : cad.textPrimary,
                      boxShadow: `0 0 10px ${row.color}`,
                    }}
                  />
                ) : null}
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  <span style={{ ...tabularNums, fontSize: 15, color: row.color, fontWeight: fontWeight.bold }}>
                    {goingRight ? "⇄" : "⇆"}
                  </span>
                  <span style={{ ...tabularNums, fontSize: 18, fontWeight: fontWeight.bold, color: cad.textPrimary }}>
                    {row.methodPath}
                  </span>
                  <span style={{ fontSize: 17, color: cad.textSecondary }}>· {row.summary}</span>
                </div>
                {reached ? (
                  <StatusBadge
                    status={row.badge}
                    label={row.badgeLabel}
                    size="sm"
                    delaySec={row.atSec + 0.35}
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
