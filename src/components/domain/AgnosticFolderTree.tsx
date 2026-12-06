import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { AGNOSTIC_MCP_TREE, DOTNET_SNIPPET } from "../../data/fixtures";
import {
  cad,
  fontWeight,
  fonts,
  laser,
  letterSpacing,
  radius,
  semantic,
  shadows,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { CodeBlock } from "../primitives/CodeBlock";
import { StatusBadge } from "../primitives/StatusBadge";
import { lerp, oscillate, springIn } from "../primitives/motion";

const MODULE_COLORS = [laser.main, semantic.mcp, semantic.allowed, semantic.warning] as const;

export interface AgnosticFolderTreeProps {
  /** Segundo local (relativo al inicio del bloque 5.3) en que entra el árbol. */
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

/**
 * Árbol agnóstico `tu-proyecto/mcp/` (`server`, `tools`, `auth_rbac`, `audit`)
 * acompañado del punto de montaje en `.NET / C#` (`Program.cs`).
 */
export const AgnosticFolderTree: React.FC<AgnosticFolderTreeProps> = ({ delaySec = 0.15, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const treeIn = springIn({ frame, fps, delaySec, preset: "soft" });
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.2);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.08fr 0.92fr", gap: 30, width: "100%", height: "100%", fontFamily: fonts.sans, ...style }}>
      {/* Izquierda: Árbol agnóstico mcp/ */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "26px 30px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${cad.border}`,
          boxShadow: shadows.elevation2,
          color: cad.textPrimary,
          opacity: treeIn,
          translate: `${lerp(-28, 0, treeIn)}px 0px`,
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

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ ...tabularNums, fontSize: 14, color: laser.main, fontWeight: fontWeight.bold, letterSpacing: letterSpacing.wide }}>
              ● ESTRUCTURA MODULAR AISLADA
            </div>
            <div style={{ fontSize: 28, fontWeight: fontWeight.bold, marginTop: 4 }}>
              Qué crea el agente dentro de tu repositorio
            </div>
          </div>
          <StatusBadge status="ALLOWED" label="Agnóstico al stack" size="sm" delaySec={0.35} />
        </div>

        {/* Raíz del árbol */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, ...tabularNums, fontSize: 22 }}>
            <span style={{ color: cad.textSecondary }}>{AGNOSTIC_MCP_TREE.root}</span>
            <span style={{ color: cad.textSecondary }}>└──</span>
            <span
              style={{
                padding: "4px 12px",
                borderRadius: 6,
                backgroundColor: withAlpha(laser.main, 0.16),
                border: `1.5px solid ${laser.main}`,
                color: laser.main,
                fontWeight: fontWeight.heavy,
              }}
            >
              {AGNOSTIC_MCP_TREE.folder}
            </span>
            <span style={{ fontSize: 16, color: cad.textSecondary }}>← única carpeta nueva</span>
          </div>

          {/* 4 submódulos animados */}
          <div
            style={{
              position: "relative",
              marginLeft: 28,
              paddingLeft: 26,
              borderLeft: `2px solid ${withAlpha(laser.main, 0.55)}`,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            {AGNOSTIC_MCP_TREE.children.map((node, idx) => {
              const itemDelay = delaySec + 0.35 + idx * 0.45;
              const nodeIn = springIn({ frame, fps, delaySec: itemDelay, preset: "gentle" });
              const c = MODULE_COLORS[idx % MODULE_COLORS.length];

              return (
                <div
                  key={node.name}
                  style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                    padding: "16px 20px",
                    borderRadius: radius.md,
                    backgroundColor: withAlpha(cad.background, 0.82),
                    border: `1.5px solid ${withAlpha(c, 0.65)}`,
                    boxShadow:
                      idx === 0
                        ? `0 0 ${Math.round(14 + 8 * pulse)}px ${withAlpha(c, 0.2)}`
                        : "none",
                    opacity: nodeIn,
                    translate: `${lerp(24, 0, nodeIn)}px 0px`,
                  }}
                >
                  {/* Conector horizontal desde el tronco */}
                  <div
                    style={{
                      position: "absolute",
                      left: -26,
                      top: "50%",
                      width: 24,
                      height: 2,
                      backgroundColor: withAlpha(c, 0.75),
                    }}
                  />

                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 999,
                        backgroundColor: c,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ ...tabularNums, fontSize: 23, fontWeight: fontWeight.bold, color: c }}>
                      {node.name}/
                    </span>
                  </div>

                  <span style={{ fontSize: 19, color: cad.textPrimary, fontWeight: fontWeight.medium }}>
                    {node.description}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            ...tabularNums,
            fontSize: 15,
            color: cad.textSecondary,
            paddingTop: 10,
            borderTop: `1px solid ${cad.border}`,
          }}
        >
          Tus controladores, modelos ORM y migraciones existentes permanecen sin cambios.
        </div>
      </div>

      {/* Derecha: Ejemplo equivalente en .NET / C# (Program.cs) */}
      <CodeBlock
        path={DOTNET_SNIPPET.path}
        title="Equivalente en .NET / C# con SDK oficial"
        language="csharp"
        lines={DOTNET_SNIPPET.lines}
        activeLines={[2, 3, 4, 5]}
        highlightSchedule={[
          { atSec: 0.4, lines: [2, 3, 4, 5] },
          { atSec: 3.2, lines: [8, 9] },
        ]}
        fontSize={17}
        delaySec={delaySec + 0.25}
        headerRight={<StatusBadge status="MCP" label='.NET · MapMcp("/mcp")' size="sm" delaySec={0.5} />}
      />
    </div>
  );
};
