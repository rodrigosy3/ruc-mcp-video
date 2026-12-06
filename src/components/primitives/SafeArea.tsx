import type { CSSProperties, ReactNode } from "react";
import { layout } from "../../theme/tokens";

export interface SafeAreaProps {
  readonly style?: CSSProperties;
  readonly children?: ReactNode;
}

/**
 * Contenedor absoluto del área segura de escena (1820×870 a partir de x=50, y=84):
 * nunca invade los 54 px del `SectionHud` ni los 96 px del `SubtitleOverlay`.
 */
export const SafeArea: React.FC<SafeAreaProps> = ({ style, children }) => (
  <div
    style={{
      position: "absolute",
      left: layout.safeArea.x,
      top: layout.safeArea.y,
      width: layout.safeArea.width,
      height: layout.safeArea.height,
      ...style,
    }}
  >
    {children}
  </div>
);
