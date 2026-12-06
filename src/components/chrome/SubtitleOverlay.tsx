import { Fragment } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { getSubtitleAtGlobalFrame, resolveSubtitles, type ResolvedSubtitle } from "../../data/subtitles";
import { cad, fontSize, fontWeight, fonts, layout, semantic, tabularNums, withAlpha } from "../../theme/tokens";
import { clampInterpolate, EASE, lerp } from "../primitives/motion";

/** Frames de entrada/salida de cada subtítulo (contrato Handoff 02). */
export const SUBTITLE_FADE_FRAMES = 6;

/** Literales técnicos que se muestran en monoespaciada dentro del subtítulo. */
const TECH_TOKEN = /^(?:[\w./-]*[_/=][\w./*=-]*|\d{3,}|[A-Z]+_[A-Z_]+|ALLOWED|DENIED|FORBIDDEN|JSONB|JWT|HS256|S256|PKCE|DCR|RBAC)$/;
const TRAILING_PUNCT = /[,.;:!?)"]+$/;
const LEADING_PUNCT = /^[¿¡("]+/;

const renderLine = (line: string) =>
  line.split(/(\s+)/).map((chunk, i) => {
    if (/^\s+$/.test(chunk) || chunk.length === 0) return <Fragment key={i}>{chunk}</Fragment>;
    const lead = chunk.match(LEADING_PUNCT)?.[0] ?? "";
    const trail = chunk.slice(lead.length).match(TRAILING_PUNCT)?.[0] ?? "";
    const core = chunk.slice(lead.length, chunk.length - trail.length);
    if (!TECH_TOKEN.test(core)) return <Fragment key={i}>{chunk}</Fragment>;
    return (
      <Fragment key={i}>
        {lead}
        <span style={{ ...tabularNums, color: semantic.mcp, fontSize: "0.92em" }}>{core}</span>
        {trail}
      </Fragment>
    );
  });

export interface SubtitleOverlayProps {
  /** Lista de subtítulos ya resuelta; por defecto se resuelve desde `src/data/subtitles.ts`. */
  readonly subtitles?: readonly ResolvedSubtitle[];
}

/**
 * Franja inferior (96 px) con máx. 2 líneas centradas sobre una píldora translúcida
 * de alto contraste. Usa el frame GLOBAL; entrada/salida suave de 6 frames.
 */
export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const list = subtitles ?? resolveSubtitles(fps);
  const cue = getSubtitleAtGlobalFrame(frame, list);
  if (!cue) return null;

  const opacity = Math.min(
    clampInterpolate(frame, [cue.startFrame, cue.startFrame + SUBTITLE_FADE_FRAMES], [0, 1], EASE.out),
    clampInterpolate(frame, [cue.endFrame - SUBTITLE_FADE_FRAMES, cue.endFrame], [1, 0], EASE.in),
  );
  const rise = clampInterpolate(frame, [cue.startFrame, cue.startFrame + SUBTITLE_FADE_FRAMES], [0, 1], EASE.out);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        bottom: 0,
        width: layout.width,
        height: layout.subtitleHeight,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <div
        style={{
          maxWidth: 1400,
          padding: "8px 28px",
          borderRadius: 14,
          backgroundColor: withAlpha(cad.background, 0.84),
          border: `1px solid ${withAlpha(cad.border, 0.9)}`,
          boxShadow: `0 10px 30px ${withAlpha("#000000", 0.35)}`,
          color: cad.textPrimary,
          fontFamily: fonts.sans,
          fontSize: fontSize.label,
          fontWeight: fontWeight.medium,
          lineHeight: 1.25,
          textAlign: "center",
          opacity,
          translate: `0px ${lerp(8, 0, rise)}px`,
        }}
      >
        {cue.lines.map((line, i) => (
          <div key={i} style={{ whiteSpace: "nowrap" }}>
            {renderLine(line)}
          </div>
        ))}
      </div>
    </div>
  );
};
