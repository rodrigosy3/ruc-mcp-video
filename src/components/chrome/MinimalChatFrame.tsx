import type { CSSProperties, ReactNode } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { MCP_TOOLS, RBAC_MATRIX, type RoleName } from "../../data/fixtures";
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
import { StatusBadge, type BadgeStatus } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";

export interface ChatJsonRpcAttachment {
  /** Cabecera compacta del bloque colapsable (ej. `tools/call · get_ruc`). */
  readonly summary: string;
  /** Payload JSON-RPC completo mostrado al expandir. */
  readonly payload: unknown;
  /** Claves resaltadas dentro del visor JSON. */
  readonly highlightKeys?: readonly string[];
  /** Estado inicial colapsado (`false` = expandido desde que aparece). */
  readonly defaultCollapsed?: boolean;
  /** Segundo local opcional en que la tarjeta se expande automáticamente. */
  readonly expandAtSec?: number;
  /** Segundo local opcional en que la tarjeta se colapsa para ceder espacio. */
  readonly collapseAtSec?: number;
  /** Marca visual de error MCP (`isError: true` / `FORBIDDEN`). */
  readonly isError?: boolean;
}

export interface ChatMessageItem {
  readonly id: string;
  readonly sender: "user" | "assistant";
  readonly text: string;
  /** Segundo local en que entra la burbuja (`0` por defecto). */
  readonly appearAtSec?: number;
  /** Segundo local opcional en que sale (para rotar turnos por rol sin saturar). */
  readonly hideAtSec?: number;
  /** Estado técnico opcional en la esquina de la respuesta. */
  readonly status?: BadgeStatus;
  /** Tarjeta JSON-RPC colapsable asociada al turno. */
  readonly jsonRpc?: ChatJsonRpcAttachment;
}

export interface RoleSwitch {
  readonly atSec: number;
  readonly role: RoleName;
}

export interface MinimalChatFrameProps {
  /** Rol activo fijo o inicial (`viewer` | `operator` | `admin`). */
  readonly activeRole?: RoleName;
  /** Agenda opcional de cambios de rol por segundo local (Escena 4). */
  readonly roleSchedule?: readonly RoleSwitch[];
  /** Muestra la tira compacta `tools/list` filtrada según el rol activo. */
  readonly showToolsStrip?: boolean;
  /** Lista de mensajes visibles/animados en la conversación. */
  readonly messages?: readonly ChatMessageItem[];
  readonly title?: string;
  readonly endpointLabel?: string;
  readonly delaySec?: number;
  readonly footer?: ReactNode;
  readonly style?: CSSProperties;
}

const ROLE_COLORS: Record<RoleName, string> = {
  viewer: semantic.mcp,
  operator: semantic.allowed,
  admin: laser.main,
};

const resolveActiveRole = (
  frame: number,
  fps: number,
  initial: RoleName,
  schedule: readonly RoleSwitch[],
): { readonly role: RoleName; readonly sinceSwitchFrames: number } => {
  let role = initial;
  let sinceSwitchFrames = Number.POSITIVE_INFINITY;
  for (const item of schedule) {
    const switchFrame = sec(item.atSec, fps);
    if (frame >= switchFrame) {
      role = item.role;
      sinceSwitchFrames = frame - switchFrame;
    }
  }
  return { role, sinceSwitchFrames };
};

const computeExpansion = (
  frame: number,
  fps: number,
  attachment: ChatJsonRpcAttachment,
): number => {
  const animFrames = Math.max(1, sec(0.32, fps));
  let open = attachment.defaultCollapsed ? 0 : 1;

  if (attachment.expandAtSec !== undefined) {
    const expandStart = sec(attachment.expandAtSec, fps);
    const expandP = clampInterpolate(frame, [expandStart, expandStart + animFrames], [0, 1], EASE.out);
    open = attachment.defaultCollapsed ? expandP : Math.max(open, expandP);
  }

  if (attachment.collapseAtSec !== undefined) {
    const collapseStart = sec(attachment.collapseAtSec, fps);
    if (frame >= collapseStart) {
      const collapseP = clampInterpolate(frame, [collapseStart, collapseStart + animFrames], [1, 0], EASE.inOut);
      open = Math.min(open, collapseP);
    }
  }

  return open;
};

/**
 * Marco minimalista de cliente MCP / ChatGPT:
 * burbujas limpias de prompt/respuesta, badge de rol activo, tira `tools/list`
 * y tarjeta JSON-RPC colapsable sin clutter de navegador web.
 */
