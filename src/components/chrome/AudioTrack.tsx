import { Audio } from "@remotion/media";
import { getStaticFiles, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { RESOLVED_VOICEOVER_SEGMENTS, type ResolvedVoiceoverSegment } from "../../data/subtitles";

export interface AudioTrackProps {
  /**
   * Ruta relativa a `public/` (ej. `"audio/locucion.mp3"`). Por defecto `undefined`:
   * el componente no renderiza nada.
   */
  readonly audioSrc?: string;
  /** Volumen base (0..1). */
  readonly volume?: number;
  readonly fadeInSec?: number;
  readonly fadeOutSec?: number;
}

const normalizeSrc = (src: string): string =>
  src.replace(/\\/g, "/").replace(/^\/+/, "").replace(/^public\//, "");

const SyncedAudioSegment: React.FC<{
  readonly src: string;
  readonly seg: ResolvedVoiceoverSegment;
  readonly baseVolume: number;
}> = ({ src, seg, baseVolume }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fromFrame = sec(seg.videoStartSec, fps);
  const trimBeforeFrame = sec(seg.sourceStartSec, fps);
  const sourceDurationFrames = Math.max(1, sec(seg.sourceEndSec - seg.sourceStartSec, fps));
  const playedParentFrames = Math.max(4, Math.round(sourceDurationFrames / seg.playbackRate));
  const endFrame = fromFrame + playedParentFrames;

  // Cada segmento ya incluye >=150 ms de silencio digital real (< -80 dB) antes de la primera letra
  // y >=80 ms después de la última. Evitamos `volume = 0` en `fromFrame` (que omitiría registrar el
  // primer frame en `@remotion/media`) usando un micro-guard de 1 frame (0.5 -> 1.0) dentro del silencio.
  const segVolume =
    baseVolume *
    Math.min(
      interpolate(frame, [fromFrame, fromFrame + 1], [0.5, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
      interpolate(frame, [endFrame - 2, endFrame], [1, 0.25], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    );

  return (
    <Audio
      name={`Locución ${seg.blockId}`}
      src={src}
      from={fromFrame}
      trimBefore={trimBeforeFrame}
      durationInFrames={sourceDurationFrames}
      playbackRate={seg.playbackRate}
      preservePitch
      fallbackHtml5AudioProps={{ preservePitch: true }}
      volume={segVolume}
    />
  );
};

const ContinuousAudio: React.FC<{
  readonly src: string;
  readonly baseVolume: number;
  readonly fadeInSec: number;
  readonly fadeOutSec: number;
}> = ({ src, baseVolume, fadeInSec, fadeOutSec }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const fadeIn = Math.max(1, sec(fadeInSec, fps));
  const fadeOut = Math.max(1, sec(fadeOutSec, fps));

  return (
    <Audio
      name="Locución"
      src={src}
      volume={
        baseVolume *
        Math.min(
          interpolate(frame, [0, fadeIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          interpolate(frame, [durationInFrames - fadeOut, durationInFrames - 1], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        )
      }
    />
  );
};

/**
 * Pista de locución opcional.
 * - Si `audioSrc` apunta a `audio/locucion.mp3`, ancla cada uno de los 18 bloques medidos
 *   en `RESOLVED_VOICEOVER_SEGMENTS` a su instante exacto del timeline.
 * - Si apunta a otra pista personalizada, la reproduce de forma continua.
 * - Si es `undefined` o el archivo no existe en `public/`, retorna `null` sin errores.
 */
export const AudioTrack: React.FC<AudioTrackProps> = ({
  audioSrc,
  volume = 1,
  fadeInSec = 0.2,
  fadeOutSec = 0.8,
}) => {
  if (!audioSrc) return null;

  const normalized = normalizeSrc(audioSrc);
  const exists = getStaticFiles().some((file) => file.name === normalized);
  if (!exists) return null;

  const resolvedSrc = staticFile(normalized);

  if (normalized === "audio/locucion.mp3") {
    return (
      <>
        {RESOLVED_VOICEOVER_SEGMENTS.map((seg) => (
          <SyncedAudioSegment key={seg.blockId} src={resolvedSrc} seg={seg} baseVolume={volume} />
        ))}
      </>
    );
  }

  return <ContinuousAudio src={resolvedSrc} baseVolume={volume} fadeInSec={fadeInSec} fadeOutSec={fadeOutSec} />;
};
