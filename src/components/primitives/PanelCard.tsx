import type { CSSProperties, ReactNode } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  cad,
  fontSize,
  fontWeight,
  fonts,
  form,
  laser,
  letterSpacing,
  radius,
  shadows,
  spacing,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { lerp, springIn, type SpringPreset } from "./motion";

export interface PanelCardProps {
  /** Título del encabezado técnico. */
  readonly title?: string;
  /** Etiqueta monoespaciada sobre el título (ruta de archivo, endpoint, etc.). */
  readonly eyebrow?: string;
  /** Contenido alineado a la derecha del encabezado (badges, contadores). */
  readonly headerRight?: ReactNode;
  /** Color de la línea de acento superior y del punto del encabezado. */
  readonly accentColor?: string;
  readonly tone?: "dark" | "light";
  readonly delaySec?: number;
  readonly enter?: "rise" | "scale" | "slide-left" | "slide-right" | "none";
  readonly springPreset?: SpringPreset;
  /** Resalta la tarjeta (borde de acento + halo) — p. ej. cuando el láser llega a ella. */
  readonly active?: boolean;
  readonly padding?: number;
  readonly style?: CSSProperties;
  readonly bodyStyle?: CSSProperties;
  readonly children?: ReactNode;
}

/**
 * Tarjeta `#131822` con borde `#252D3D`, sombra de elevación, encabezado técnico
 * opcional y entrada controlada por `spring()`.
 */
export const PanelCard: React.FC<PanelCardProps> = ({
  title,
  eyebrow,
  headerRight,
  accentColor = laser.main,
  tone = "dark",
  delaySec = 0,
  enter = "rise",
  springPreset = "gentle",
  active = false,
  padding = spacing.xl,
  style,
  bodyStyle,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter === "none" ? 1 : springIn({ frame, fps, delaySec, preset: springPreset });

  const isLight = tone === "light";
  const background = isLight ? withAlpha(form.background, 0.54) : cad.surface;
  const borderColor = active ? accentColor : isLight ? form.border : cad.border;
  const textPrimary = isLight ? form.text : cad.textPrimary;
  const textSecondary = isLight ? withAlpha(form.text, 0.6) : cad.textSecondary;

  const translate =
    enter === "rise"
      ? `0px ${lerp(28, 0, p)}px`
      : enter === "slide-left"
        ? `${lerp(-48, 0, p)}px 0px`
        : enter === "slide-right"
          ? `${lerp(48, 0, p)}px 0px`
          : "0px 0px";
  const scale = enter === "scale" ? lerp(0.94, 1, p) : enter === "rise" ? lerp(0.985, 1, p) : 1;

  const hasHeader = Boolean(title || eyebrow || headerRight);

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        backgroundColor: background,
        border: `${isLight ? form.borderWidth : 1}px solid ${borderColor}`,
        borderRadius: isLight ? radius.none : radius.lg,
        boxShadow: isLight
          ? shadows.formFlat
          : active
            ? `${shadows.elevation2}, 0 0 28px ${withAlpha(accentColor, 0.28)}`
            : shadows.elevation1,
        overflow: "hidden",
        opacity: Math.min(1, p * 1.4),
        translate,
        scale,
        color: textPrimary,
        fontFamily: fonts.sans,
        ...style,
      }}
    >
      {/* Línea de acento superior que se dibuja con la entrada */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 2,
          width: `${p * 100}%`,
          backgroundColor: accentColor,
          opacity: isLight ? 1 : 0.85,
        }}
      />

      {hasHeader ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: spacing.md,
            padding: `${spacing.md}px ${padding}px`,
            borderBottom: `1px solid ${isLight ? withAlpha(form.border, 0.35) : cad.border}`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            {eyebrow ? (
              <div
                style={{
                  ...tabularNums,
                  fontSize: fontSize.micro,
                  color: textSecondary,
                  letterSpacing: letterSpacing.wide,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                <span style={{ color: accentColor }}>● </span>
                {eyebrow}
              </div>
            ) : null}
            {title ? (
              <div style={{ fontSize: fontSize.label, fontWeight: fontWeight.semibold, lineHeight: 1.2 }}>{title}</div>
            ) : null}
          </div>
          {headerRight ? <div style={{ display: "flex", gap: spacing.xs, flexShrink: 0 }}>{headerRight}</div> : null}
        </div>
      ) : null}

      <div style={{ position: "relative", flex: 1, padding, minHeight: 0, ...bodyStyle }}>{children}</div>
    </div>
  );
};
