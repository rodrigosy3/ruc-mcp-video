import { Audio } from "@remotion/media";
import { getStaticFiles, interpolate, staticFile, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";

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

/** Normaliza `"/public/audio/x.mp3"`, `"public/audio/x.mp3"` o `"/audio/x.mp3"` a `"audio/x.mp3"`. */
const normalizeSrc = (src: string): string => src.replace(/\\/g, "/").replace(/^\/+/, "").replace(/^public\//, "");

/**
 * Pista de locución/TTS opcional, desacoplada del resto del video.
 * Si `audioSrc` es `undefined` o el archivo no existe en `public/`, retorna `null`
 * sin romper el render ni emitir advertencias.
 */
export const AudioTrack: React.FC<AudioTrackProps> = ({ audioSrc, volume = 1, fadeInSec = 0.3, fadeOutSec = 1.0 }) => {
  const { fps, durationInFrames } = useVideoConfig();
  if (!audioSrc) return null;

  const normalized = normalizeSrc(audioSrc);
  const exists = getStaticFiles().some((file) => file.name === normalized);
  if (!exists) return null;

  const fadeIn = Math.max(1, sec(fadeInSec, fps));
  const fadeOut = Math.max(1, sec(fadeOutSec, fps));

  return (
    <Audio
      name="Locución"
      src={staticFile(normalized)}
      volume={(f) =>
        volume *
        Math.min(
          interpolate(f, [0, fadeIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          interpolate(f, [durationInFrames - fadeOut, durationInFrames - 1], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        )
      }
    />
  );
};
