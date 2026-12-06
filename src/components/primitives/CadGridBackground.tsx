import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { cad, laser, withAlpha } from "../../theme/tokens";
import { oscillate } from "./motion";

export interface CadGridBackgroundProps {
  /** Tamaño de celda menor de la grilla ortogonal (px). */
  readonly gridSize?: number;
  /** Cada cuántas celdas menores se dibuja una línea mayor. */
  readonly majorEvery?: number;
  /** Activa el plano 3D en perspectiva en la mitad inferior. */
  readonly perspective?: boolean;
  /** Inclinación del plano 3D (grados). */
  readonly perspectiveTiltDeg?: number;
  /** Velocidad de desplazamiento de la grilla (px/s). */
  readonly driftPxPerSec?: number;
  /** Punto focal del halo radial (porcentaje 0..100). */
  readonly focal?: { readonly x: number; readonly y: number };
  readonly haloColor?: string;
  /** Intensidad del halo (0..1). */
  readonly haloIntensity?: number;
  readonly showVignette?: boolean;
  readonly style?: CSSProperties;
  readonly children?: ReactNode;
}

const gridImage = (minor: string, major: string, size: number, majorEvery: number): Pick<
  CSSProperties,
  "backgroundImage" | "backgroundSize"
> => {
  const majorSize = size * majorEvery;
  return {
    backgroundImage: [
      `linear-gradient(to right, ${major} 1px, transparent 1px)`,
      `linear-gradient(to bottom, ${major} 1px, transparent 1px)`,
      `linear-gradient(to right, ${minor} 1px, transparent 1px)`,
      `linear-gradient(to bottom, ${minor} 1px, transparent 1px)`,
    ].join(", "),
    backgroundSize: `${majorSize}px ${majorSize}px, ${majorSize}px ${majorSize}px, ${size}px ${size}px, ${size}px ${size}px`,
  };
};

/**
 * Lienzo CAD oscuro `#0B0E14` con grilla técnica, plano 3D opcional en perspectiva,
 * deriva lenta derivada de `frame` y halo radial detrás del punto focal.
 */
export const CadGridBackground: React.FC<CadGridBackgroundProps> = ({
  gridSize = 40,
  majorEvery = 5,
  perspective = false,
  perspectiveTiltDeg = 64,
  driftPxPerSec = 6,
  focal = { x: 50, y: 46 },
  haloColor = laser.main,
  haloIntensity = 0.5,
  showVignette = true,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const majorSize = gridSize * majorEvery;
  const drift = (t * driftPxPerSec) % majorSize;
  const planeDrift = (t * driftPxPerSec * 6) % majorSize;
  const haloBreath = 1 + oscillate(frame, fps, 6) * 0.06;
  const haloAlpha = 0.16 * haloIntensity;

  return (
    <AbsoluteFill style={{ backgroundColor: cad.background, overflow: "hidden", ...style }}>
      {/* Grilla ortogonal plana */}
      <AbsoluteFill
        style={{
          ...gridImage(withAlpha(cad.gridLine, 0.9), withAlpha(cad.gridLineStrong, 1), gridSize, majorEvery),
          backgroundPosition: `${drift}px ${drift * 0.5}px`,
          opacity: perspective ? 0.55 : 0.9,
        }}
      />

      {/* Plano 3D en perspectiva */}
      {perspective ? (
        <AbsoluteFill style={{ perspective: 1100, perspectiveOrigin: "50% 38%" }}>
          <div
            style={{
              position: "absolute",
              left: "-60%",
              width: "220%",
              top: "48%",
              height: "120%",
              transformOrigin: "50% 0%",
              transform: `rotateX(${perspectiveTiltDeg}deg)`,
              ...gridImage(withAlpha(cad.gridLineStrong, 0.9), withAlpha("#33405A", 0.9), gridSize * 1.5, majorEvery),
              backgroundPosition: `0px ${planeDrift}px`,
              maskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 70%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 70%, transparent 100%)",
            }}
          />
          {/* Línea de horizonte láser */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "48%",
              height: 1,
              background: `linear-gradient(to right, transparent, ${withAlpha(laser.main, 0.45)}, transparent)`,
            }}
          />
        </AbsoluteFill>
      ) : null}

      {/* Halo radial detrás del punto focal */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse ${42 * haloBreath}% ${38 * haloBreath}% at ${focal.x}% ${focal.y}%, ${withAlpha(
            haloColor,
            haloAlpha,
          )} 0%, ${withAlpha(haloColor, haloAlpha * 0.35)} 38%, transparent 72%)`,
        }}
      />

      {showVignette ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 85% 80% at 50% 50%, transparent 55%, ${withAlpha(cad.background, 0.85)} 100%)`,
          }}
        />
      ) : null}

      {children}
    </AbsoluteFill>
  );
};
