import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { AUDIT_LOG_EVENTS, type AuditLogEventFixture, type RoleName } from "../../data/fixtures";
import {
  cad,
  fontWeight,
  fonts,
  laser,
  letterSpacing,
  radius,
  semantic,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { StatusBadge } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, springIn } from "../primitives/motion";

const ROLE_COLORS: Record<RoleName, string> = {
  viewer: semantic.mcp,
  operator: semantic.allowed,
  admin: laser.main,
};

export interface AuditLogTableProps {
  readonly events?: readonly AuditLogEventFixture[];
  readonly timeOffsetSec?: number;
  readonly style?: CSSProperties;
}

/**
 * Tabla limpia de `audit_logs` (4 columnas claras, orden más reciente arriba)
 * sincronizada con los bloqueos y autorizaciones de la Escena 4.
 */
export const AuditLogTable: React.FC<AuditLogTableProps> = ({
  events = AUDIT_LOG_EVENTS,
  timeOffsetSec = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localSec = frame / fps + timeOffsetSec;

  const visibleEvents = [...events].filter((ev) => localSec >= ev.appearAtLocalSec).reverse();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        gap: 10,
        ...style,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          ...tabularNums,
          fontSize: 13,
          color: cad.textSecondary,
        }}
      >
        <span>app/mcp/rbac.py · app/mcp/server.py</span>
        <span>audit_logs</span>
      </div>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          borderRadius: radius.md,
          border: `1px solid ${cad.border}`,
          backgroundColor: withAlpha(cad.background, 0.58),
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "124px 168px 1fr 140px",
            gap: 12,
            padding: "12px 18px",
            borderBottom: `1px solid ${cad.border}`,
            backgroundColor: withAlpha(cad.background, 0.85),
            ...tabularNums,
            fontSize: 13,
            fontWeight: fontWeight.bold,
            letterSpacing: letterSpacing.wide,
            color: cad.textSecondary,
          }}
        >
          <span>ROL</span>
          <span>HERRAMIENTA</span>
          <span>DETALLE</span>
          <span>DECISIÓN</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
          {visibleEvents.length === 0 ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "18px 20px",
                borderBottom: `1px solid ${withAlpha(cad.border, 0.6)}`,
                ...tabularNums,
                fontSize: 15,
                color: cad.textSecondary,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: semantic.mcp,
                  flexShrink: 0,
                }}
              />
              <span>Escuchando /mcp en vivo · sin llamadas tools/call registradas aún</span>
            </div>
          ) : null}
          {visibleEvents.map((ev) => {
            const appearFrame = sec(ev.appearAtLocalSec - timeOffsetSec, fps);
            const rowIn =
              ev.appearAtLocalSec === 0
                ? 1
                : springIn({ frame, fps, delaySec: ev.appearAtLocalSec - timeOffsetSec, preset: "gentle" });

            const flash =
              ev.appearAtLocalSec === 0
                ? 0
                : clampInterpolate(frame - appearFrame, [0, sec(1.3, fps)], [1, 0], EASE.out);

            const decisionColor =
              ev.decision === "ALLOWED"
                ? semantic.allowed
                : ev.decision === "DENIED"
                  ? semantic.denied
                  : semantic.warning;
            const roleColor = ROLE_COLORS[ev.role];
            const isForensicReason = ev.tool === "delete_ruc" && ev.decision === "ALLOWED";

            return (
              <div
                key={ev.id}
                style={{
                  position: "relative",
                  display: "grid",
                  gridTemplateColumns: "124px 168px 1fr 140px",
                  gap: 12,
                  alignItems: "center",
                  padding: "14px 18px",
                  borderBottom: `1px solid ${withAlpha(cad.border, 0.75)}`,
                  backgroundColor: withAlpha(decisionColor, 0.05 + 0.16 * flash),
                  opacity: Math.min(1, rowIn * 1.4),
                  translate: `0px ${lerp(-14, 0, rowIn)}px`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 2,
                    bottom: 2,
                    width: 3,
                    backgroundColor: decisionColor,
                  }}
                />

                <span style={{ ...tabularNums, fontSize: 17, fontWeight: fontWeight.bold, color: roleColor }}>
                  {ev.role}
                </span>

                <span style={{ ...tabularNums, fontSize: 17, fontWeight: fontWeight.semibold, color: cad.textPrimary }}>
                  {ev.tool}
                </span>

                <span
                  style={{
                    ...tabularNums,
                    fontSize: 15,
                    fontWeight: isForensicReason ? fontWeight.bold : fontWeight.regular,
                    color: isForensicReason ? semantic.allowed : cad.textSecondary,
                  }}
                >
                  {isForensicReason ? `audit_logs.detail · ${ev.detail}` : ev.detail}
                </span>

                <div>
                  <StatusBadge
                    status={ev.decision}
                    size="sm"
                    delaySec={Math.max(0, ev.appearAtLocalSec - timeOffsetSec)}
                    pulse={flash > 0.3}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
