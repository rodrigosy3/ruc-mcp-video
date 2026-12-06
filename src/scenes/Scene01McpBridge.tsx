import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../config/timeline";
import { SEED_RUC } from "../data/fixtures";
import {
  cad,
  fontSize,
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

// ── Bloque 1.1 (0.0 – 5.0 s): Apertura Editorial ───────────────────────────
const OpeningHookBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Respeta margen seguro inicial de 0.5 s (ningún cambio brusco antes de 0.5 s).
  const kickerIn = springIn({ frame, fps, delaySec: 0.5, preset: "soft" });
  const titleIn = springIn({ frame, fps, delaySec: 0.65, preset: "gentle" });
  const subIn = springIn({ frame, fps, delaySec: 1.35, preset: "soft" });
  const glowPulse = 0.5 + 0.5 * oscillate(frame, fps, 2.5);

  return (
    <CadGridBackground perspective focal={{ x: 50, y: 44 }} haloIntensity={0.7}>
      {/* Línea láser que enmarca y subraya el gancho editorial */}
      <LaserPath
        points={[
          { x: 180, y: 270 },
          { x: 1740, y: 270 },
        ]}
        startSec={0.55}
        drawSec={1.2}
        strokeWidth={2.5}
      />
      <LaserPath
        points={[
          { x: 320, y: 760 },
          { x: 1600, y: 760 },
        ]}
        startSec={1.1}
        drawSec={1.4}
        strokeWidth={3}
        arrow
      />

      <SafeArea
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "0 90px",
          gap: 28,
        }}
      >
        <div
          style={{
            ...tabularNums,
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "8px 20px",
            borderRadius: radius.pill,
            border: `1.5px solid ${withAlpha(laser.main, 0.75)}`,
            backgroundColor: withAlpha(cad.surface, 0.9),
            color: laser.main,
            fontSize: fontSize.micro,
            fontWeight: fontWeight.bold,
            letterSpacing: letterSpacing.hud,
            opacity: kickerIn,
            translate: `0px ${lerp(14, 0, kickerIn)}px`,
            boxShadow: `0 0 ${Math.round(14 + 10 * glowPulse)}px ${withAlpha(laser.main, 0.3)}`,
          }}
        >
          <span>● MODEL CONTEXT PROTOCOL</span>
          <span style={{ color: cad.textSecondary }}>·</span>
          <span style={{ color: semantic.mcp }}>ARQUITECTURA ZERO TRUST</span>
        </div>

        <h1
          style={{
            margin: 0,
            fontFamily: fonts.sans,
            fontSize: 78,
            fontWeight: fontWeight.heavy,
            lineHeight: 1.08,
            letterSpacing: letterSpacing.tight,
            color: cad.textPrimary,
            maxWidth: 1520,
            opacity: titleIn,
            translate: `0px ${lerp(26, 0, titleIn)}px`,
          }}
        >
          ¿Cómo conectar <span style={{ color: semantic.mcp }}>ChatGPT</span> a tus endpoints sin exponer tu{" "}
          <span style={{ color: laser.main }}>base de datos</span>?
        </h1>

        <div
          style={{
            ...tabularNums,
            fontSize: 24,
            color: cad.textSecondary,
            opacity: subIn,
            translate: `0px ${lerp(16, 0, subIn)}px`,
          }}
        >
          Caso real: <span style={{ color: cad.textPrimary }}>ruc-mcp-demo</span> · RUC SUNAT sobre un backend existente
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloque 1.2 (5.0 – 16.0 s): Corte Claro FORM 01 (Manual vs. MCP) ────────
const MANUAL_STEPS = [
  { step: "01", title: "Buscar RUC en web externa", detail: `Consultar ${SEED_RUC.ruc} en pestaña aparte` },
  { step: "02", title: "Copiar campos uno a uno", detail: "Razón social, estado, condición y dirección" },
  { step: "03", title: "Abrir app y tipear formulario", detail: "Riesgo de error de tipeo y pérdida de tiempo" },
] as const;