export const MinimalChatFrame: React.FC<MinimalChatFrameProps> = ({
  activeRole = "viewer",
  roleSchedule = [],
  showToolsStrip = true,
  messages = [],
  title = "Cliente MCP · ChatGPT",
  endpointLabel = "POST /mcp",
  delaySec = 0,
  footer,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = springIn({ frame, fps, delaySec, preset: "soft" });

  const { role, sinceSwitchFrames } = resolveActiveRole(frame, fps, activeRole, roleSchedule);
  const roleColor = ROLE_COLORS[role];
  const rolePop = Number.isFinite(sinceSwitchFrames)
    ? clampInterpolate(sinceSwitchFrames, [0, sec(0.45, fps)], [1, 0], EASE.out)
    : 0;

  const authorizedTools = RBAC_MATRIX[role];
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.2);

  return (
    <div
      style={{
        position: "relative",
        flex: 1,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: cad.surface,
        border: `1px solid ${cad.border}`,
        borderRadius: radius.lg,
        boxShadow: shadows.elevation2,
        overflow: "hidden",
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        opacity: enter,
        translate: `${lerp(-40, 0, enter)}px 0px`,
        ...style,
      }}
    >
      {/* Cabecera minimalista + badge de rol activo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "14px 20px",
          borderBottom: `1px solid ${cad.border}`,
          backgroundColor: withAlpha(cad.background, 0.55),
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 999,
            backgroundColor: semantic.mcp,
            boxShadow: `0 0 ${Math.round(6 + 8 * pulse)}px ${withAlpha(semantic.mcp, 0.75)}`,
            flexShrink: 0,
          }}
        />
        <span style={{ fontSize: fontSize.label - 2, fontWeight: fontWeight.semibold }}>{title}</span>
        <span
          style={{
            ...tabularNums,
            fontSize: fontSize.micro - 2,
            color: semantic.mcp,
            padding: "3px 8px",
            borderRadius: 5,
            border: `1px solid ${withAlpha(semantic.mcp, 0.45)}`,
          }}
        >
          {endpointLabel}
        </span>

        <span style={{ flex: 1 }} />

        {/* Badge de rol activo */}
        <div
          style={{
            ...tabularNums,
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "5px 12px",
            borderRadius: radius.pill,
            border: `1.5px solid ${roleColor}`,
            backgroundColor: withAlpha(roleColor, 0.14 + 0.14 * rolePop),
            color: roleColor,
            fontSize: fontSize.micro,
            fontWeight: fontWeight.bold,
            scale: lerp(1, 1.08, rolePop),
            boxShadow: rolePop > 0 ? `0 0 18px ${withAlpha(roleColor, 0.55 * rolePop)}` : "none",
          }}
        >
          <span style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: roleColor }} />
          <span>rol: {role}</span>
        </div>
      </div>

      {/* Tira compacta tools/list (Capa 1 RBAC) */}
      {showToolsStrip ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
            padding: "10px 20px",
            borderBottom: `1px solid ${cad.border}`,
            backgroundColor: withAlpha(cad.background, 0.32),
          }}
        >
          <span
            style={{
              ...tabularNums,
              fontSize: 15,
              fontWeight: fontWeight.bold,
              letterSpacing: letterSpacing.wide,
              color: cad.textSecondary,
              marginRight: 4,
            }}
          >
            tools/list ({authorizedTools.length}/{MCP_TOOLS.length}):
          </span>
          {MCP_TOOLS.map((tool) => {
            const enabled = authorizedTools.includes(tool.name);
            const chipColor = !enabled
              ? cad.textSecondary
              : tool.destructiveHint
                ? semantic.denied
                : tool.readOnlyHint
                  ? semantic.mcp
                  : semantic.allowed;
            return (
              <span
                key={tool.name}
                style={{
                  ...tabularNums,
                  fontSize: 14,
                  fontWeight: enabled ? fontWeight.semibold : fontWeight.regular,
                  padding: "3px 9px",
                  borderRadius: 5,
                  border: `1px solid ${enabled ? withAlpha(chipColor, 0.65) : withAlpha(cad.border, 0.65)}`,
                  backgroundColor: enabled ? withAlpha(chipColor, 0.1) : "transparent",
                  color: enabled ? chipColor : withAlpha(cad.textSecondary, 0.45),
                  textDecoration: enabled ? "none" : "line-through",
                }}
              >
                {tool.name}
              </span>
            );
          })}
        </div>
      ) : null}

      {/* Flujo de burbujas */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          padding: "18px 20px",
          overflow: "hidden",
        }}
      >
        {messages.map((msg) => {
          const appearSec = msg.appearAtSec ?? 0;
          const appearFrame = sec(appearSec, fps);
          if (frame < appearFrame) return null;

          if (msg.hideAtSec !== undefined && frame >= sec(msg.hideAtSec, fps)) {
            return null;
          }

          const msgIn = springIn({ frame, fps, delaySec: appearSec, preset: "gentle" });
          const fadeOut =
            msg.hideAtSec !== undefined
              ? clampInterpolate(
                  frame,
                  [sec(msg.hideAtSec, fps) - sec(0.22, fps), sec(msg.hideAtSec, fps)],
                  [1, 0],
                  EASE.in,
                )
              : 1;

          const isUser = msg.sender === "user";
          const bubbleBorder = isUser
            ? withAlpha(roleColor, 0.55)
            : msg.jsonRpc?.isError
              ? withAlpha(semantic.denied, 0.65)
              : cad.border;
          const bubbleBg = isUser ? withAlpha(roleColor, 0.1) : withAlpha(cad.background, 0.65);

          const open = msg.jsonRpc ? computeExpansion(frame, fps, msg.jsonRpc) : 0;
          const jsonLinesCount = msg.jsonRpc ? JSON.stringify(msg.jsonRpc.payload, null, 2).split("\n").length : 0;
          const estimatedJsonHeight = jsonLinesCount * 28 + 20;

          return (
            <div
              key={msg.id}
              style={{
                alignSelf: isUser ? "flex-end" : "stretch",
                maxWidth: isUser ? "88%" : "100%",
                display: "flex",
                flexDirection: "column",
                gap: 8,
                padding: "12px 16px",
                borderRadius: radius.md,
                border: `1px solid ${bubbleBorder}`,
                backgroundColor: bubbleBg,
                opacity: Math.min(1, msgIn * 1.35) * fadeOut,
                translate: `0px ${lerp(18, 0, msgIn)}px`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <span
                  style={{
                    ...tabularNums,
                    fontSize: 14,
                    fontWeight: fontWeight.bold,
                    letterSpacing: letterSpacing.wide,
                    color: isUser ? roleColor : cad.textSecondary,
                  }}
                >
                  {isUser ? `TÚ (${role})` : "RESPUESTA MCP"}
                </span>
                {msg.status ? <StatusBadge status={msg.status} size="sm" delaySec={appearSec + 0.12} /> : null}
              </div>

              <div
                style={{
                  fontSize: 21,
                  lineHeight: 1.32,
                  color: cad.textPrimary,
                  fontWeight: isUser ? fontWeight.medium : fontWeight.regular,
                }}
              >
                {msg.text}
              </div>

              {/* Tarjeta JSON-RPC colapsable */}
              {msg.jsonRpc ? (
                <div
                  style={{
                    marginTop: 4,
                    borderRadius: radius.sm,
                    border: `1px solid ${
                      msg.jsonRpc.isError ? withAlpha(semantic.denied, 0.55) : withAlpha(semantic.mcp, 0.45)
                    }`,
                    backgroundColor: withAlpha(cad.background, 0.9),
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "7px 12px",
                      borderBottom:
                        open > 0.05 ? `1px solid ${withAlpha(cad.border, 0.8 * open)}` : "1px solid transparent",
                    }}
                  >
                    <span
                      style={{
                        ...tabularNums,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 15,
                        fontWeight: fontWeight.semibold,
                        color: msg.jsonRpc.isError ? semantic.denied : semantic.mcp,
                      }}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          rotate: `${lerp(0, 90, open)}deg`,
                        }}
                      >
                        ▸
                      </span>
                      <span>JSON-RPC · {msg.jsonRpc.summary}</span>
                    </span>
                    <span style={{ ...tabularNums, fontSize: 13, color: cad.textSecondary }}>
                      {open > 0.5 ? "2.0" : "colapsado"}
                    </span>
                  </div>

                  {open > 0.01 ? (
                    <div
                      style={{
                        maxHeight: open >= 0.99 ? "none" : Math.max(1, Math.round((estimatedJsonHeight + 48) * open)),
                        opacity: open,
                        overflow: "hidden",
                        padding: `${Math.round(8 * open)}px 8px`,
                      }}
                    >
                      <JsonPayloadCard
                        bare
                        data={msg.jsonRpc.payload}
                        highlightKeys={msg.jsonRpc.highlightKeys}
                        highlightFromSec={appearSec + 0.2}
                        accentColor={msg.jsonRpc.isError ? semantic.denied : laser.main}
                        fontSize={17}
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {footer ? (
        <div
          style={{
            padding: "10px 20px",
            borderTop: `1px solid ${cad.border}`,
            backgroundColor: withAlpha(cad.background, 0.45),
          }}
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
};
