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
import { StatusBadge } from "../primitives/StatusBadge";
import { lerp, springIn } from "../primitives/motion";

const MODULE_COLORS = [laser.main, semantic.mcp, semantic.allowed, semantic.warning] as const;

// Aparición sincronizada con "servidor, herramientas, permisos OAuth y auditoría" (local 0 = 167.1 s global).
const MODULE_TIMES_SEC = [1.2, 1.85, 2.55, 3.25] as const;

export interface AgnosticFolderTreeProps {
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

/** Ícono SVG minimalista de carpeta abierta para el contenedor `mcp/`. */
const FolderIcon: React.FC<{ readonly color: string }> = ({ color }) => (
  <svg width="24" height="20" viewBox="0 0 24 20" style={{ flexShrink: 0 }}>
    <path
      d="M2 4.5C2 3.4 2.9 2.5 4 2.5H9.2L11.4 5H20C21.1 5 22 5.9 22 7V16C22 17.1 21.1 18 20 18H4C2.9 18 2 17.1 2 16V4.5Z"
      fill={withAlpha(color, 0.2)}
      stroke={color}
      strokeWidth="1.8"
    />
  </svg>
);

/** Ícono SVG inequívoco de archivo de código (hoja con esquina doblada, no carpeta). */
const CodeFileIcon: React.FC<{ readonly color: string }> = ({ color }) => (
  <svg width="20" height="24" viewBox="0 0 20 24" style={{ flexShrink: 0 }}>
    <path
      d="M3 3.5C3 2.67 3.67 2 4.5 2H12.5L17 6.5V20.5C17 21.33 16.33 22 15.5 22H4.5C3.67 22 3 21.33 3 20.5V3.5Z"
      fill={withAlpha(color, 0.14)}
      stroke={color}
      strokeWidth="1.7"
    />
    <path d="M12.2 2V6.8H17" fill="none" stroke={color} strokeWidth="1.6" />
    <line x1="6.5" y1="11.5" x2="13.5" y2="11.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <line x1="6.5" y1="15.5" x2="11.5" y2="15.5" stroke={withAlpha(color, 0.75)} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/**
 * Fusión híbrida v1 + v2 (T-12):
 * Muestra `tu-proyecto/ └── mcp/` como carpeta contenedora y sus 4 hijos
 * (`server`, `tools`, `auth_rbac`, `audit`) con ramas animadas, ícono de archivo
 * y sin `/` final para que se lean inequívocamente como archivos/módulos dentro de `mcp/`.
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
          justifyContent: "space-between",
          gap: 18,
          padding: "26px 32px",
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

        {/* Cabecera limpia */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <span style={{ ...tabularNums, fontSize: 15, color: cad.textSecondary }}>
            CARPETA NUEVA · MÓDULOS INTERNOS
          </span>
          <StatusBadge status="ALLOWED" label="Agnóstico al stack" size="sm" delaySec={0.3} />
        </div>

        {/* Carpeta contenedora tu-proyecto/ └── 📁 mcp/ */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1, justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, ...tabularNums, fontSize: 22 }}>
            <span style={{ color: cad.textSecondary }}>{AGNOSTIC_MCP_TREE.root}</span>
            <span style={{ color: cad.textSecondary }}>└──</span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 9,
                padding: "5px 14px",
                borderRadius: radius.sm,
                backgroundColor: withAlpha(laser.main, 0.14),
                border: `1.5px solid ${laser.main}`,
                color: laser.main,
                fontWeight: fontWeight.heavy,
              }}
            >
              <FolderIcon color={laser.main} />
              <span>{AGNOSTIC_MCP_TREE.folder}</span>
            </span>
            <span style={{ fontSize: 15, color: cad.textSecondary }}>← carpeta del adaptador</span>
          </div>

          {/* 4 archivos/módulos dentro de mcp/ con conectores de árbol animados */}
          <div
            style={{
              position: "relative",
              marginLeft: 28,
              paddingLeft: 28,
              borderLeft: `2px solid ${withAlpha(laser.main, 0.55)}`,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {AGNOSTIC_MCP_TREE.children.map((node, idx) => {
              const nodeIn = springIn({ frame, fps, delaySec: MODULE_TIMES_SEC[idx], preset: "gentle" });
              const c = MODULE_COLORS[idx % MODULE_COLORS.length];

              return (
                <div
                  key={node.name}
                  style={{
                    position: "relative",
                    display: "grid",
                    gridTemplateColumns: "185px 1fr",
                    alignItems: "center",
                    gap: 16,
                    padding: "13px 18px",
                    borderRadius: radius.md,
                    backgroundColor: withAlpha(cad.background, 0.82),
                    border: `1.5px solid ${withAlpha(c, 0.6)}`,
                    opacity: nodeIn,
                    translate: `${lerp(20, 0, nodeIn)}px 0px`,
                  }}
                >
                  {/* Rama horizontal desde el tronco de mcp/ */}
                  <div
                    style={{
                      position: "absolute",
                      left: -28,
                      top: "50%",
                      width: 26,
                      height: 2,
                      backgroundColor: withAlpha(c, 0.78),
                    }}
                  />

                  <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                    <CodeFileIcon color={c} />
                    <span style={{ ...tabularNums, fontSize: 23, fontWeight: fontWeight.bold, color: c }}>
                      {node.name}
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
            fontSize: 14,
            color: cad.textSecondary,
            paddingTop: 10,
            borderTop: `1px solid ${cad.border}`,
          }}
        >
          Tus controladores, servicios y modelos actuales permanecen sin cambios.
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
        headerRight={<StatusBadge status="MCP" label='.NET · MapMcp("/mcp")' size="sm" delaySec={0.45} />}
        fontSize={18}
        delaySec={delaySec + 0.25}
      />
    </div>
  );
};
