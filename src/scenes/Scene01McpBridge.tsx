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
  progressBetween,
  springIn,
} from "../components/primitives";
import { sec } from "../config/timeline";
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

// ── Bloque 1.1 (0.0 – 5.0 s): Apertura Editorial + Diagrama Arquitectónico ──
const OpeningHookBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftIn = springIn({ frame, fps, delaySec: 0.2, preset: "soft" });
  const stageIn = springIn({ frame, fps, delaySec: 0.3, preset: "gentle" });
  const nodeClientIn = springIn({ frame, fps, delaySec: 0.32, preset: "gentle" });
  const nodeMcpIn = springIn({ frame, fps, delaySec: 0.62, preset: "gentle" });
  const nodeBackIn = springIn({ frame, fps, delaySec: 0.95, preset: "gentle" });

  // Sincronizado con s01-02 (2.55 s): "sin exponer tu base de datos?"
  const shieldIn = springIn({ frame, fps, delaySec: 2.25, preset: "snappy" });
  const bypassDraw = progressBetween(frame, fps, 2.05, 2.55, EASE.inOut);

  const rail1Draw = progressBetween(frame, fps, 0.48, 0.92, EASE.out);
  const rail2Draw = progressBetween(frame, fps, 1.12, 1.58, EASE.out);

  // Pulsos viajeros determinísticos sobre los carriles verticales (x = 270)
  const req1P = progressBetween(frame, fps, 0.72, 1.88, EASE.inOut);
  const req2P = progressBetween(frame, fps, 2.95, 4.15, EASE.inOut);
  const activeReqP = frame < sec(2.4, fps) ? req1P : req2P;
  const showReqOrb = (frame >= sec(0.72, fps) && frame <= sec(1.92, fps)) || (frame >= sec(2.95, fps) && frame <= sec(4.2, fps));

  const val1P = progressBetween(frame, fps, 1.55, 2.65, EASE.inOut);
  const val2P = progressBetween(frame, fps, 3.75, 4.78, EASE.inOut);
  const activeValP = frame < sec(3.2, fps) ? val1P : val2P;
  const showValOrb = (frame >= sec(1.55, fps) && frame <= sec(2.7, fps)) || (frame >= sec(3.75, fps) && frame <= sec(4.82, fps));

  const mcpGlow = 0.5 + 0.5 * oscillate(frame, fps, 2.2);

  const GUARD_PILLS = [
    { label: "OAuth 2.1", color: semantic.mcp, at: 0.95 },
    { label: "DTO Mod-11", color: semantic.allowed, at: 1.2 },
    { label: "RBAC", color: laser.main, at: 1.45 },
  ] as const;

  return (
    <CadGridBackground perspective focal={{ x: 68, y: 46 }} haloIntensity={0.62}>
      <SafeArea style={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center", gap: 40 }}>
        {/* Columna izquierda: Gancho conciso (aprobado de 432121d) */}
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
              fontSize: 80,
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

        {/* Columna derecha: Flujo arquitectónico Cliente -> Capa MCP -> Backend + Escudo BD */}
        <div
          style={{
            position: "relative",
            width: 860,
            height: 680,
            justifySelf: "end",
            opacity: stageIn,
            scale: lerp(0.96, 1, stageIn),
            fontFamily: fonts.sans,
          }}
        >
          {/* Rieles SVG calibrados al mismo sistema de coordenadas 860x680 */}
          <svg
            viewBox="0 0 860 680"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}
          >
            {/* Carril 1: ChatGPT (270, 134) -> Capa MCP (270, 248) */}
            <line
              x1={270}
              y1={134}
              x2={270}
              y2={lerp(134, 244, rail1Draw)}
              stroke={laser.main}
              strokeWidth={3}
            />
            {rail1Draw > 0.85 ? (
              <polygon points="270,250 263,238 277,238" fill={laser.main} />
            ) : null}

            {/* Carril 2: Capa MCP (270, 404) -> Tu Backend (270, 506) */}
            <line
              x1={270}
              y1={404}
              x2={270}
              y2={lerp(404, 502, rail2Draw)}
              stroke={semantic.allowed}
              strokeWidth={3}
            />
            {rail2Draw > 0.85 ? (
              <polygon points="270,508 263,496 277,496" fill={semantic.allowed} />
            ) : null}

            {/* Intento de ruta directa ChatGPT -> PostgreSQL bloqueado en seco (flanco derecho) */}
            <path
              d="M 520 78 L 700 78 L 700 302"
              fill="none"
              stroke={semantic.denied}
              strokeWidth={2.2}
              strokeDasharray="7 7"
              opacity={0.85 * bypassDraw}
            />
            {/* Tramo inferior cortado tras el escudo */}
            <line
              x1={700}
              y1={368}
              x2={700}
              y2={508}
              stroke={withAlpha(semantic.denied, 0.16 * bypassDraw)}
              strokeWidth={2}
              strokeDasharray="4 8"
            />

            {/* Pulso JSON-RPC viajando hacia /mcp */}
            {showReqOrb ? (
              <g>
                <circle cx={270} cy={lerp(144, 238, activeReqP)} r={15} fill={withAlpha(laser.main, 0.25)} />
                <circle cx={270} cy={lerp(144, 238, activeReqP)} r={6.5} fill={laser.main} />
              </g>
            ) : null}

            {/* Pulso validado viajando hacia Tu Backend */}
            {showValOrb ? (
              <g>
                <circle cx={270} cy={lerp(414, 496, activeValP)} r={15} fill={withAlpha(semantic.allowed, 0.25)} />
                <circle cx={270} cy={lerp(414, 496, activeValP)} r={6.5} fill={semantic.allowed} />
              </g>
            ) : null}
          </svg>

          {/* Etiqueta flotante carril 1 */}
          <div
            style={{
              position: "absolute",
              left: 292,
              top: 174,
              ...tabularNums,
              fontSize: 15,
              fontWeight: fontWeight.semibold,
              padding: "5px 12px",
              borderRadius: radius.pill,
              backgroundColor: withAlpha(cad.surface, 0.92),
              border: `1px solid ${withAlpha(laser.main, 0.6)}`,
              color: cad.textPrimary,
              opacity: rail1Draw,
            }}
          >
            POST /mcp · JSON-RPC
          </div>

          {/* Etiqueta flotante carril 2 */}
          <div
            style={{
              position: "absolute",
              left: 292,
              top: 438,
              ...tabularNums,
              fontSize: 15,
              fontWeight: fontWeight.semibold,
              padding: "5px 12px",
              borderRadius: radius.pill,
              backgroundColor: withAlpha(cad.surface, 0.92),
              border: `1px solid ${withAlpha(semantic.allowed, 0.6)}`,
              color: semantic.allowed,
              opacity: rail2Draw,
            }}
          >
            tools/call validado
          </div>

          {/* Nodo 1: Cliente IA (ChatGPT) */}
          <div
            style={{
              position: "absolute",
              left: 20,
              top: 22,
              width: 500,
              height: 112,
              padding: "18px 24px",
              boxSizing: "border-box",
              borderRadius: radius.lg,
              backgroundColor: cad.surface,
              border: `1.5px solid ${withAlpha(semantic.mcp, 0.8)}`,
              boxShadow: shadows.elevation1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              opacity: nodeClientIn,
              translate: `0px ${lerp(-18, 0, nodeClientIn)}px`,
            }}
          >
            <div>
              <div style={{ ...tabularNums, fontSize: 14, color: semantic.mcp, fontWeight: fontWeight.bold, letterSpacing: letterSpacing.wide }}>
                ● CLIENTE IA REMOTO
              </div>
              <div style={{ fontSize: 32, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 4 }}>
                ChatGPT
              </div>
            </div>
            <span
              style={{
                ...tabularNums,
                fontSize: 15,
                padding: "6px 12px",
                borderRadius: radius.sm,
                backgroundColor: withAlpha(semantic.mcp, 0.12),
                border: `1px solid ${withAlpha(semantic.mcp, 0.5)}`,
                color: semantic.mcp,
                fontWeight: fontWeight.semibold,
              }}
            >
              Web / Móvil
            </span>
          </div>

          {/* Nodo 2: Capa MCP (Guardia intermedia) */}
          <div
            style={{
              position: "absolute",
              left: 20,
              top: 250,
              width: 500,
              height: 154,
              padding: "18px 24px",
              boxSizing: "border-box",
              borderRadius: radius.lg,
              backgroundColor: cad.surface,
              border: `2px solid ${laser.main}`,
              boxShadow: `${shadows.elevation2}, 0 0 ${Math.round(18 + 12 * mcpGlow)}px ${withAlpha(laser.main, 0.28)}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              opacity: nodeMcpIn,
              scale: lerp(0.96, 1, nodeMcpIn),
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ ...tabularNums, fontSize: 14, color: laser.main, fontWeight: fontWeight.bold, letterSpacing: letterSpacing.wide }}>
                  ● PUENTE DE SEGURIDAD
                </div>
                <div style={{ fontSize: 32, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 2 }}>
                  Capa MCP
                </div>
              </div>
              <span
                style={{
                  ...tabularNums,
                  fontSize: 16,
                  padding: "6px 12px",
                  borderRadius: radius.sm,
                  backgroundColor: withAlpha(laser.main, 0.14),
                  border: `1px solid ${withAlpha(laser.main, 0.65)}`,
                  color: laser.main,
                  fontWeight: fontWeight.bold,
                }}
              >
                POST /mcp
              </span>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              {GUARD_PILLS.map((pill) => {
                const pIn = springIn({ frame, fps, delaySec: pill.at, preset: "snappy" });
                return (
                  <span
                    key={pill.label}
                    style={{
                      ...tabularNums,
                      fontSize: 14,
                      fontWeight: fontWeight.semibold,
                      padding: "5px 11px",
                      borderRadius: radius.sm,
                      backgroundColor: withAlpha(pill.color, 0.12),
                      border: `1px solid ${withAlpha(pill.color, 0.55)}`,
                      color: pill.color,
                      opacity: pIn,
                      scale: lerp(0.9, 1, pIn),
                    }}
                  >
                    ✓ {pill.label}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Escudo lateral: bloqueo explícito de SQL directo */}
          <div
            style={{
              position: "absolute",
              left: 560,
              top: 302,
              width: 280,
              padding: "12px 16px",
              boxSizing: "border-box",
              borderRadius: radius.md,
              backgroundColor: withAlpha("#1A1014", 0.96),
              border: `1.5px solid ${semantic.denied}`,
              boxShadow: `0 0 22px ${withAlpha(semantic.denied, 0.28)}`,
              display: "flex",
              alignItems: "center",
              gap: 10,
              opacity: shieldIn,
              scale: lerp(0.86, 1, shieldIn),
            }}
          >
            <span
              style={{
                ...tabularNums,
                width: 28,
                height: 28,
                borderRadius: radius.sm,
                backgroundColor: withAlpha(semantic.denied, 0.2),
                color: semantic.denied,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 17,
                fontWeight: fontWeight.heavy,
                flexShrink: 0,
              }}
            >
              ✕
            </span>
            <div>
              <div style={{ ...tabularNums, fontSize: 14, fontWeight: fontWeight.bold, color: semantic.denied }}>
                SIN SQL DIRECTO
              </div>
              <div style={{ fontSize: 14, color: cad.textSecondary }}>
                BD aislada de la IA
              </div>
            </div>
          </div>

          {/* Nodo 3: Perímetro interno (Tu Backend -> PostgreSQL) */}
          <div
            style={{
              position: "absolute",
              left: 20,
              top: 508,
              width: 820,
              height: 148,
              padding: "18px 24px",
              boxSizing: "border-box",
              borderRadius: radius.lg,
              backgroundColor: cad.surface,
              border: `1.5px solid ${withAlpha(semantic.allowed, 0.72)}`,
              boxShadow: shadows.elevation2,
              display: "grid",
              gridTemplateColumns: "1.1fr 64px 0.9fr",
              alignItems: "center",
              opacity: nodeBackIn,
              translate: `0px ${lerp(20, 0, nodeBackIn)}px`,
            }}
          >
            <div>
              <div style={{ ...tabularNums, fontSize: 14, color: semantic.allowed, fontWeight: fontWeight.bold, letterSpacing: letterSpacing.wide }}>
                ● TU SISTEMA ACTUAL
              </div>
              <div style={{ fontSize: 30, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 4 }}>
                Tu Backend
              </div>
              <div style={{ fontSize: 17, color: cad.textSecondary, marginTop: 2 }}>
                Endpoints y servicios de negocio
              </div>
            </div>

            <div style={{ ...tabularNums, textAlign: "center", color: semantic.allowed, fontSize: 24, fontWeight: fontWeight.bold }}>
              →
            </div>

            <div
              style={{
                padding: "14px 18px",
                borderRadius: radius.md,
                backgroundColor: withAlpha(cad.background, 0.82),
                border: `1px solid ${withAlpha(semantic.allowed, 0.45)}`,
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <svg width="34" height="38" viewBox="0 0 34 38" style={{ flexShrink: 0 }}>
                <ellipse cx="17" cy="8" rx="14" ry="5.5" fill={withAlpha(semantic.allowed, 0.2)} stroke={semantic.allowed} strokeWidth="1.8" />
                <path d="M3 8 V29 C3 32 9.3 34.5 17 34.5 C24.7 34.5 31 32 31 29 V8" fill="none" stroke={semantic.allowed} strokeWidth="1.8" />
                <path d="M3 18.5 C3 21.5 9.3 24 17 24 C24.7 24 31 21.5 31 18.5" fill="none" stroke={withAlpha(semantic.allowed, 0.65)} strokeWidth="1.5" />
              </svg>
              <div>
                <div style={{ ...tabularNums, fontSize: 21, fontWeight: fontWeight.bold, color: cad.textPrimary }}>
                  PostgreSQL
                </div>
                <div style={{ ...tabularNums, fontSize: 14, color: semantic.allowed }}>
                  Protegida detrás
                </div>
              </div>
            </div>
          </div>
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloque 1.2 (5.0 – 16.0 s): Corte Claro FORM 01 (Manual vs. MCP) ────────
// Marcas locales (local 0.0 s = global 5.0 s):
// - 0.08–2.75 s ("Hoy, registrar un RUC implica buscarlo en la web,") -> tacha 01 al cerrar frase (2.30 s)
// - 2.75–5.65 s ("copiar cada campo y tipearlo a mano en tu sistema.") -> tacha 02 (3.60 s), 03 (4.50 s), 04 (5.10 s)
// - 5.90–8.45 s ("Con MCP, un lenguaje natural en el chat") -> activa Con MCP 01 (5.90 s) y 02 (7.25 s)
// - 8.45–10.90 s ("ejecuta tus propios endpoints de forma segura.") -> activa 03 (8.45 s)
const MANUAL_STEPS = [
  { code: "01", label: "Buscar el RUC", strikeAtSec: 2.3 },
  { code: "02", label: "Copiar los campos", strikeAtSec: 3.6 },
  { code: "03", label: "Abrir el formulario", strikeAtSec: 4.5 },
  { code: "04", label: "Volver a escribir los datos", strikeAtSec: 5.1 },
] as const;

const MCP_STEPS = [
  { code: "01", label: "Pides el registro en ChatGPT", activeAtSec: 5.9 },
  { code: "02", label: "El cliente invoca la herramienta", activeAtSec: 7.25 },
  { code: "03", label: "Tu backend valida y guarda", activeAtSec: 8.45 },
] as const;

const Form01ManualVsMcpBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const arrowActiveP = clampInterpolate(frame, [sec(5.58, fps), sec(5.92, fps)], [0, 1], EASE.inOut);

  return (
    <FormCutLayout
      formLabel="FORM 01"
      kicker="COMPARATIVA OPERATIVA · FLUJO MANUAL VS. MCP"
      title="Registrar un RUC"
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 68px 1fr", gap: 0, height: "100%" }}>
        {/* Izquierda: Proceso manual */}
        <PanelCard
          tone="light"
          accentColor={laser.main}
          title="Proceso manual"
          headerRight={<StatusBadge status="DENIED" label="FRICCIÓN" tone="light" size="sm" delaySec={2.3} />}
          delaySec={0.12}
          padding={24}
          bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}
        >
          {MANUAL_STEPS.map((item, idx) => {
            const rowIn = springIn({ frame, fps, delaySec: 0.22 + idx * 0.12, preset: "gentle" });
            const strikeP = clampInterpolate(
              frame,
              [sec(item.strikeAtSec, fps), sec(item.strikeAtSec + 0.38, fps)],
              [0, 1],
              EASE.inOut,
            );
            return (
              <div
                key={item.code}
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "16px 20px",
                  border: `1.5px solid ${withAlpha(form.border, 0.78)}`,
                  backgroundColor: withAlpha(form.muted, 0.24),
                  opacity: rowIn,
                  translate: `0px ${lerp(12, 0, rowIn)}px`,
                }}
              >
                <span
                  style={{
                    ...tabularNums,
                    fontSize: 18,
                    fontWeight: fontWeight.heavy,
                    color: laser.main,
                    padding: "4px 10px",
                    border: `1.5px solid ${laser.main}`,
                    backgroundColor: withAlpha(form.background, 0.7),
                  }}
                >
                  {item.code}
                </span>
                <span
                  style={{
                    position: "relative",
                    fontSize: 28,
                    fontWeight: fontWeight.semibold,
                    color: strikeP > 0.6 ? withAlpha(form.text, 0.5) : form.text,
                  }}
                >
                  {item.label}
                  <span
                    style={{
                      position: "absolute",
                      left: -4,
                      top: "52%",
                      height: 3.5,
                      width: `${strikeP * 104}%`,
                      backgroundColor: laser.main,
                      pointerEvents: "none",
                    }}
                  />
                </span>
              </div>
            );
          })}
        </PanelCard>

        {/* Conector central -> */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              ...tabularNums,
              width: 48,
              height: 48,
              border: `2px solid ${form.border}`,
              backgroundColor: arrowActiveP > 0.5 ? laser.main : withAlpha(form.background, 0.85),
              color: arrowActiveP > 0.5 ? "#FFFFFF" : form.text,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: fontWeight.heavy,
              scale: lerp(0.92, 1.04, arrowActiveP),
            }}
          >
            →
          </div>
        </div>

        {/* Derecha: Con MCP */}
        <PanelCard
          tone="light"
          accentColor={semantic.allowed}
          title="Con MCP"
          headerRight={<StatusBadge status="ALLOWED" label="VALIDADO" tone="light" size="sm" delaySec={8.6} />}
          delaySec={0.24}
          padding={24}
          bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}
        >
          {MCP_STEPS.map((item) => {
            const stepP = springIn({ frame, fps, delaySec: item.activeAtSec, preset: "snappy" });
            const active = frame >= sec(item.activeAtSec, fps);
            return (
              <div
                key={item.code}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "20px 22px",
                  border: `1.5px solid ${active ? form.border : withAlpha(form.border, 0.35)}`,
                  backgroundColor: active ? withAlpha(semantic.allowed, 0.15) : withAlpha(form.background, 0.35),
                  opacity: active ? 1 : 0.44,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <span
                    style={{
                      ...tabularNums,
                      fontSize: 18,
                      fontWeight: fontWeight.heavy,
                      color: form.text,
                      backgroundColor: active ? semantic.allowed : withAlpha(form.muted, 0.5),
                      padding: "4px 10px",
                      border: `1.5px solid ${form.border}`,
                    }}
                  >
                    {item.code}
                  </span>
                  <span style={{ fontSize: 28, fontWeight: fontWeight.semibold, color: form.text }}>
                    {item.label}
                  </span>
                </div>
                <span
                  style={{
                    ...tabularNums,
                    fontSize: 24,
                    fontWeight: fontWeight.heavy,
                    color: "#1B7F37",
                    scale: active ? stepP : 0.5,
                    opacity: active ? 1 : 0.25,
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

// ── Bloque 1.3 (16.0 – 24.5 s): Arquitectura Puente (v1 animada + v2 concisa) ─
const BRIDGE_NODES = [
  {
    id: "client",
    eyebrow: "CLIENTE IA",
    title: "ChatGPT",
    subtitle: "Web / Móvil",
    chip: "Bearer <jwt>",
    accent: semantic.mcp,
    delaySec: 0.2,
  },
  {
    id: "transport",
    eyebrow: "TRANSPORTE HTTP",
    title: "POST /mcp",
    subtitle: "Streamable HTTP",
    chip: "stateless_http=True",
    accent: laser.main,
    delaySec: 0.55,
  },
  {
    id: "mcp-layer",
    eyebrow: "CAPA INTERMEDIA",
    title: "Capa MCP",
    subtitle: "OAuth · RBAC · DTO",
    chip: "app/mcp/server.py",
    accent: laser.main,
    delaySec: 0.9,
  },
  {
    id: "backend",
    eyebrow: "TU SISTEMA",
    title: "Tu Backend",
    subtitle: "Servicios + PostgreSQL",
    chip: "RucService",
    accent: semantic.allowed,
    delaySec: 1.25,
  },
] as const;

const ArchitectureBridgeBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headerIn = springIn({ frame, fps, delaySec: 0.15, preset: "soft" });
  // Sincronizado con s01-08 (local 5.52 s): "que valida todo antes de tocar tu backend y PostgreSQL."
  const sqlBanIn = springIn({ frame, fps, delaySec: 5.15, preset: "gentle" });

  // Centros exactos de los 3 espacios entre las 4 tarjetas (SafeArea x=50, w=1820, gap=56 -> cardW=413)
  const connectorY = 532;

  return (
    <CadGridBackground focal={{ x: 52, y: 50 }} haloIntensity={0.6}>
      {/* Trazos láser conectando los 4 nodos */}
      <LaserPath
        points={[
          { x: 465, y: connectorY },
          { x: 517, y: connectorY },
        ]}
        startSec={0.5}
        drawSec={0.4}
        arrow
      />
      <LaserPath
        points={[
          { x: 934, y: connectorY },
          { x: 986, y: connectorY },
        ]}
        startSec={0.88}
        drawSec={0.4}
        arrow
      />
      <LaserPath
        points={[
          { x: 1403, y: connectorY },
          { x: 1455, y: connectorY },
        ]}
        startSec={1.26}
        drawSec={0.4}
        color={semantic.allowed}
        arrow
      />

      {/* Carril superior (ida) e inferior (vuelta) rescatados de v1 */}
      <DataPacket
        from={{ x: 255, y: 332 }}
        via={[
          { x: 725, y: 332 },
          { x: 1195, y: 332 },
        ]}
        to={{ x: 1665, y: 332 }}
        startSec={1.2}
        durationSec={2.5}
        label="JSON-RPC · tools/call"
        color={laser.main}
        style={{ zIndex: 10 }}
      />
      <DataPacket
        from={{ x: 1665, y: 734 }}
        via={[
          { x: 1195, y: 734 },
          { x: 725, y: 734 },
        ]}
        to={{ x: 255, y: 734 }}
        startSec={3.8}
        durationSec={2.3}
        label="200 OK · RucDetailDTO"
        color={semantic.allowed}
        style={{ zIndex: 10 }}
      />
      <DataPacket
        from={{ x: 255, y: 332 }}
        via={[{ x: 960, y: 332 }]}
        to={{ x: 1665, y: 332 }}
        startSec={5.75}
        durationSec={2.1}
        label="POST /mcp · Bearer JWT"
        color={semantic.mcp}
        style={{ zIndex: 10 }}
      />

      <SafeArea style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        {/* Encabezado compacto */}
        <div style={{ opacity: headerIn, translate: `0px ${lerp(14, 0, headerIn)}px`, fontFamily: fonts.sans }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>
              ARQUITECTURA PUENTE · STREAMABLE HTTP
            </span>
          </div>
          <div style={{ fontSize: 52, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 6 }}>
            Un canal tipado delante de tu backend
          </div>
        </div>

        {/* 4 nodos horizontales con diseño rico de v1 y brevedad de v2 */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 56, alignItems: "stretch" }}>
          {BRIDGE_NODES.map((node, idx) => {
            const activeWave = ((frame / fps - idx * 0.55) % 2.4 + 2.4) % 2.4 < 0.75;
            return (
              <PanelCard
                key={node.id}
                eyebrow={node.eyebrow}
                accentColor={node.accent}
                delaySec={node.delaySec}
                active={activeWave}
                padding={24}
                style={{ minHeight: 242 }}
                bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}
              >
                <div>
                  <div style={{ fontSize: 34, fontWeight: fontWeight.heavy, color: cad.textPrimary, lineHeight: 1.1 }}>
                    {node.title}
                  </div>
                  <div style={{ fontSize: 20, color: cad.textSecondary, marginTop: 8, fontWeight: fontWeight.medium }}>
                    {node.subtitle}
                  </div>
                </div>

                <div
                  style={{
                    ...tabularNums,
                    padding: "7px 12px",
                    borderRadius: radius.sm,
                    backgroundColor: withAlpha(cad.background, 0.82),
                    border: `1px solid ${withAlpha(node.accent, 0.48)}`,
                    color: node.accent,
                    fontSize: 15,
                    fontWeight: fontWeight.semibold,
                    alignSelf: "flex-start",
                  }}
                >
                  {node.chip}
                </div>
              </PanelCard>
            );
          })}
        </div>

        {/* Franja inferior punteada rescatada de v1 y compactada */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 24px",
            borderRadius: radius.md,
            backgroundColor: withAlpha(semantic.denied, 0.08),
            border: `1.5px dashed ${withAlpha(semantic.denied, 0.65)}`,
            fontFamily: fonts.sans,
            opacity: sqlBanIn,
            translate: `0px ${lerp(16, 0, sqlBanIn)}px`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <StatusBadge status="FORBIDDEN" label="SQL DIRECTO BLOQUEADO" size="sm" delaySec={5.2} />
            <span style={{ fontSize: 21, color: cad.textPrimary, fontWeight: fontWeight.medium }}>
              La IA jamás recibe credenciales ni ejecuta consultas SQL libres.
            </span>
          </div>
          <span style={{ ...tabularNums, fontSize: 16, color: cad.textSecondary }}>Zero Trust</span>
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloques 1.4 y 1.5 (24.5 – 32.0 s): Definición Híbrida Colorida + Concisa ─
const ConceptClosureBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = springIn({ frame, fps, delaySec: 0.15, preset: "gentle" });
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.5);

  const PILLARS = [
    { label: "01 · TU APP INTACTA", desc: "Web, REST y BD sin cambios", color: semantic.mcp, delaySec: 0.55 },
    { label: "02 · CERO SQL DIRECTO", desc: "Sin credenciales para la IA", color: semantic.denied, delaySec: 1.85 },
    { label: "03 · TOOLS TIPADAS", desc: "Sobre tu propia lógica", color: semantic.allowed, delaySec: 3.65 },
  ] as const;

  return (
    <CadGridBackground perspective focal={{ x: 50, y: 48 }} haloIntensity={0.62}>
      <SafeArea style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 30 }}>
        <div
          style={{
            position: "relative",
            padding: "44px 54px",
            borderRadius: radius.lg,
            backgroundColor: cad.surface,
            border: `1.5px solid ${laser.main}`,
            boxShadow: `${shadows.elevation2}, 0 0 ${Math.round(22 + 12 * pulse)}px ${withAlpha(laser.main, 0.24)}`,
            fontFamily: fonts.sans,
            opacity: cardIn,
            translate: `0px ${lerp(22, 0, cardIn)}px`,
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
              marginBottom: 16,
            }}
          >
            DEFINICIÓN CLAVE · MODEL CONTEXT PROTOCOL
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
            MCP <span style={{ color: laser.main }}>no reemplaza tu sistema</span> ni abre tu base de datos: expone{" "}
            <span style={{ color: semantic.allowed }}>herramientas tipadas</span> sobre la lógica que ya tienes.
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
          {PILLARS.map((p) => {
            const pIn = springIn({ frame, fps, delaySec: p.delaySec, preset: "gentle" });
            return (
              <div
                key={p.label}
                style={{
                  padding: "22px 26px",
                  borderRadius: radius.md,
                  backgroundColor: cad.surface,
                  border: `1.5px solid ${withAlpha(p.color, 0.65)}`,
                  boxShadow: shadows.elevation1,
                  opacity: pIn,
                  translate: `0px ${lerp(18, 0, pIn)}px`,
                  fontFamily: fonts.sans,
                }}
              >
                <div style={{ ...tabularNums, fontSize: 16, fontWeight: fontWeight.bold, color: p.color }}>
                  {p.label}
                </div>
                <div style={{ fontSize: 24, color: cad.textPrimary, marginTop: 8, fontWeight: fontWeight.semibold }}>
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