const MCP_STEPS = [
  { step: "01", title: "Prompt natural en ChatGPT", detail: `"Registra el RUC ${SEED_RUC.ruc} en mi sistema"` },
  { step: "02", title: "ChatGPT invoca tool MCP", detail: "POST /mcp · tools/call (JSON-RPC tipado)" },
  { step: "03", title: "Tu backend valida y guarda", detail: "OAuth 2.1 + Mod-11 + RBAC + audit_logs" },
] as const;

const Form01ManualVsMcpBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mcpRevealStart = 4.0;
  const arrowP = clampInterpolate(frame, [sec(3.7, fps), sec(4.4, fps)], [0, 1], EASE.inOut);

  return (
    <FormCutLayout
      formLabel="FORM 01"
      kicker="COMPARATIVA OPERATIVA · FLUJO TRADICIONAL VS. PROTOCOLO MCP"
      title="De copiar y pegar a invocar herramientas de tu servidor"
    >
      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 72px 1fr", gap: 0, height: "100%" }}>
        {/* Columna izquierda: Flujo Manual (tachado progresivo en #FF4D2D) */}
        <PanelCard
          tone="light"
          accentColor={laser.main}
          eyebrow="FLUJO MANUAL ACTUAL"
          title="Trabajo repetitivo propenso a errores"
          headerRight={<StatusBadge status="DENIED" label="FRICCIÓN MANUAL" tone="light" size="sm" delaySec={2.4} />}
          delaySec={0.2}
          padding={24}
          bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}
        >
          {MANUAL_STEPS.map((item, idx) => {
            const itemIn = springIn({ frame, fps, delaySec: 0.45 + idx * 0.35, preset: "gentle" });
            const strikeStart = 2.1 + idx * 0.4;
            const strikeP = clampInterpolate(
              frame,
              [sec(strikeStart, fps), sec(strikeStart + 0.45, fps)],
              [0, 1],
              EASE.inOut,
            );
            return (
              <div
                key={item.step}
                style={{
                  position: "relative",
                  padding: "16px 20px",
                  border: `1.5px solid ${form.border}`,
                  backgroundColor: withAlpha(form.muted, 0.28),
                  opacity: itemIn,
                  translate: `0px ${lerp(18, 0, itemIn)}px`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span
                    style={{
                      ...tabularNums,
                      fontSize: 18,
                      fontWeight: fontWeight.heavy,
                      color: laser.main,
                      padding: "4px 10px",
                      border: `1.5px solid ${laser.main}`,
                    }}
                  >
                    {item.step}
                  </span>
                  <div>
                    <div
                      style={{
                        fontSize: 25,
                        fontWeight: fontWeight.bold,
                        color: strikeP > 0.5 ? withAlpha(form.text, 0.52) : form.text,
                      }}
                    >
                      {item.title}
                    </div>
                    <div style={{ ...tabularNums, fontSize: 17, color: withAlpha(form.text, 0.65), marginTop: 3 }}>
                      {item.detail}
                    </div>
                  </div>
                </div>

                {/* Trazo láser de tachado */}
                <div
                  style={{
                    position: "absolute",
                    left: 16,
                    top: "50%",
                    height: 3.5,
                    width: `${strikeP * 92}%`,
                    backgroundColor: laser.main,
                    rotate: "-1.4deg",
                    pointerEvents: "none",
                  }}
                />
              </div>
            );
          })}
        </PanelCard>

        {/* Puente central */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              ...tabularNums,
              width: 52,
              height: 52,
              border: `2px solid ${form.border}`,
              backgroundColor: arrowP > 0.5 ? laser.main : form.background,
              color: arrowP > 0.5 ? "#FFFFFF" : form.text,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: fontWeight.heavy,
              scale: lerp(0.8, 1, arrowP || 1),
            }}
          >
            →
          </div>
        </div>

        {/* Columna derecha: Flujo Automatizado con MCP (#56D364) */}
        <PanelCard
          tone="light"
          accentColor={semantic.allowed}
          eyebrow="AUTOMATIZADO CON MCP"
          title="ChatGPT → MCP → Tus Endpoints"
          headerRight={
            <StatusBadge status="ALLOWED" label="VALIDADO" tone="light" size="sm" delaySec={mcpRevealStart + 1.6} />
          }
          delaySec={mcpRevealStart}
          padding={24}
          bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}
        >
          {MCP_STEPS.map((item, idx) => {
            const delay = mcpRevealStart + 0.35 + idx * 0.45;
            const itemIn = springIn({ frame, fps, delaySec: delay, preset: "gentle" });
            const checkIn = springIn({ frame, fps, delaySec: delay + 0.3, preset: "snappy" });
            return (
              <div
                key={item.step}
                style={{
                  padding: "16px 20px",
                  border: `1.5px solid ${form.border}`,
                  backgroundColor: withAlpha(semantic.allowed, 0.14),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 14,
                  opacity: itemIn,
                  translate: `0px ${lerp(18, 0, itemIn)}px`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span
                    style={{
                      ...tabularNums,
                      fontSize: 18,
                      fontWeight: fontWeight.heavy,
                      color: form.text,
                      backgroundColor: semantic.allowed,
                      padding: "4px 10px",
                      border: `1.5px solid ${form.border}`,
                    }}
                  >
                    {item.step}
                  </span>
                  <div>
                    <div style={{ fontSize: 25, fontWeight: fontWeight.bold, color: form.text }}>{item.title}</div>
                    <div style={{ ...tabularNums, fontSize: 17, color: withAlpha(form.text, 0.72), marginTop: 3 }}>
                      {item.detail}
                    </div>
                  </div>
                </div>
                <span
                  style={{
                    ...tabularNums,
                    fontSize: 24,
                    fontWeight: fontWeight.heavy,
                    color: "#1B7F37",
                    scale: checkIn,
                  }}
                >
                  ✓
                </span>
              </div>
            );
          })}
        </PanelCard>
      </div>
    </FormCutLayout>
  );
};

