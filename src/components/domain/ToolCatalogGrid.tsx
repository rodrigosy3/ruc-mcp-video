import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { MCP_TOOLS, ROLES, type McpToolFixture, type RoleName } from "../../data/fixtures";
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
import { StatusBadge } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";

export interface ToolCatalogGridProps {
  /** Inicio de aparición escalonada (s locales del bloque 2.3). */
  readonly startSec?: number;
  /** Foco en `get_ruc` y `search_rucs` ("dos de solo lectura"). */
  readonly focusReadOnlyAtSec?: number;
  /** Foco en `create_ruc` y `update_ruc` ("dos de escritura"). */
  readonly focusWriteAtSec?: number;
  /** Foco en `delete_ruc` ("y una destructiva marcada en rojo"). */
  readonly focusDeleteAtSec?: number;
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

/**
 * Grilla minimalista de las 5 herramientas MCP (`app/mcp/server.py`) sincronizada
 * con las tres menciones de la locución: lectura -> escritura -> destructiva.
 */
export const ToolCatalogGrid: React.FC<ToolCatalogGridProps> = ({
  startSec = 0.2,
  focusReadOnlyAtSec = 3.0,
  focusWriteAtSec = 6.35,
  focusDeleteAtSec = 9.6,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const readP = clampInterpolate(
    frame,
    [sec(focusReadOnlyAtSec, fps), sec(focusReadOnlyAtSec + 0.35, fps)],
    [0, 1],
    EASE.out,
  );
  const writeP = clampInterpolate(
    frame,
    [sec(focusWriteAtSec, fps), sec(focusWriteAtSec + 0.35, fps)],
    [0, 1],
    EASE.out,
  );
  const deleteP = clampInterpolate(
    frame,
    [sec(focusDeleteAtSec, fps), sec(focusDeleteAtSec + 0.35, fps)],
    [0, 1],
    EASE.out,
  );

  const breathe = 0.5 + 0.5 * oscillate(frame, fps, 2.4);

  const renderCard = (tool: McpToolFixture, index: number) => {
    const delay = startSec + index * 0.18;
    const enter = springIn({ frame, fps, delaySec: delay, preset: "gentle" });
    const accent = toolAccent(tool);

    const isRead = tool.readOnlyHint;
    const isDelete = tool.destructiveHint;
    const isWrite = !isRead && !isDelete;

    let highlightedNow = false;
    let spotlight = 1;

    if (deleteP > 0.05) {
      highlightedNow = isDelete;
      spotlight = isDelete ? 1 : lerp(1, 0.45, deleteP);
    } else if (writeP > 0.05) {
      highlightedNow = isWrite;
      spotlight = isWrite ? 1 : lerp(1, 0.48, writeP);
    } else if (readP > 0.05) {
      highlightedNow = isRead;
      spotlight = isRead ? 1 : lerp(1, 0.48, readP);
    }

    return (
      <div
        key={tool.name}
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "28px 30px",
          backgroundColor: cad.surface,
          borderRadius: radius.lg,
          border: `1.5px solid ${highlightedNow ? accent : cad.border}`,
          boxShadow: highlightedNow
            ? `${shadows.elevation2}, 0 0 ${Math.round(20 + 12 * breathe)}px ${withAlpha(accent, 0.3)}`
            : shadows.elevation1,
          opacity: Math.min(1, enter * 1.35) * spotlight,
          translate: `0px ${lerp(26, 0, enter)}px`,
          scale: lerp(0.97, highlightedNow ? 1.015 : 1, enter),
          fontFamily: fonts.sans,
          overflow: "hidden",
        }}
      >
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

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <span
              style={{
                ...tabularNums,
                fontSize: 34,
                fontWeight: fontWeight.bold,
                color: cad.textPrimary,
              }}
            >
              {tool.name}
            </span>

            {tool.readOnlyHint ? (
              <StatusBadge status="read_only_hint" size="sm" delaySec={delay + 0.12} pulse={highlightedNow} />
            ) : tool.destructiveHint ? (
              <StatusBadge status="destructive_hint" size="sm" delaySec={delay + 0.12} pulse={highlightedNow} />
            ) : null}
          </div>

          <div style={{ fontSize: 24, fontWeight: fontWeight.regular, color: cad.textSecondary }}>
            {tool.description}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, paddingTop: 14, borderTop: `1px solid ${cad.border}` }}>
          {ROLES.filter((r) => tool.allowedRoles.includes(r)).map((role) => {
            const c = ROLE_PILL_COLOR[role];
            return (
              <span
                key={role}
                style={{
                  ...tabularNums,
                  fontSize: 15,
                  fontWeight: fontWeight.bold,
                  padding: "4px 10px",
                  borderRadius: 5,
                  border: `1px solid ${withAlpha(c, 0.65)}`,
                  backgroundColor: withAlpha(c, 0.12),
                  color: c,
                }}
              >
                {role}
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  const topRow = MCP_TOOLS.slice(0, 2);
  const bottomRow = MCP_TOOLS.slice(2, 5);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, width: "100%", height: "100%", ...style }}>
      <div style={{ display: "flex", gap: 24, flex: 1, minHeight: 0 }}>
        {topRow.map((t, idx) => renderCard(t, idx))}
      </div>
      <div style={{ display: "flex", gap: 24, flex: 1, minHeight: 0 }}>
        {bottomRow.map((t, idx) => renderCard(t, idx + 2))}
      </div>
    </div>
  );
};
