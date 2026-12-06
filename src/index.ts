/**
 * Punto de entrada de Remotion.
 *
 * Handoff 01: raíz provisional (`CoreBootstrap`) para validar que el núcleo
 * (timeline 60 fps + tokens) compila y abre en Studio.
 * Handoff 04 reemplaza este archivo por `registerRoot(RemotionRoot)` desde `./Root`.
 */
import { createElement, Fragment } from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig } from "remotion";
import {
  formatTimecode,
  getActiveSectionAtGlobalFrame,
  TOTAL_DURATION_FRAMES,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "./config/timeline";
import { getSurfaceTheme, fonts, fontSize, tabularNums } from "./theme/tokens";

const CoreBootstrap = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const section = getActiveSectionAtGlobalFrame(frame, fps);
  const theme = getSurfaceTheme(section.isLightForm);

  return createElement(
    AbsoluteFill,
    {
      style: {
        backgroundColor: theme.background,
        color: theme.textPrimary,
        fontFamily: fonts.sans,
        justifyContent: "center",
        alignItems: "center",
        gap: 24,
      },
    },
    createElement(
      "div",
      { style: { fontSize: fontSize.title, fontWeight: 700 } },
      `${section.id} / 0${section.total} · ${section.title}`,
    ),
    createElement(
      "div",
      { style: { ...tabularNums, fontSize: fontSize.subtitle, color: theme.accent } },
      `${formatTimecode(frame, fps)} · f${frame}`,
    ),
  );
};

const BootstrapRoot = () =>
  createElement(
    Fragment,
    null,
    createElement(Composition, {
      id: "CoreBootstrap",
      component: CoreBootstrap,
      durationInFrames: TOTAL_DURATION_FRAMES,
      fps: VIDEO_FPS,
      width: VIDEO_WIDTH,
      height: VIDEO_HEIGHT,
    }),
  );

registerRoot(BootstrapRoot);
