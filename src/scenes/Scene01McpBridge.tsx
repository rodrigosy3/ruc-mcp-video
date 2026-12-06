import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CadGridBackground,
  DataPacket,
  EASE,
  FormCutLayout,
  LaserPath,
  PanelCard,
  SafeArea,
  StatusBadge,
  clampInterpolate,
  lerp,
  oscillate,
  springIn,
} from "../components/primitives";
import { sec } from "../config/timeline";
import {
  cad,
  fontWeight,
  fonts,
  form,
  laser,
  letterSpacing,
  radius,
  semantic,
  shadows,
  tabularNums,
  withAlpha,
} from "../theme/tokens";

// ── Bloque 1.1 (0.0 – 5.0 s): Apertura Editorial Limpia ────────────────────
const OpeningHookBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftIn = springIn({ frame, fps, delaySec: 0.25, preset: "soft" });
  const stackIn = springIn({ frame, fps, delaySec: 0.45, preset: "gentle" });
  const pulseY = lerp(240, 560, (0.5 + 0.5 * oscillate(frame, fps, 2.6)));

  const LAYERS = [
    { label: "Cliente", y: 240, stroke: semantic.mcp },
    { label: "MCP", y: 400, stroke: laser.main },
    { label: "Backend", y: 560, stroke: cad.border },
  ] as const;

  return (
    <CadGridBackground perspective focal={{ x: 68, y: 46 }} haloIntensity={0.6}>
      <SafeArea style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", alignItems: "center", gap: 48 }}>
        {/* Columna izquierda: Gancho conciso */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            fontFamily: fonts.sans,
            opacity: leftIn,
            translate: `0px ${lerp(22, 0, leftIn)}px`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>Model Context Protocol</span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 82,
              fontWeight: fontWeight.heavy,
              lineHeight: 1.04,
              letterSpacing: letterSpacing.tight,
              color: cad.textPrimary,
            }}
          >
            ¿Cómo conectas{" "}
            <span style={{ color: semantic.mcp }}>ChatGPT</span> a tus endpoints?
          </h1>

          <div style={{ width: 300, height: 3, backgroundColor: laser.main }} />

          <div style={{ fontSize: 28, color: cad.textSecondary }}>
            Tu backend conserva el control de los datos.
          </div>
        </div>

        {/* Columna derecha: Pila isométrica limpia de 3 capas */}
        <div style={{ position: "relative", height: "100%", opacity: stackIn, scale: lerp(0.94, 1, stackIn) }}>
          <svg viewBox="0 0 760 800" style={{ width: "100%", height: "100%", overflow: "visible" }}>
            <line
              x1={340}
              y1={190}
              x2={340}
              y2={610}
              stroke={withAlpha(laser.main, 0.45)}
              strokeWidth={2}
              strokeDasharray="6 8"
            />
            {LAYERS.map((layer) => (
              <g key={layer.label}>
                <polygon
                  points={`340,${layer.y - 95} 560,${layer.y} 340,${layer.y + 95} 120,${layer.y}`}
                  fill={withAlpha(cad.surface, 0.78)}
                  stroke={layer.stroke}
                  strokeWidth={layer.label === "MCP" ? 2.5 : 1.8}
                />
                <line
                  x1={560}
                  y1={layer.y}
                  x2={610}
                  y2={layer.y}
                  stroke={withAlpha(cad.textSecondary, 0.5)}
                  strokeWidth={1.5}
                />
                <text
                  x={624}
                  y={layer.y + 8}
                  fill={cad.textPrimary}
                  fontFamily={fonts.sans}
                  fontSize={26}
                  fontWeight={600}
                >
                  {layer.label}
                </text>
              </g>
            ))}
            <circle cx={340} cy={pulseY} r={8} fill={laser.main} />
            <circle cx={340} cy={pulseY} r={18} fill={withAlpha(laser.main, 0.22)} />
          </svg>
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloque 1.2 (5.0 – 16.0 s): Corte Claro FORM 01 (Manual vs. MCP) ────────
const MANUAL_STEPS = [
  "Buscar el RUC",
  "Copiar los campos",
  "Abrir el formulario",
  "Volver a escribir los datos",
] as const;

const MCP_STEPS = [
  "Pides el registro en ChatGPT",
  "El cliente invoca la herramienta",
  "Tu backend valida y guarda",
] as const;

