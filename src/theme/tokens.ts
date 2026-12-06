/**
 * Tokens visuales de `ruc-mcp-video` (AGENTS.md §4).
 *
 * Paleta inmutable: lienzo CAD oscuro + láser narrativo `#FF4D2D` + estados semánticos
 * heredados de `ruc-mcp-demo` + cortes claros `FORM 01` / `FORM 02`.
 */
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import type { CSSProperties } from "react";

// ---------------------------------------------------------------------------
// Fuentes fijadas con @remotion/google-fonts (idénticas entre máquinas).
// `loadFont` bloquea el render hasta que la fuente está lista (delayRender interno).
// El subset `latin` cubre los acentos del español (á é í ó ú ñ ¿ ¡).
// ---------------------------------------------------------------------------

const inter = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const jetBrainsMono = loadJetBrainsMono("normal", {
  weights: ["400", "500", "700"],
  subsets: ["latin"],
});

// ---------------------------------------------------------------------------
// Color
// ---------------------------------------------------------------------------

/** Modo oscuro CAD (lienzo base de todas las escenas). */
export const cad = {
  background: "#0B0E14",
  surface: "#131822",
  border: "#252D3D",
  gridLine: "#1A2030",
  gridLineStrong: "#222A3B",
  textPrimary: "#E6EDF3",
  textSecondary: "#8B949E",
} as const;

/** Acento de flujo / láser narrativo. */
export const laser = {
  main: "#FF4D2D",
} as const;

/** Estados semánticos heredados de `ruc-mcp-demo`. */
export const semantic = {
  mcp: "#4C8DFF",
  allowed: "#56D364",
  denied: "#FF7B72",
  warning: "#E3B341",
} as const;

/** Cortes de alto contraste `FORM 01` / `FORM 02`. */
export const form = {
  background: "#F4F3EE",
  text: "#111418",
  border: "#111418",
  muted: "#D5D2C8",
  accent: laser.main,
  borderWidth: 1.5,
} as const;

export const colors = { cad, laser, semantic, form } as const;

/** Literales técnicos reales mapeados a su color semántico. */
export const statusColors = {
  ALLOWED: semantic.allowed,
  ACTIVO: semantic.allowed,
  VALID: semantic.allowed,
  DENIED: semantic.denied,
  FORBIDDEN: semantic.denied,
  UNAUTHORIZED: semantic.denied,
  VALIDATION_ERROR: semantic.denied,
  ERROR: semantic.warning,
  CONFLICT_EXISTS: semantic.warning,
  CONFIRM: semantic.warning,
  MCP: semantic.mcp,
} as const;

export type StatusTone = keyof typeof statusColors;

/** Aplica opacidad a un color `#RRGGBB` devolviendo `rgba(...)` (puro, determinístico). */
export const withAlpha = (hex: string, alpha: number): string => {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const a = Math.min(Math.max(alpha, 0), 1);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

// ---------------------------------------------------------------------------
// Superficies según modo (para que el HUD/subtítulos adapten contraste)
// ---------------------------------------------------------------------------

export interface SurfaceTheme {
  readonly background: string;
  readonly surface: string;
  readonly border: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly accent: string;
}

export const darkSurface: SurfaceTheme = {
  background: cad.background,
  surface: cad.surface,
  border: cad.border,
  textPrimary: cad.textPrimary,
  textSecondary: cad.textSecondary,
  accent: laser.main,
};

export const lightFormSurface: SurfaceTheme = {
  background: form.background,
  surface: form.background,
  border: form.border,
  textPrimary: form.text,
  textSecondary: withAlpha(form.text, 0.62),
  accent: form.accent,
};

export const getSurfaceTheme = (isLightForm: boolean): SurfaceTheme =>
  isLightForm ? lightFormSurface : darkSurface;

// ---------------------------------------------------------------------------
// Tipografía
// ---------------------------------------------------------------------------

export const fonts = {
  /** Sans-serif geométrica/técnica para títulos y subtítulos. */
  sans: `${inter.fontFamily}, "Segoe UI", "Helvetica Neue", Arial, sans-serif`,
  /** Monoespaciada para RUCs, JSON-RPC, JWTs, rutas y contadores. */
  mono: `${jetBrainsMono.fontFamily}, "Cascadia Code", Consolas, Menlo, monospace`,
} as const;

/** Escala tipográfica en px para un lienzo 1920x1080. */
export const fontSize = {
  display: 120,
  headline: 88,
  title: 64,
  subtitle: 48,
  body: 40,
  caption: 34,
  label: 28,
  code: 28,
  hud: 22,
  micro: 18,
} as const;

export const fontWeight = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  heavy: 800,
} as const;

export const lineHeight = {
  tight: 1.08,
  snug: 1.25,
  normal: 1.4,
  code: 1.55,
} as const;

export const letterSpacing = {
  tight: "-0.02em",
  normal: "0em",
  wide: "0.06em",
  hud: "0.14em",
} as const;

/** Estilo obligatorio para cifras técnicas (RUC, JSON-RPC, JWT, rutas, KPIs). */
export const tabularNums: CSSProperties = {
  fontFamily: fonts.mono,
  fontVariantNumeric: "tabular-nums",
  fontFeatureSettings: '"tnum" 1, "zero" 1',
};

/** Combina `tabularNums` con estilos adicionales. */
export const monoText = (style: CSSProperties = {}): CSSProperties => ({
  ...tabularNums,
  ...style,
});

// ---------------------------------------------------------------------------
// Geometría, espaciado y layout
// ---------------------------------------------------------------------------

/** Radios estrictos (estética CAD: esquinas contenidas). */
export const radius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  pill: 999,
} as const;

export const borderWidth = {
  hairline: 1,
  form: form.borderWidth,
  strong: 2,
  laser: 3,
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

/** Marco global persistente (docs/storyboards.md §2). */
export const layout = {
  width: 1920,
  height: 1080,
  hudHeight: 54,
  subtitleHeight: 96,
  sideMargin: 50,
  /** Área segura de escena: 1820 x 870 entre HUD y subtítulos. */
  safeArea: { x: 50, y: 84, width: 1820, height: 870 },
  /** Split de la Escena 4 (chat 42% / dashboard 58%). */
  splitWorkspace: { left: 0.42, right: 0.58 },
} as const;

// ---------------------------------------------------------------------------
// Profundidad y resplandores
// ---------------------------------------------------------------------------

export const shadows = {
  elevation1: `0 1px 0 ${withAlpha("#FFFFFF", 0.03)} inset, 0 8px 24px ${withAlpha("#000000", 0.35)}`,
  elevation2: `0 1px 0 ${withAlpha("#FFFFFF", 0.04)} inset, 0 18px 48px ${withAlpha("#000000", 0.45)}`,
  formFlat: "none",
} as const;

/** Genera un halo SVG/CSS para un color dado (intensidad 0..1). */
export const glow = (color: string, intensity: number = 1): string =>
  `0 0 ${Math.round(12 * intensity)}px ${withAlpha(color, 0.55 * intensity)}, 0 0 ${Math.round(
    32 * intensity,
  )}px ${withAlpha(color, 0.25 * intensity)}`;

/** Opacidad de líneas inactivas en `CodeBlock` (AGENTS.md §4.B.2). */
export const INACTIVE_CODE_LINE_OPACITY = 0.35;

/** Tiempo máximo (s) que un bloque visual puede permanecer congelado. */
export const MAX_STATIC_HOLD_SEC = 2.0;

export const tokens = {
  colors,
  statusColors,
  fonts,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  radius,
  borderWidth,
  spacing,
  layout,
  shadows,
} as const;
