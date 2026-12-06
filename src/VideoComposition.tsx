import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { AudioTrack, SectionHud, SubtitleOverlay } from "./components/chrome";
import { SCENES, TRANSITION_DURATION_SEC, sec } from "./config/timeline";
import { Scene01McpBridge } from "./scenes/Scene01McpBridge";
import { Scene02AppIntegration } from "./scenes/Scene02AppIntegration";
import { Scene03ZeroTrustSecurity } from "./scenes/Scene03ZeroTrustSecurity";
import { Scene04RbacAuditDemo } from "./scenes/Scene04RbacAuditDemo";
import { Scene05AdoptInYourServer } from "./scenes/Scene05AdoptInYourServer";
import { cad } from "./theme/tokens";

export type VideoCompositionProps = {
  /** Ruta opcional relativa a `public/` (ej. `"audio/locucion.mp3"`). */
  readonly audioSrc?: string;
};

/**
 * Composición maestra `RucMcpFullVideo` (`180.0 s` | `10,800` frames @60fps):
 * 1. `<TransitionSeries>` con las 5 escenas y 4 transiciones solapadas de `0.5 s` (`30 f`).
 * 2. `<SectionHud />` persistente montado fuera y encima de `<TransitionSeries>`.
 * 3. `<SubtitleOverlay />` sincronizado en la franja inferior.
 * 4. `<AudioTrack />` condicional y tolerante a ausencia de pista.
 */
export const VideoComposition: React.FC<VideoCompositionProps> = ({ audioSrc = undefined }) => {
  const { fps } = useVideoConfig();
  const overlapFrames = sec(TRANSITION_DURATION_SEC, fps);

  return (
    <AbsoluteFill style={{ backgroundColor: cad.background }}>
      <TransitionSeries>
        <TransitionSeries.Sequence
          name="01 · Qué es MCP"
          durationInFrames={sec(SCENES.scene01.durationSec, fps)}
        >
          <Scene01McpBridge />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: overlapFrames })}
        />

        <TransitionSeries.Sequence
          name="02 · Capa sobre App Existente"
          durationInFrames={sec(SCENES.scene02.durationSec, fps)}
        >
          <Scene02AppIntegration />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: overlapFrames })}
        />

        <TransitionSeries.Sequence
          name="03 · OAuth 2.1 y Validación"
          durationInFrames={sec(SCENES.scene03.durationSec, fps)}
        >
          <Scene03ZeroTrustSecurity />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: overlapFrames })}
        />

        <TransitionSeries.Sequence
          name="04 · RBAC y Auditoría en Vivo"
          durationInFrames={sec(SCENES.scene04.durationSec, fps)}
        >
          <Scene04RbacAuditDemo />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: overlapFrames })}
        />

        <TransitionSeries.Sequence
          name="05 · Integración en tu Servidor"
          durationInFrames={sec(SCENES.scene05.durationSec, fps)}
        >
          <Scene05AdoptInYourServer />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Capas persistentes globales montadas encima de TransitionSeries */}
      <SectionHud />
      <SubtitleOverlay />
      <AudioTrack audioSrc={audioSrc} />
    </AbsoluteFill>
  );
};
