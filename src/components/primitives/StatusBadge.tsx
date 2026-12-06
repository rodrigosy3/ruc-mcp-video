import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { form, semantic, tabularNums, withAlpha } from "../../theme/tokens";
import { clampInterpolate, lerp, oscillate, springIn } from "./motion";

/** Literales técnicos soportados (fieles a `ruc-mcp-demo`). */
export type BadgeStatus =
  | "ALLOWED"
  | "DENIED"
  | "ERROR"
  | "FORBIDDEN"
  | "CONFLICT_EXISTS"
  | "VALIDATION_ERROR"
  | "VALID"
  | "ACTIVO"
  | "200"
  | "201"
  | "302"
  | "401"
  | "422"
  | "read_only_hint"
  | "destructive_hint"
  | "MCP";

const BADGE_COLORS: Record<BadgeStatus, string> = {
  ALLOWED: semantic.allowed,
  VALID: semantic.allowed,
  ACTIVO: semantic.allowed,
  "200": semantic.allowed,
  "201": semantic.allowed,
  "302": semantic.mcp,
  DENIED: semantic.denied,
  FORBIDDEN: semantic.denied,
  VALIDATION_ERROR: semantic.denied,
  "401": semantic.denied,
  "422": semantic.denied,
  destructive_hint: semantic.denied,
  ERROR: semantic.warning,
  CONFLICT_EXISTS: semantic.warning,
  read_only_hint: semantic.mcp,
  MCP: semantic.mcp,
};

const DEFAULT_LABELS: Partial<Record<BadgeStatus, string>> = {
  "200": "200 OK",
  "201": "201 Created",
  "302": "302 Found",
  "401": "401 Unauthorized",
  "422": "422 VALIDATION_ERROR",
};

const SIZES = {
  sm: { fontSize: 16, padding: "3px 10px", dot: 6 },
  md: { fontSize: 20, padding: "5px 14px", dot: 8 },
  lg: { fontSize: 28, padding: "8px 20px", dot: 10 },
} as const;

export const getBadgeColor = (status: BadgeStatus): string => BADGE_COLORS[status];

export interface StatusBadgeProps {
  readonly status: BadgeStatus;
  /** Sobrescribe el texto visible (por defecto, el literal técnico). */
  readonly label?: string;
  readonly size?: keyof typeof SIZES;
  readonly tone?: "dark" | "light";
  /** Momento de aparición (s) con pop `spring()`. */
  readonly delaySec?: number;
  /** Pulso continuo del halo (para estados recién emitidos). */
  readonly pulse?: boolean;
  readonly showDot?: boolean;
  readonly style?: CSSProperties;
}

/** Etiqueta monoespaciada de alto contraste para estados técnicos. */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  size = "md",
  tone = "dark",
  delaySec = 0,
  pulse = false,
  showDot = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = springIn({ frame, fps, delaySec, preset: "snappy" });
  const color = BADGE_COLORS[status];
  const s = SIZES[size];
  const isLight = tone === "light";
  const glowAlpha = pulse ? 0.25 + 0.2 * (0.5 + 0.5 * oscillate(frame, fps, 1.4)) : 0;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: s.dot,
        padding: s.padding,
        borderRadius: 6,
        border: `1.5px solid ${color}`,
        backgroundColor: withAlpha(color, isLight ? 0.16 : 0.12),
        color: isLight ? form.text : color,
        fontSize: s.fontSize,
        fontWeight: 700,
        lineHeight: 1.1,
        whiteSpace: "nowrap",
        boxShadow: glowAlpha > 0 ? `0 0 18px ${withAlpha(color, glowAlpha)}` : "none",
        opacity: clampInterpolate(p, [0, 0.4], [0, 1]),
        scale: lerp(0.6, 1, p),
        ...tabularNums,
        ...style,
      }}
    >
      {showDot ? (
        <span style={{ width: s.dot, height: s.dot, borderRadius: 999, backgroundColor: color, flexShrink: 0 }} />
      ) : null}
      {label ?? DEFAULT_LABELS[status] ?? status}
    </span>
  );
};