const Form01ManualVsMcpBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Locución 1.2: 0.08–5.65s manual | 5.90–10.88s "Con MCP, un lenguaje natural..."
  const mcpStartSec = 5.85;

  return (
    <FormCutLayout formLabel="FORM 01" title="Registrar un RUC">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36, height: "100%" }}>
        {/* Izquierda: Proceso manual */}
        <PanelCard
          tone="light"
          accentColor={laser.main}
          title="Proceso manual"
          delaySec={0.15}
          padding={28}
          bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "space-around" }}
        >
          {MANUAL_STEPS.map((label, idx) => {
            const strikeStart = 0.8 + idx * 1.05;
            const strikeP = clampInterpolate(
              frame,
              [sec(strikeStart, fps), sec(strikeStart + 0.45, fps)],
              [0, 1],
              EASE.inOut,
            );
            return (
              <div
                key={label}
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "10px 4px",
                }}
              >
                <span style={{ ...tabularNums, fontSize: 22, fontWeight: fontWeight.bold, color: laser.main }}>
                  0{idx + 1}
                </span>
                <span
                  style={{
                    position: "relative",
                    fontSize: 30,
                    fontWeight: fontWeight.medium,
                    color: strikeP > 0.5 ? withAlpha(form.text, 0.55) : form.text,
                  }}
                >
                  {label}
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      top: "52%",
                      height: 3,
                      width: `${strikeP * 100}%`,
                      backgroundColor: laser.main,
                    }}
                  />
                </span>
              </div>
            );
          })}
        </PanelCard>

        {/* Derecha: Con MCP */}
        <PanelCard
          tone="light"
          accentColor={semantic.allowed}
          title="Con MCP"
          delaySec={0.3}
          padding={28}
          bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "space-around" }}
        >
          {MCP_STEPS.map((label, idx) => {
            const activeAt = mcpStartSec + idx * 1.25;
            const stepP = springIn({ frame, fps, delaySec: activeAt, preset: "snappy" });
            const active = frame >= sec(activeAt, fps);
            return (
              <div
                key={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 4px",
                  opacity: active ? 1 : 0.38,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <span style={{ ...tabularNums, fontSize: 24, fontWeight: fontWeight.bold, color: "#1B7F37" }}>
                    ✓
                  </span>
                  <span style={{ fontSize: 30, fontWeight: fontWeight.medium, color: form.text }}>{label}</span>
                </div>
                <span
                  style={{
                    width: 12,
                    height: 12,
                    backgroundColor: semantic.allowed,
                    scale: active ? stepP : 0.4,
                    opacity: active ? 1 : 0.3,
                  }}
                />
              </div>
            );
          })}
        </PanelCard>
      </div>
    </FormCutLayout>
  );
};

// ── Bloque 1.3 (16.0 – 25.0 s): Arquitectura Puente Minimalista ────────────
const BRIDGE_NODES = [
  { eyebrow: "Cliente web / móvil", title: "ChatGPT", accent: semantic.mcp, delaySec: 0.2 },
  { eyebrow: "Streamable HTTP", title: "POST /mcp", accent: laser.main, delaySec: 0.55 },
  { eyebrow: "Herramientas tipadas", title: "Capa MCP", accent: laser.main, delaySec: 0.9 },
  { eyebrow: "Servicios + PostgreSQL", title: "Tu backend", accent: semantic.allowed, delaySec: 1.25 },
] as const;

const ArchitectureBridgeBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headerIn = springIn({ frame, fps, delaySec: 0.15, preset: "soft" });
  const banIn = springIn({ frame, fps, delaySec: 5.2, preset: "gentle" });

  const connectorY = 515;

  return (
    <CadGridBackground focal={{ x: 52, y: 50 }} haloIntensity={0.55}>
      <LaserPath points={[{ x: 462, y: connectorY }, { x: 530, y: connectorY }]} startSec={0.5} drawSec={0.4} arrow />
      <LaserPath points={[{ x: 926, y: connectorY }, { x: 994, y: connectorY }]} startSec={0.9} drawSec={0.4} arrow />
      <LaserPath
        points={[{ x: 1390, y: connectorY }, { x: 1458, y: connectorY }]}
        startSec={1.3}
        drawSec={0.4}
        color={semantic.allowed}
        arrow
      />

      <DataPacket
        from={{ x: 260, y: 660 }}
        via={[{ x: 960, y: 660 }]}
        to={{ x: 1660, y: 660 }}
        startSec={1.6}
        durationSec={3.2}
        label="JSON-RPC"
        color={laser.main}
        style={{ zIndex: 10 }}
      />
      <DataPacket
        from={{ x: 260, y: 660 }}
        via={[{ x: 960, y: 660 }]}
        to={{ x: 1660, y: 660 }}
        startSec={5.0}
        durationSec={3.0}
        label="JSON-RPC"
        color={semantic.mcp}
        style={{ zIndex: 10 }}
      />

      <SafeArea style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ opacity: headerIn, translate: `0px ${lerp(14, 0, headerIn)}px`, fontFamily: fonts.sans }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>JSON-RPC / Streamable HTTP</span>
          </div>
          <div style={{ fontSize: 54, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 8 }}>
            El recorrido de una solicitud
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 60, alignItems: "center" }}>
          {BRIDGE_NODES.map((node, idx) => {
            const activeWave = ((frame / fps - idx * 0.7) % 2.8 + 2.8) % 2.8 < 0.85;
            return (
              <PanelCard
                key={node.title}
                accentColor={node.accent}
                delaySec={node.delaySec}
                active={activeWave}
                padding={28}
                style={{ minHeight: 195 }}
                bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 12 }}
              >
                <div style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>{node.eyebrow}</div>
                <div style={{ fontSize: 38, fontWeight: fontWeight.heavy, color: cad.textPrimary }}>{node.title}</div>
              </PanelCard>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: banIn }}>
          <StatusBadge status="FORBIDDEN" label="Sin acceso SQL directo" size="sm" delaySec={5.2} />
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloques 1.4 y 1.5 (25.0 – 32.0 s): Definición Limpia + Margen ──────────
const ConceptClosureBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const leftIn = springIn({ frame, fps, delaySec: 0.15, preset: "soft" });
  const cardIn = springIn({ frame, fps, delaySec: 0.3, preset: "gentle" });

  return (
    <CadGridBackground perspective focal={{ x: 58, y: 50 }} haloIntensity={0.55}>
      <SafeArea style={{ display: "grid", gridTemplateColumns: "0.42fr 0.58fr", alignItems: "center", gap: 48 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            fontFamily: fonts.sans,
            opacity: leftIn,
            translate: `${lerp(-24, 0, leftIn)}px 0px`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>Model Context Protocol</span>
          </div>
          <div
            style={{
              fontSize: 132,
              fontWeight: fontWeight.heavy,
              letterSpacing: letterSpacing.tight,
              color: cad.textPrimary,
              lineHeight: 1,
            }}
          >
            MCP
          </div>
          <div style={{ width: 280, height: 3, backgroundColor: laser.main }} />
        </div>

        <div
          style={{
            padding: "46px 52px",
            borderRadius: radius.lg,
            backgroundColor: cad.surface,
            border: `1.5px solid ${cad.border}`,
            boxShadow: shadows.elevation2,
            fontFamily: fonts.sans,
            opacity: cardIn,
            translate: `0px ${lerp(24, 0, cardIn)}px`,
            display: "flex",
            flexDirection: "column",
            gap: 22,
          }}
        >
          <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>Definición</span>
          <div style={{ fontSize: 46, fontWeight: fontWeight.bold, lineHeight: 1.18, color: cad.textPrimary }}>
            Expones herramientas tipadas sobre la lógica que ya tienes.
          </div>
          <div style={{ fontSize: 23, color: cad.textSecondary }}>
            El cliente pide una operación. Tu servidor decide cómo ejecutarla.
          </div>
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

export const Scene01McpBridge: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Sequence name="1.1 Apertura Editorial" from={0} durationInFrames={sec(5.0, fps)}>
        <OpeningHookBlock />
      </Sequence>
      <Sequence name="1.2 FORM 01 Manual vs MCP" from={sec(5.0, fps)} durationInFrames={sec(11.0, fps)}>
        <Form01ManualVsMcpBlock />
      </Sequence>
      <Sequence name="1.3 Arquitectura Puente" from={sec(16.0, fps)} durationInFrames={sec(8.5, fps)}>
        <ArchitectureBridgeBlock />
      </Sequence>
      <Sequence name="1.4-1.5 Cierre y Margen" from={sec(24.5, fps)} durationInFrames={sec(7.5, fps)}>
        <ConceptClosureBlock />
      </Sequence>
    </AbsoluteFill>
  );
};
