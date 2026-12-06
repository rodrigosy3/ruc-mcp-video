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
  /** Eventos a mostrar; por defecto usa `AUDIT_LOG_EVENTS` de `fixtures.ts`. */
  readonly events?: readonly AuditLogEventFixture[];
  /** Desfase en segundos respecto al frame local de la escena. */
  readonly timeOffsetSec?: number;
  readonly style?: CSSProperties;
}

/**
 * Tabla reactiva de `audit_logs` para la pestaña **Auditoría MCP** (Escena 4).
 * Cada evento entra en su `appearAtLocalSec` con pulso semántico (`ALLOWED` verde,
 * `DENIED` rojo) y destaca `audit_logs.detail` en el borrado forense de `admin`.
 */
export const AuditLogTable: React.FC<AuditLogTableProps> = ({
  events = AUDIT_LOG_EVENTS,
  timeOffsetSec = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localSec = frame / fps + timeOffsetSec;

  const visibleEvents = events.filter((ev) => localSec >= ev.appearAtLocalSec);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        gap: 12,
        ...style,
      }}
    >
      {/* Barra informativa de doble capa RBAC */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 14px",
          borderRadius: radius.sm,
          backgroundColor: withAlpha(cad.background, 0.72),
          border: `1px solid ${cad.border}`,
          ...tabularNums,
          fontSize: 14,
          color: cad.textSecondary,
        }}
      >
        <span>
          Guardia activa: <span style={{ color: semantic.mcp }}>app/mcp/rbac.py</span> +{" "}
          <span style={{ color: laser.main }}>app/mcp/server.py</span> (_rbac_mcp_middleware)
        </span>
        <span>GET /api/v1/audit-logs</span>
      </div>

      {/* Tabla */}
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
        {/* Cabecera */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "78px 94px 114px 114px 112px 1fr",
            gap: 8,
            padding: "11px 14px",
            borderBottom: `1px solid ${cad.border}`,
            backgroundColor: withAlpha(cad.background, 0.85),
            ...tabularNums,
            fontSize: 13,
            fontWeight: fontWeight.bold,
            letterSpacing: letterSpacing.wide,
            color: cad.textSecondary,
          }}
        >
          <span>HORA</span>
          <span>ROL</span>
          <span>TOOL MCP</span>
          <span>RUC</span>
          <span>DECISIÓN</span>
          <span>AUDIT_LOGS.DETAIL</span>
        </div>

        {/* Filas */}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
          {visibleEvents.map((ev) => {
            const appearFrame = sec(ev.appearAtLocalSec - timeOffsetSec, fps);
            const rowIn =
              ev.appearAtLocalSec === 0
                ? 1
                : springIn({ frame, fps, delaySec: ev.appearAtLocalSec - timeOffsetSec, preset: "gentle" });

            const flash =
              ev.appearAtLocalSec === 0
                ? 0
                : clampInterpolate(frame - appearFrame, [0, sec(1.4, fps)], [1, 0], EASE.out);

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
                  gridTemplateColumns: "78px 94px 114px 114px 112px 1fr",
                  gap: 8,
                  alignItems: "center",
                  padding: "12px 14px",
                  borderBottom: `1px solid ${withAlpha(cad.border, 0.75)}`,
                  backgroundColor: withAlpha(decisionColor, 0.05 + 0.16 * flash),
                  opacity: Math.min(1, rowIn * 1.4),
                  translate: `${lerp(24, 0, rowIn)}px 0px`,
                }}
              >
                {/* Indicador lateral de decisión */}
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

                <span style={{ ...tabularNums, fontSize: 15, color: cad.textSecondary }}>{ev.time}</span>

                <span>
                  <span
                    style={{
                      ...tabularNums,
                      fontSize: 14,
                      fontWeight: fontWeight.bold,
                      padding: "3px 9px",
                      borderRadius: 5,
                      border: `1px solid ${withAlpha(roleColor, 0.65)}`,
                      backgroundColor: withAlpha(roleColor, 0.12),
                      color: roleColor,
                    }}
                  >
                    {ev.role}
                  </span>
                </span>

                <span
                  style={{
                    ...tabularNums,
                    fontSize: 16,
                    fontWeight: fontWeight.semibold,
                    color: ev.decision === "DENIED" ? semantic.denied : cad.textPrimary,
                  }}
                >
                  {ev.tool}
                </span>

                <span style={{ ...tabularNums, fontSize: 15, color: cad.textSecondary }}>{ev.ruc}</span>

                <div>
                  <StatusBadge
                    status={ev.decision}
                    size="sm"
                    delaySec={Math.max(0, ev.appearAtLocalSec - timeOffsetSec)}
                    pulse={flash > 0.3}
                  />
                </div>

                <span
                  style={{
                    ...tabularNums,
                    fontSize: 14,
                    fontWeight: isForensicReason ? fontWeight.bold : fontWeight.regular,
                    color: isForensicReason
                      ? semantic.allowed
                      : ev.decision === "DENIED"
                        ? semantic.denied
                        : cad.textPrimary,
                    padding: isForensicReason ? "4px 8px" : 0,
                    borderRadius: 4,
                    backgroundColor: isForensicReason ? withAlpha(semantic.allowed, 0.12) : "transparent",
                    border: isForensicReason ? `1px solid ${withAlpha(semantic.allowed, 0.55)}` : "none",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {ev.detail}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
