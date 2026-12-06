import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { MCP_TOOLS, ROLES, type McpToolFixture, type RoleName } from "../../data/fixtures";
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
import { StatusBadge } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";

export interface ToolCatalogGridProps {
  /** Segundo local (dentro de su Sequence/escena) en que inicia la aparición escalonada. */
  readonly startSec?: number;
  /** Segundos locales en que se enfoca el grupo de lectura (`read_only_hint`). */
  readonly focusReadOnlyAtSec?: number;
  /** Segundos locales en que se enfocan escritura controlada y `destructive_hint`. */
  readonly focusWriteDeleteAtSec?: number;
  readonly style?: CSSProperties;
}

const ROLE_PILL_COLOR: Record<RoleName, string> = {
  viewer: semantic.mcp,
  operator: semantic.allowed,
  admin: laser.main,
};

const toolAccent = (tool: McpToolFixture): string => {
  if (tool.destructiveHint) return semantic.denied;
  if (tool.readOnlyHint) return semantic.mcp;
  return semantic.allowed;
};

const toolOperationNote = (tool: McpToolFixture): string => {
  switch (tool.name) {
    case "get_ruc":
      return "SELECT puntual · sin efectos secundarios";
    case "search_rucs":
      return "Filtro paginado sobre padrón RUC";
    case "create_ruc":
      return "Valida SUNAT Mod-11 + regla anti-sobrescritura";
    case "update_ruc":
      return "Merge seguro de claves en extra_data JSONB";
    case "delete_ruc":
      return "Exige reason >= 5 chars + rastro forense";
  }
};

/**
 * Grilla de las 5 herramientas MCP reales (`app/mcp/server.py`) con aparición
 * escalonada `spring()`, badges de anotación (`read_only_hint`, `destructive_hint`)
 * y foco progresivo por categoría para mantener movimiento continuo con propósito.
 */
export const ToolCatalogGrid: React.FC<ToolCatalogGridProps> = ({
  startSec = 0.2,
  focusReadOnlyAtSec = 4.5,
  focusWriteDeleteAtSec = 9.0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const readFocusIn = clampInterpolate(
    frame,
    [sec(focusReadOnlyAtSec, fps), sec(focusReadOnlyAtSec + 0.45, fps)],
    [0, 1],
    EASE.out,
  );
  const writeFocusIn = clampInterpolate(
    frame,
    [sec(focusWriteDeleteAtSec, fps), sec(focusWriteDeleteAtSec + 0.45, fps)],
    [0, 1],
    EASE.out,
  );

  const breathe = 0.5 + 0.5 * oscillate(frame, fps, 2.4);

  const renderCard = (tool: McpToolFixture, index: number) => {
    const delay = startSec + index * 0.22;
    const enter = springIn({ frame, fps, delaySec: delay, preset: "gentle" });
    const accent = toolAccent(tool);

    const isReadGroup = tool.readOnlyHint;
    const isWriteDeleteGroup = !tool.readOnlyHint;

    // Foco por fase narrativa: primero todas brillantes, luego lectura, luego escritura/borrado.
    const spotlight =
      writeFocusIn > 0.01
        ? isWriteDeleteGroup
          ? 1
          : lerp(1, 0.55, writeFocusIn)
        : readFocusIn > 0.01
          ? isReadGroup
            ? 1
            : lerp(1, 0.55, readFocusIn)
          : 1;

    const highlightedNow =
      (readFocusIn > 0.2 && writeFocusIn < 0.2 && isReadGroup) || (writeFocusIn > 0.2 && isWriteDeleteGroup);

    return (
      <div
        key={tool.name}
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "24px 26px",
          backgroundColor: cad.surface,
          borderRadius: radius.lg,
          border: `1.5px solid ${highlightedNow ? accent : cad.border}`,
          boxShadow: highlightedNow
            ? `${shadows.elevation2}, 0 0 ${Math.round(20 + 12 * breathe)}px ${withAlpha(accent, 0.3)}`
            : shadows.elevation1,
          opacity: Math.min(1, enter * 1.35) * spotlight,
          translate: `0px ${lerp(30, 0, enter)}px`,
          scale: lerp(0.96, highlightedNow ? 1.012 : 1, enter),
          fontFamily: fonts.sans,
          overflow: "hidden",
        }}
      >
        {/* Franja superior de color semántico */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 3,
            width: `${enter * 100}%`,
            backgroundColor: accent,
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <span
              style={{
                ...tabularNums,
                fontSize: 30,
                fontWeight: fontWeight.bold,
                color: cad.textPrimary,
              }}
            >
              {tool.name}
            </span>

            {tool.readOnlyHint ? (
              <StatusBadge status="read_only_hint" size="sm" delaySec={delay + 0.15} pulse={highlightedNow} />
            ) : tool.destructiveHint ? (
              <StatusBadge status="destructive_hint" size="sm" delaySec={delay + 0.15} pulse={highlightedNow} />
            ) : (
              <span
                style={{
                  ...tabularNums,
                  fontSize: 15,
                  fontWeight: fontWeight.semibold,
                  padding: "4px 10px",
                  borderRadius: 6,
                  border: `1px solid ${withAlpha(semantic.allowed, 0.65)}`,
                  backgroundColor: withAlpha(semantic.allowed, 0.1),
                  color: semantic.allowed,
                }}
              >
                escritura controlada
              </span>
            )}
          </div>

          <div style={{ fontSize: 23, fontWeight: fontWeight.medium, color: cad.textPrimary, lineHeight: 1.3 }}>
            {tool.description}
          </div>

          <div style={{ ...tabularNums, fontSize: 17, color: cad.textSecondary }}>{toolOperationNote(tool)}</div>
        </div>

        {/* Matriz compacta de roles autorizados */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 16,
            marginTop: 16,
            borderTop: `1px solid ${cad.border}`,
          }}
        >
          <span
            style={{
              ...tabularNums,
              fontSize: 14,
              letterSpacing: letterSpacing.wide,
              color: cad.textSecondary,
              fontWeight: fontWeight.semibold,
            }}
          >
            ROLES AUTORIZADOS
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            {ROLES.map((role) => {
              const allowed = tool.allowedRoles.includes(role);
              const c = ROLE_PILL_COLOR[role];
              return (
                <span
                  key={role}
                  style={{
                    ...tabularNums,
                    fontSize: 14,
                    fontWeight: allowed ? fontWeight.bold : fontWeight.regular,
                    padding: "3px 9px",
                    borderRadius: 5,
                    border: `1px solid ${allowed ? withAlpha(c, 0.7) : withAlpha(cad.border, 0.6)}`,
                    backgroundColor: allowed ? withAlpha(c, 0.12) : "transparent",
                    color: allowed ? c : withAlpha(cad.textSecondary, 0.38),
                  }}
                >
                  {role}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const topRow = MCP_TOOLS.slice(0, 3);
  const bottomRow = MCP_TOOLS.slice(3, 5);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, width: "100%", height: "100%", ...style }}>
      <div style={{ display: "flex", gap: 24, flex: 1, minHeight: 0 }}>
        {topRow.map((t, idx) => renderCard(t, idx))}
      </div>
      <div style={{ display: "flex", gap: 24, flex: 1, minHeight: 0 }}>
        {bottomRow.map((t, idx) => renderCard(t, idx + 3))}
      </div>
    </div>
  );
};
