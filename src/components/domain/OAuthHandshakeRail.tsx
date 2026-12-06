import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { DCR_CLIENT_FIXTURE, PKCE_FIXTURE } from "../../data/fixtures";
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
import { StatusBadge, type BadgeStatus } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";

interface HandshakeRow {
  readonly id: string;
  readonly atSec: number;
  /** Índices de carril origen -> destino (`0`: Cliente MCP, `1`: oauth_routes.py, `2`: Usuario). */
  readonly fromLane: 0 | 1 | 2;
  readonly toLane: 0 | 1 | 2;
  readonly methodPath: string;
  readonly summary: string;
  readonly detail: string;
  readonly badge: BadgeStatus;
  readonly badgeLabel?: string;
  readonly color: string;
}

const LANES = [
  { id: "client", title: "Cliente MCP", subtitle: "ChatGPT Web / Móvil", color: semantic.mcp },
  { id: "server", title: "app/api/oauth_routes.py", subtitle: "OAuth 2.1 + Guardia /mcp", color: laser.main },
  { id: "human", title: "Usuario", subtitle: "Consentimiento humano", color: semantic.allowed },
] as const;

const HANDSHAKE_ROWS: readonly HandshakeRow[] = [
  {
    id: "step-401",
    atSec: 0.6,
    fromLane: 0,
    toLane: 1,
    methodPath: "POST /mcp (sin token)",
    summary: "Rechazo inmediato + cabecera WWW-Authenticate",
    detail: 'resource_metadata=".../.well-known/oauth-protected-resource"',
    badge: "401",
    color: semantic.denied,
  },
  {
    id: "step-wellknown",
    atSec: 2.8,
    fromLane: 0,
    toLane: 1,
    methodPath: "GET /.well-known/*",
    summary: "Descubrimiento RFC 9728 + RFC 8414",
    detail: 'code_challenge_methods_supported: ["S256"]',
    badge: "200",
    color: semantic.mcp,
  },
  {
    id: "step-dcr",
    atSec: 4.8,
    fromLane: 0,
    toLane: 1,
    methodPath: "POST /oauth/register",
    summary: "Registro dinámico DCR + validación redirect_uris",
    detail: `client_id: "${DCR_CLIENT_FIXTURE.clientId}"`,
    badge: "201",
    color: semantic.mcp,
  },
  {
    id: "step-login",
    atSec: 7.1,
    fromLane: 2,
    toLane: 1,
    methodPath: "GET/POST /oauth/authorize",
    summary: "Login humano en oauth_login.html",
    detail: `CSRF + PKCE S256 (${PKCE_FIXTURE.codeChallenge.slice(0, 18)}…)`,
    badge: "302",
    badgeLabel: "PKCE S256",
    color: semantic.allowed,
  },
  {
    id: "step-token",
    atSec: 9.6,
    fromLane: 0,
    toLane: 1,
    methodPath: "POST /oauth/token",
    summary: "Verifica SHA256(code_verifier) y emite JWT",
    detail: "Código marcado de un solo uso (anti-replay) · role: operator",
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
 * Diagrama animado de 3 carriles (`Cliente MCP`, `app/api/oauth_routes.py`, `Usuario`)
 * para la secuencia completa OAuth 2.1 + DCR + PKCE `S256`.
 */
export const OAuthHandshakeRail: React.FC<OAuthHandshakeRailProps> = ({ delaySec = 0.15, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const panelIn = springIn({ frame, fps, delaySec, preset: "soft" });
  const flowPulse = 0.5 + 0.5 * oscillate(frame, fps, 1.8);

  // Coordenadas porcentuales de los centros de los 3 carriles.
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
        translate: `${lerp(-32, 0, panelIn)}px 0px`,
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

      {/* Encabezados de los 3 carriles */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 16, zIndex: 2 }}>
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
                translate: `0px ${lerp(12, 0, laneIn)}px`,
              }}
            >
              <div style={{ ...tabularNums, fontSize: 18, fontWeight: fontWeight.bold, color: lane.color }}>
                {lane.title}
              </div>
              <div style={{ fontSize: 14, color: cad.textSecondary, marginTop: 2 }}>{lane.subtitle}</div>
            </div>
          );
        })}
      </div>

      {/* Área de carriles + pasos */}
      <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
        {/* Guías verticales de los 3 carriles */}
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
          const nextRow = HANDSHAKE_ROWS[idx + 1];
          const isCurrent =
            frame >= startFrame && (nextRow === undefined || frame < sec(nextRow.atSec, fps));

          const fromPct = laneCentersPct[row.fromLane];
          const toPct = laneCentersPct[row.toLane];
          const leftPct = Math.min(fromPct, toPct);
          const spanPct = Math.abs(toPct - fromPct);
          const goingRight = toPct > fromPct;
          const beamP = clampInterpolate(frame, [startFrame, startFrame + sec(0.55, fps)], [0, 1], EASE.out);

          return (
            <div
              key={row.id}
              style={{
                position: "relative",
                zIndex: 2,
                display: "flex",
                flexDirection: "column",
                gap: 6,
                padding: "11px 16px",
                borderRadius: radius.md,
                backgroundColor: withAlpha(cad.background, isCurrent ? 0.92 : 0.74),
                border: `1px solid ${isCurrent ? row.color : cad.border}`,
                boxShadow: isCurrent
                  ? `0 0 ${Math.round(16 + 8 * flowPulse)}px ${withAlpha(row.color, 0.24)}`
                  : "none",
                opacity: Math.min(1, rowIn * 1.4),
                translate: `0px ${lerp(16, 0, rowIn)}px`,
              }}
            >
              {/* Conector direccional entre carriles */}
              <div style={{ position: "relative", height: 10, width: "100%" }}>
                <div
                  style={{
                    position: "absolute",
                    left: `${leftPct}%`,
                    top: 4,
                    height: 2.5,
                    width: `${spanPct * beamP}%`,
                    transformOrigin: goingRight ? "left center" : "right center",
                    backgroundColor: row.color,
                    boxShadow: `0 0 10px ${withAlpha(row.color, 0.65)}`,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: `${lerp(fromPct, toPct, beamP)}%`,
                    top: 5,
                    width: 9,
                    height: 9,
                    borderRadius: 999,
                    translate: "-50% -50%",
                    backgroundColor: row.color,
                    opacity: beamP > 0 ? 1 : 0,
                  }}
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  <span
                    style={{
                      ...tabularNums,
                      fontSize: 13,
                      fontWeight: fontWeight.bold,
                      letterSpacing: letterSpacing.wide,
                      color: row.color,
                      padding: "2px 7px",
                      borderRadius: 4,
                      backgroundColor: withAlpha(row.color, 0.14),
                    }}
                  >
                    0{idx + 1}
                  </span>
                  <span style={{ ...tabularNums, fontSize: 18, fontWeight: fontWeight.bold, color: cad.textPrimary }}>
                    {row.methodPath}
                  </span>
                  <span style={{ fontSize: 17, color: cad.textSecondary }}>· {row.summary}</span>
                </div>
                <StatusBadge
                  status={row.badge}
                  label={row.badgeLabel}
                  size="sm"
                  delaySec={row.atSec + 0.18}
                  pulse={isCurrent}
                />
              </div>

              <div style={{ ...tabularNums, fontSize: 14, color: cad.textSecondary }}>{row.detail}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