// ── Bloque 1.3 (16.0 – 25.0 s): Arquitectura Puente ────────────────────────
interface BridgeNodeSpec {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly detail: string;
  readonly subdetail: string;
  readonly accent: string;
  readonly delaySec: number;
}

const BRIDGE_NODES: readonly BridgeNodeSpec[] = [
  {
    id: "client",
    eyebrow: "CLIENTE IA REMOTO",
    title: "ChatGPT Web / Móvil",
    detail: "Intención en lenguaje natural",
    subdetail: "Authorization: Bearer <jwt>",
    accent: semantic.mcp,
    delaySec: 0.25,
  },
  {
    id: "transport",
    eyebrow: "TRANSPORTE REMOTO",
    title: "POST /mcp",
    detail: "Streamable HTTP · JSON-RPC 2.0",
    subdetail: "stateless_http=True",
    accent: laser.main,
    delaySec: 0.75,
  },
  {
    id: "mcp-layer",
    eyebrow: "ADAPTADOR DE PROTOCOLO",
    title: "Capa MCP",
    detail: "Guardia OAuth 2.1 + RBAC + DTO",
    subdetail: "app/mcp/server.py",
    accent: laser.main,
    delaySec: 1.25,
  },
  {
    id: "backend",
    eyebrow: "TU SISTEMA EN PRODUCCIÓN",
    title: "Backend + PostgreSQL",
    detail: "RucService + tablas rucs / audit_logs",
    subdetail: "Misma lógica de negocio",
    accent: semantic.allowed,
    delaySec: 1.75,
  },
];

const ArchitectureBridgeBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headerIn = springIn({ frame, fps, delaySec: 0.15, preset: "soft" });
  const sqlBanIn = springIn({ frame, fps, delaySec: 2.6, preset: "gentle" });

  // Centros aproximados de conectores entre los 4 nodos en el lienzo 1920x1080.
  const connectorY = 505;
  const seg1 = [
    { x: 465, y: connectorY },
    { x: 525, y: connectorY },
  ];
  const seg2 = [
    { x: 930, y: connectorY },
    { x: 990, y: connectorY },
  ];
  const seg3 = [
    { x: 1395, y: connectorY },
    { x: 1455, y: connectorY },
  ];

  return (
    <CadGridBackground focal={{ x: 52, y: 50 }} haloIntensity={0.6}>
      {/* Trazos láser entre los 4 nodos */}
      <LaserPath points={seg1} startSec={0.6} drawSec={0.45} arrow />
      <LaserPath points={seg2} startSec={1.1} drawSec={0.45} arrow />
      <LaserPath points={seg3} startSec={1.6} drawSec={0.45} color={semantic.allowed} arrow />

      {/* Paquetes JSON-RPC viajando en carriles despejados sobre y bajo los nodos */}
      <DataPacket
        from={{ x: 240, y: 318 }}
        via={[
          { x: 725, y: 318 },
          { x: 1190, y: 318 },
        ]}
        to={{ x: 1680, y: 318 }}
        startSec={2.1}
        durationSec={2.8}
        label="JSON-RPC · tools/call"
        color={laser.main}
        style={{ zIndex: 10 }}
      />
      <DataPacket
        from={{ x: 1680, y: 748 }}
        via={[
          { x: 1190, y: 748 },
          { x: 725, y: 748 },
        ]}
        to={{ x: 240, y: 748 }}
        startSec={5.0}
        durationSec={2.6}
        label="200 OK · RucDetailDTO"
        color={semantic.allowed}
        style={{ zIndex: 10 }}
      />
      <DataPacket
        from={{ x: 240, y: 318 }}
        via={[{ x: 960, y: 318 }]}
        to={{ x: 1680, y: 318 }}
        startSec={6.8}
        durationSec={2.0}
        label="POST /mcp · Bearer JWT"
        color={semantic.mcp}
        style={{ zIndex: 10 }}
      />

      <SafeArea style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        {/* Encabezado */}
        <div style={{ opacity: headerIn, translate: `0px ${lerp(16, 0, headerIn)}px` }}>
          <div
            style={{
              ...tabularNums,
              fontSize: fontSize.micro,
              color: laser.main,
              fontWeight: fontWeight.bold,
              letterSpacing: letterSpacing.hud,
            }}
          >
            ARQUITECTURA PUENTE · STREAMABLE HTTP
          </div>
          <div
            style={{
              fontFamily: fonts.sans,
              fontSize: 48,
              fontWeight: fontWeight.heavy,
              color: cad.textPrimary,
              marginTop: 6,
            }}
          >
            Un canal tipado e inspeccionable delante de tu backend
          </div>
        </div>

        {/* 4 nodos horizontales */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 56, alignItems: "stretch" }}>
          {BRIDGE_NODES.map((node, idx) => {
            const activeWave = ((frame / fps - idx * 0.55) % 2.4 + 2.4) % 2.4 < 0.75;
            return (
              <PanelCard
                key={node.id}
                eyebrow={node.eyebrow}
                title={node.title}
                accentColor={node.accent}
                delaySec={node.delaySec}
                active={activeWave}
                padding={22}
                style={{ minHeight: 270 }}
                bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}
              >
                <div style={{ fontSize: 21, color: cad.textPrimary, lineHeight: 1.35, fontWeight: fontWeight.medium }}>
                  {node.detail}
                </div>
                <div
                  style={{
                    ...tabularNums,
                    padding: "8px 12px",
                    borderRadius: radius.sm,
                    backgroundColor: withAlpha(cad.background, 0.8),
                    border: `1px solid ${withAlpha(node.accent, 0.45)}`,
                    color: node.accent,
                    fontSize: 15,
                    fontWeight: fontWeight.semibold,
                  }}
                >
                  {node.subdetail}
                </div>
              </PanelCard>
            );
          })}
        </div>

        {/* Franja inferior: prohibición explícita de SQL directo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 26px",
            borderRadius: radius.md,
            backgroundColor: withAlpha(semantic.denied, 0.08),
            border: `1.5px dashed ${withAlpha(semantic.denied, 0.65)}`,
            fontFamily: fonts.sans,
            opacity: sqlBanIn,
            translate: `0px ${lerp(18, 0, sqlBanIn)}px`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <StatusBadge status="FORBIDDEN" label="SQL DIRECTO BLOQUEADO" size="sm" delaySec={2.7} />
            <span style={{ fontSize: 22, color: cad.textPrimary, fontWeight: fontWeight.medium }}>
              El modelo jamás recibe credenciales de PostgreSQL ni ejecuta cadenas SQL libres.
            </span>
          </div>
          <span style={{ ...tabularNums, fontSize: 16, color: cad.textSecondary }}>Zero Trust by design</span>
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloques 1.4 y 1.5 (25.0 – 32.0 s): Cierre de Concepto + Margen ─────────
const ConceptClosureBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = springIn({ frame, fps, delaySec: 0.2, preset: "gentle" });
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.6);

  const PILLARS = [
    { label: "01 · NO REEMPLAZA TU APP", desc: "Tu web, APIs REST y base de datos siguen intactas", color: semantic.mcp },
    { label: "02 · CERO ACCESO SQL", desc: "La IA nunca toca tablas ni conexiones internas", color: semantic.denied },
    { label: "03 · HERRAMIENTAS TIPADAS", desc: "Reutiliza tus servicios y validaciones actuales", color: semantic.allowed },
  ] as const;

  return (
    <CadGridBackground perspective focal={{ x: 50, y: 48 }} haloIntensity={0.65}>
      <SafeArea style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 32 }}>
        <div
          style={{
            position: "relative",
            padding: "44px 56px",
            borderRadius: radius.lg,
            backgroundColor: cad.surface,
            border: `1.5px solid ${laser.main}`,
            boxShadow: `${shadows.elevation2}, 0 0 ${Math.round(24 + 14 * pulse)}px ${withAlpha(laser.main, 0.26)}`,
            fontFamily: fonts.sans,
            opacity: cardIn,
            translate: `0px ${lerp(24, 0, cardIn)}px`,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              height: 4,
              width: `${cardIn * 100}%`,
              backgroundColor: laser.main,
            }}
          />

          <div
            style={{
              ...tabularNums,
              fontSize: fontSize.micro,
              color: laser.main,
              fontWeight: fontWeight.bold,
              letterSpacing: letterSpacing.hud,
              marginBottom: 18,
            }}
          >
            DEFINICIÓN CLAVE · QUÉ ES MCP EN TU EMPRESA
          </div>

          <div
            style={{
              fontSize: 52,
              fontWeight: fontWeight.heavy,
              lineHeight: 1.16,
              letterSpacing: letterSpacing.tight,
              color: cad.textPrimary,
            }}
          >
            MCP <span style={{ color: laser.main }}>no reemplaza tu sistema</span> ni da acceso SQL a la IA: expone{" "}
            <span style={{ color: semantic.allowed }}>herramientas tipadas</span> sobre la lógica que ya tienes.
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
          {PILLARS.map((p, idx) => {
            const pIn = springIn({ frame, fps, delaySec: 0.75 + idx * 0.25, preset: "gentle" });
            return (
              <div
                key={p.label}
                style={{
                  padding: "22px 26px",
                  borderRadius: radius.md,
                  backgroundColor: cad.surface,
                  border: `1px solid ${withAlpha(p.color, 0.6)}`,
                  opacity: pIn,
                  translate: `0px ${lerp(20, 0, pIn)}px`,
                  fontFamily: fonts.sans,
                }}
              >
                <div style={{ ...tabularNums, fontSize: 15, fontWeight: fontWeight.bold, color: p.color }}>
                  {p.label}
                </div>
                <div style={{ fontSize: 22, color: cad.textPrimary, marginTop: 8, fontWeight: fontWeight.medium }}>
                  {p.desc}
                </div>
              </div>
            );
          })}
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

/**
 * Escena 1 (`32.0 s` | `1920 f` @60fps):
 * Qué es MCP — Apertura CAD, corte claro `FORM 01` (Manual vs. MCP), arquitectura
 * puente `ChatGPT -> POST /mcp -> Capa MCP -> Backend` y tarjeta de cierre conceptual.
 */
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
      <Sequence name="1.3 Arquitectura Puente" from={sec(16.0, fps)} durationInFrames={sec(9.0, fps)}>
        <ArchitectureBridgeBlock />
      </Sequence>
      <Sequence name="1.4-1.5 Cierre y Margen" from={sec(25.0, fps)} durationInFrames={sec(7.0, fps)}>
        <ConceptClosureBlock />
      </Sequence>
    </AbsoluteFill>
  );
};
