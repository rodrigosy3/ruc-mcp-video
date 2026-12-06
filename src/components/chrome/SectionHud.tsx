import { interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import {
  formatTimecode,
  getActiveSectionAtGlobalFrame,
  getSceneGlobalRange,
  getTotalDurationFrames,
  getTransitionDurationFrames,
  SCENE_ORDER,
} from "../../config/timeline";
import {
  cad,
  fontSize,
  fontWeight,
  fonts,
  form,
  laser,
  layout,
  letterSpacing,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { clampInterpolate, EASE, lerp } from "../primitives/motion";

/** Frames que tarda el HUD en adaptar su contraste al entrar/salir de un `FORM`. */
const CONTRAST_BLEND_FRAMES_SEC = 0.3;

/** Frame global en el que el HUD cambia a la sección `index` (0-based). */
const sectionSwitchFrame = (index: number, fps: number): number =>
  index === 0 ? 0 : getSceneGlobalRange(SCENE_ORDER[index], fps).from + Math.floor(getTransitionDurationFrames(fps) / 2);

export interface SectionHudProps {
  /** Ancho de la barra de progreso (px). */
  readonly progressWidth?: number;
}

/**
 * Franja superior persistente (54 px) montada por encima de `<TransitionSeries>`.
 * Usa el frame GLOBAL del video completo: índice `01 / 05`, título de sección,
 * timecode `MM:SS` y barra de progreso láser continua. Adapta su contraste en los `FORM`.
 */
export const SectionHud: React.FC<SectionHudProps> = ({ progressWidth = 460 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const section = getActiveSectionAtGlobalFrame(frame, fps);
  const total = getTotalDurationFrames(fps);

  // Mezcla claro/oscuro: promedio de `isLightForm` en una ventana corta → rampa suave determinística.
  const windowFrames = Math.max(1, Math.round(CONTRAST_BLEND_FRAMES_SEC * fps));
  let lightSamples = 0;
  for (let k = 0; k < windowFrames; k++) {
    if (getActiveSectionAtGlobalFrame(frame - k, fps).isLightForm) lightSamples += 1;
  }
  const lightMix = EASE.inOut(lightSamples / windowFrames);

  const bg = interpolateColors(lightMix, [0, 1], [withAlpha(cad.background, 0.9), withAlpha(form.background, 0.94)]);
  const text = interpolateColors(lightMix, [0, 1], [cad.textPrimary, form.text]);
  const muted = interpolateColors(lightMix, [0, 1], [cad.textSecondary, withAlpha(form.text, 0.6)]);
  const line = interpolateColors(lightMix, [0, 1], [cad.border, form.border]);
  const track = interpolateColors(lightMix, [0, 1], [withAlpha("#FFFFFF", 0.08), withAlpha(form.text, 0.12)]);

  // Entrada del título al cambiar de sección.
  const switchFrame = sectionSwitchFrame(section.index - 1, fps);
  const sinceSwitch = frame - switchFrame;
  const titleIn = section.index === 1 ? clampInterpolate(frame, [0, 0.6 * fps], [0, 1], EASE.out) : clampInterpolate(sinceSwitch, [0, 0.45 * fps], [0, 1], EASE.out);
  const flash = section.index === 1 ? 0 : clampInterpolate(sinceSwitch, [0, 0.6 * fps], [1, 0], EASE.out);

  const ticks = SCENE_ORDER.slice(1).map((_, i) => sectionSwitchFrame(i + 1, fps) / (total - 1));
  const indexLabel = `${String(section.index).padStart(2, "0")} / ${String(section.total).padStart(2, "0")}`;

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: layout.width,
        height: layout.hudHeight,
        display: "flex",
        alignItems: "center",
        gap: 24,
        padding: `0 ${layout.sideMargin}px`,
        boxSizing: "border-box",
        backgroundColor: bg,
        borderBottom: `1px solid ${line}`,
        fontFamily: fonts.sans,
        color: text,
        zIndex: 50,
      }}
    >
      {/* Índice de sección */}
      <div
        style={{
          ...tabularNums,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: fontSize.hud,
          fontWeight: fontWeight.bold,
          letterSpacing: letterSpacing.wide,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            backgroundColor: laser.main,
            boxShadow: `0 0 ${lerp(6, 18, flash)}px ${withAlpha(laser.main, 0.8)}`,
          }}
        />
        <span>{indexLabel}</span>
      </div>

      <div style={{ width: 1, height: 22, backgroundColor: line }} />

      {/* Título de sección */}
      <div
        style={{
          flex: 1,
          overflow: "hidden",
          height: layout.hudHeight,
          display: "flex",
          alignItems: "center",
        }}
      >
        <span
          style={{
            fontSize: fontSize.hud,
            fontWeight: fontWeight.semibold,
            letterSpacing: letterSpacing.hud,
            whiteSpace: "nowrap",
            opacity: titleIn,
            translate: `0px ${lerp(14, 0, titleIn)}px`,
          }}
        >
          {section.title}
        </span>
      </div>

      {/* Barra de progreso + ticks de sección */}
      <div style={{ position: "relative", width: progressWidth, height: 6, backgroundColor: track }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${section.progress * 100}%`,
            backgroundColor: laser.main,
            boxShadow: `0 0 10px ${withAlpha(laser.main, 0.6)}`,
          }}
        />
        {ticks.map((t, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${t * 100}%`,
              top: -4,
              width: 1.5,
              height: 14,
              backgroundColor: section.progress >= t ? laser.main : muted,
            }}
          />
        ))}
      </div>

      {/* Timecode */}
      <div
        style={{
          ...tabularNums,
          fontSize: fontSize.hud,
          color: muted,
          minWidth: 132,
          textAlign: "right",
        }}
      >
        <span style={{ color: text }}>{formatTimecode(frame, fps)}</span>
        {" / "}
        {formatTimecode(total, fps)}
      </div>
    </div>
  );
};
