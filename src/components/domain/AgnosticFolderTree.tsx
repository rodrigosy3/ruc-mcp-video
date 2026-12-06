import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { AGNOSTIC_MCP_TREE, DOTNET_SNIPPET } from "../../data/fixtures";
import {
  cad,
  fontWeight,
  fonts,
  laser,
  radius,
  semantic,
  shadows,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { CodeBlock } from "../primitives/CodeBlock";
import { lerp, springIn } from "../primitives/motion";

const MODULE_COLORS = [laser.main, semantic.mcp, semantic.allowed, semantic.warning] as const;

// Aparición sincronizada con "servidor, herramientas, permisos OAuth y auditoría" (local 0 = 168.0 s global).
const MODULE_TIMES_SEC = [1.2, 1.85, 2.55, 3.25] as const;

export interface AgnosticFolderTreeProps {
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

/**
 * Árbol limpio `mcp/` (`server`, `tools`, `auth_rbac`, `audit`) + `Program.cs` conciso.
 */
export const AgnosticFolderTree: React.FC<AgnosticFolderTreeProps> = ({ delaySec = 0.15, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const treeIn = springIn({ frame, fps, delaySec, preset: "soft" });

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1.12fr 0.88fr",
        gap: 32,
        width: "100%",
        height: "100%",
        fontFamily: fonts.sans,
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
          padding: "34px 38px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${cad.border}`,
          boxShadow: shadows.elevation2,
          color: cad.textPrimary,
          opacity: treeIn,
          translate: `${lerp(-24, 0, treeIn)}px 0px`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 3,
            width: `${treeIn * 100}%`,
            backgroundColor: laser.main,
          }}
        />

        <div style={{ ...tabularNums, fontSize: 38, fontWeight: fontWeight.heavy, color: laser.main }}>
          {AGNOSTIC_MCP_TREE.folder}
        </div>

        <div
          style={{
            marginLeft: 14,
            paddingLeft: 26,
            borderLeft: `2px solid ${withAlpha(cad.border, 0.9)}`,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {AGNOSTIC_MCP_TREE.children.map((node, idx) => {
            const nodeIn = springIn({ frame, fps, delaySec: MODULE_TIMES_SEC[idx], preset: "gentle" });
            const c = MODULE_COLORS[idx % MODULE_COLORS.length];

            return (
              <div
                key={node.name}
                style={{
                  display: "grid",
                  gridTemplateColumns: "190px 1fr",
                  alignItems: "center",
                  gap: 18,
                  opacity: nodeIn,
                  translate: `${lerp(18, 0, nodeIn)}px 0px`,
                }}
              >
                <span style={{ ...tabularNums, fontSize: 26, fontWeight: fontWeight.bold, color: c }}>
                  {node.name}
                </span>
                <span style={{ fontSize: 22, color: cad.textSecondary }}>{node.description}</span>
              </div>
            );
          })}
        </div>
      </div>

      <CodeBlock
        path={DOTNET_SNIPPET.path}
        language="csharp"
        lines={DOTNET_SNIPPET.lines}
        activeLines={[1, 2, 3, 4]}
        highlightSchedule={[
          { atSec: 0.4, lines: [1, 2, 3, 4] },
          { atSec: 3.6, lines: [7, 8] },
        ]}
        fontSize={20}
        delaySec={delaySec + 0.25}
      />
    </div>
  );
};
