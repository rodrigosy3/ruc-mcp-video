import React from "react";
import { Composition } from "remotion";
import { VideoComposition } from "./VideoComposition";
import {
  TOTAL_DURATION_FRAMES,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  getSceneDurationFrames,
} from "./config/timeline";
import { Scene01McpBridge } from "./scenes/Scene01McpBridge";
import { Scene02AppIntegration } from "./scenes/Scene02AppIntegration";
import { Scene03ZeroTrustSecurity } from "./scenes/Scene03ZeroTrustSecurity";
import { Scene04RbacAuditDemo } from "./scenes/Scene04RbacAuditDemo";
import { Scene05AdoptInYourServer } from "./scenes/Scene05AdoptInYourServer";

/**
 * Raíz de composiciones de Remotion:
 * - `RucMcpFullVideo`: video completo (`1920x1080`, `60 fps`, `10800` frames).
 * - 5 composiciones aisladas por escena para previsualización e iteración rápida en Studio.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RucMcpFullVideo"
        component={VideoComposition}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={{ audioSrc: "audio/locucion.mp3" }}
      />

      <Composition
        id="Scene01McpBridge"
        component={Scene01McpBridge}
        durationInFrames={getSceneDurationFrames("scene01")}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />

      <Composition
        id="Scene02AppIntegration"
        component={Scene02AppIntegration}
        durationInFrames={getSceneDurationFrames("scene02")}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />

      <Composition
        id="Scene03ZeroTrustSecurity"
        component={Scene03ZeroTrustSecurity}
        durationInFrames={getSceneDurationFrames("scene03")}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />

      <Composition
        id="Scene04RbacAuditDemo"
        component={Scene04RbacAuditDemo}
        durationInFrames={getSceneDurationFrames("scene04")}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />

      <Composition
        id="Scene05AdoptInYourServer"
        component={Scene05AdoptInYourServer}
        durationInFrames={getSceneDurationFrames("scene05")}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
    </>
  );
};
