import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  cad,
  fontSize,
  fontWeight,
  fonts,
  form,
  layout,
  letterSpacing,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { clampInterpolate, EASE, lerp, springIn } from "./motion";

export interface FormCutLayoutProps {
  readonly formLabel: "FORM 01" | "FORM 02";
  /** Título editorial del corte (arriba a la izquierda dentro del marco). */
  readonly title?: string;
  /** Línea superior monoespaciada sobre el título. */
  readonly kicker?: string;
  /** Texto del cajetín técnico inferior derecho. */
  readonly sheetNote?: string;
  readonly delaySec?: number;
  readonly contentStyle?: CSSProperties;
  readonly children?: ReactNode;
}

const FRAME_INSET = 0;
const CORNER = 22;

/**
 * Plantilla editorial de alto contraste claro (`#F4F3EE`, bordes `#111418`, acento láser)
 * para los cortes `FORM 01` / `FORM 02`. El marco vive dentro del área segura, dejando
 * libres los 54 px del `SectionHud` y los 96 px del `SubtitleOverlay`.
 */
export const FormCutLayout: React.FC<FormCutLayoutProps> = ({
  formLabel,
  title,
  kicker,
  sheetNote = "ruc-mcp-video · ESC 1:1 · 1920×1080",
  delaySec = 0,
  contentStyle,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { x, y, width, height } = layout.safeArea;

  // Transición suave de entrada y salida sobre el lienzo oscuro CAD para evitar deslumbramiento brusco.
  const fadeInFrames = Math.round(0.32 * fps);
  const fadeOutFrames = Math.round(0.28 * fps);
  const enterAlpha = clampInterpolate(frame, [0, fadeInFrames], [0, 1], EASE.inOut);
  const exitAlpha = clampInterpolate(
    frame,
    [Math.max(fadeInFrames + 1, durationInFrames - fadeOutFrames), durationInFrames],
    [1, 0],
    EASE.inOut,
  );
  const sheetOpacity = Math.min(enterAlpha, exitAlpha);

  const draw = springIn({ frame, fps, delaySec, preset: "soft", durationSec: 0.9 });
  const label = springIn({ frame, fps, delaySec: delaySec + 0.25, preset: "gentle" });
  const head = springIn({ frame, fps, delaySec: delaySec + 0.15, preset: "soft" });
  const perimeter = 2 * (width + height);
  const grid = 24;
  const tick = clampInterpolate(draw, [0.6, 1], [0, 1], EASE.out);

  return (
    <AbsoluteFill style={{ backgroundColor: cad.background }}>
      <AbsoluteFill
        style={{
          backgroundColor: form.background,
          color: form.text,
          fontFamily: fonts.sans,
          opacity: sheetOpacity,
        }}
      >
        {/* Viñeta cálida de papel técnico que suaviza el contraste periférico */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 48%, transparent 42%, ${withAlpha(form.muted, 0.42)} 100%)`,
            pointerEvents: "none",
          }}
        />

        {/* Cuadrícula CAD técnica claramente legible bajo tarjetas semitransparentes */}
        <AbsoluteFill
          style={{
            backgroundImage: [
              `linear-gradient(to right, ${withAlpha(form.border, 0.14)} 1px, transparent 1px)`,
              `linear-gradient(to bottom, ${withAlpha(form.border, 0.14)} 1px, transparent 1px)`,
              `linear-gradient(to right, ${withAlpha(form.border, 0.065)} 1px, transparent 1px)`,
              `linear-gradient(to bottom, ${withAlpha(form.border, 0.065)} 1px, transparent 1px)`,
            ].join(", "),
            backgroundSize: `${grid * 5}px ${grid * 5}px, ${grid * 5}px ${grid * 5}px, ${grid}px ${grid}px, ${grid}px ${grid}px`,
            backgroundPosition: `${x}px ${y}px`,
          }}
        />

      {/* Marco que se dibuja */}
      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}
      >
        <rect
          x={x + FRAME_INSET}
          y={y + FRAME_INSET}
          width={width - FRAME_INSET * 2}
          height={height - FRAME_INSET * 2}
          fill="none"
          stroke={form.border}
          strokeWidth={form.borderWidth}
          strokeDasharray={perimeter}
          strokeDashoffset={perimeter * (1 - draw)}
        />
        {/* Marcas de registro en esquinas */}
        {[
          [x, y, 1, 1],
          [x + width, y, -1, 1],
          [x, y + height, 1, -1],
          [x + width, y + height, -1, -1],
        ].map(([cx, cy, sx, sy], i) => (
          <g key={i} opacity={tick} stroke={form.accent} strokeWidth={2}>
            <line x1={cx - sx * 10} y1={cy} x2={cx + sx * CORNER * tick} y2={cy} />
            <line x1={cx} y1={cy - sy * 10} x2={cx} y2={cy + sy * CORNER * tick} />
          </g>
        ))}
      </svg>

      {/* Etiqueta FORM (esquina superior derecha) */}
      <div
        style={{
          position: "absolute",
          top: y + 20,
          right: layout.width - (x + width) + 20,
          display: "flex",
          alignItems: "stretch",
          border: `${form.borderWidth}px solid ${form.border}`,
          opacity: label,
          translate: `${lerp(24, 0, label)}px 0px`,
          ...tabularNums,
        }}
      >
        <span style={{ width: 10, backgroundColor: form.accent }} />
        <span
          style={{
            padding: "8px 16px",
            fontSize: fontSize.hud,
            fontWeight: fontWeight.bold,
            letterSpacing: letterSpacing.hud,
            backgroundColor: form.background,
          }}
        >
          {formLabel}
        </span>
      </div>

      {/* Encabezado editorial */}
      {title || kicker ? (
        <div
          style={{
            position: "absolute",
            top: y + 28,
            left: x + 40,
            maxWidth: width - 420,
            opacity: head,
            translate: `0px ${lerp(16, 0, head)}px`,
          }}
        >
          {kicker ? (
            <div
              style={{
                ...tabularNums,
                fontSize: fontSize.micro,
                letterSpacing: letterSpacing.hud,
                color: form.accent,
                fontWeight: fontWeight.bold,
                marginBottom: 8,
              }}
            >
              {kicker}
            </div>
          ) : null}
          {title ? (
            <div
              style={{
                fontSize: fontSize.title,
                fontWeight: fontWeight.heavy,
                lineHeight: 1.05,
                letterSpacing: letterSpacing.tight,
              }}
            >
              {title}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Cajetín técnico inferior derecho */}
      <div
        style={{
          position: "absolute",
          bottom: layout.height - (y + height) + 14,
          right: layout.width - (x + width) + 20,
          ...tabularNums,
          fontSize: 15,
          letterSpacing: letterSpacing.wide,
          color: withAlpha(form.text, 0.55),
          opacity: tick,
        }}
      >
        {sheetNote}
      </div>

      {/* Área de contenido */}
      <div
        style={{
          position: "absolute",
          left: x + 40,
          top: y + (title || kicker ? 150 : 90),
          width: width - 80,
          bottom: layout.height - (y + height) + 48,
          ...contentStyle,
        }}
      >
        {children}
      </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
