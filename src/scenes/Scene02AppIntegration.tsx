import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ToolCatalogGrid } from "../components/domain/ToolCatalogGrid";
import {
  CadGridBackground,
  CodeBlock,
  DataPacket,
  LaserPath,
  PanelCard,
  SafeArea,
  StatusBadge,
  lerp,
  oscillate,
  springIn,
} from "../components/primitives";
import { sec } from "../config/timeline";
import { MAIN_PY_SNIPPET, SEED_RUC } from "../data/fixtures";
import {
  cad,
  fontSize,
  fontWeight,
  fonts,
  laser,
  letterSpacing,
  radius,
  semantic,
  shadows,
  tabularNums,
  withAlpha,
} from "../theme/tokens";

// ── Bloque 2.1 (0.0 – 9.0 s): La App Base Ya Opera ─────────────────────────
const BaseAppAlreadyRunningBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Margen seguro de entrada: la escena arranca estable y despliega el modal tras 0.6 s.
  const bannerIn = springIn({ frame, fps, delaySec: 0.5, preset: "soft" });
  const dashIn = springIn({ frame, fps, delaySec: 0.65, preset: "gentle" });
  const modalIn = springIn({ frame, fps, delaySec: 2.3, preset: "gentle" });
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.2);

  const DTO_FIELDS = [
    { key: "ruc", val: SEED_RUC.ruc, req: true },
    { key: "razon_social", val: SEED_RUC.razonSocial, req: true },
    { key: "estado", val: "ACTIVO", req: true },
    { key: "condicion", val: "HABIDO", req: true },
    { key: "tipo_contribuyente", val: "E.I.R.L.", req: true },
    { key: "extra_data (JSONB)", val: '{ "origen": "seed" }', req: false },
  ] as const;

  return (
    <CadGridBackground focal={{ x: 46, y: 52 }} haloColor={semantic.mcp} haloIntensity={0.55}>
      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {/* Etiqueta editorial superior */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 24px",
            borderRadius: radius.md,
            backgroundColor: cad.surface,
            border: `1px solid ${cad.border}`,
            fontFamily: fonts.sans,
            opacity: bannerIn,
            translate: `0px ${lerp(14, 0, bannerIn)}px`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                ...tabularNums,
                padding: "5px 12px",
                borderRadius: 6,
                backgroundColor: withAlpha(semantic.mcp, 0.14),
                border: `1px solid ${withAlpha(semantic.mcp, 0.6)}`,
                color: semantic.mcp,
                fontSize: 16,
                fontWeight: fontWeight.bold,
              }}
            >
              PUNTO DE PARTIDA
            </span>
            <span style={{ fontSize: 26, fontWeight: fontWeight.bold, color: cad.textPrimary }}>
              Partimos de una aplicación real que ya registra y consulta RUCs manualmente
            </span>
          </div>
          <span style={{ ...tabularNums, fontSize: 16, color: cad.textSecondary }}>
            GET / · GET/POST /api/v1/rucs
          </span>
        </div>

        {/* Vista estilizada del Dashboard SSR + Modal "Registrar RUC" */}
        <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "1.18fr 0.82fr", gap: 28 }}>
          {/* Panel izquierdo: Dashboard SSR existente */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              backgroundColor: cad.surface,
              borderRadius: radius.lg,
              border: `1px solid ${cad.border}`,
              boxShadow: shadows.elevation2,
              fontFamily: fonts.sans,
              color: cad.textPrimary,
              opacity: dashIn,
              translate: `${lerp(-28, 0, dashIn)}px 0px`,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "16px 22px",
                borderBottom: `1px solid ${cad.border}`,
                backgroundColor: withAlpha(cad.background, 0.55),
              }}
            >
              <StatusBadge status="200" label="GET /" size="sm" delaySec={0.7} />
              <span style={{ fontSize: 22, fontWeight: fontWeight.bold }}>Padrón Corporativo RUC</span>
              <span style={{ flex: 1 }} />
              <span
                style={{
                  ...tabularNums,
                  padding: "6px 14px",
                  borderRadius: 6,
                  backgroundColor: laser.main,
                  color: "#FFFFFF",
                  fontSize: 15,
                  fontWeight: fontWeight.bold,
                  boxShadow: `0 0 ${Math.round(10 + 8 * pulse)}px ${withAlpha(laser.main, 0.45)}`,
                }}
              >
                + Registrar RUC
              </span>
            </div>

            <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 18, flex: 1 }}>
              {/* Rutas REST operativas */}
              <div style={{ display: "flex", gap: 12 }}>
                {["GET /", "GET /api/v1/rucs", "POST /api/v1/rucs", "GET /health"].map((rt) => (
                  <span
                    key={rt}
                    style={{
                      ...tabularNums,
                      fontSize: 15,
                      padding: "6px 12px",
                      borderRadius: 6,
                      backgroundColor: withAlpha(cad.background, 0.75),
                      border: `1px solid ${cad.border}`,
                      color: cad.textSecondary,
                    }}
                  >
                    {rt}
                  </span>
                ))}
              </div>

              {/* Tabla SSR con RUC semilla */}
              <div
                style={{
                  borderRadius: radius.md,
                  border: `1px solid ${cad.border}`,
                  backgroundColor: withAlpha(cad.background, 0.65),
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "180px 1fr 140px",
                    padding: "12px 18px",
                    borderBottom: `1px solid ${cad.border}`,
                    ...tabularNums,
                    fontSize: 14,
                    color: cad.textSecondary,
                    letterSpacing: letterSpacing.wide,
                  }}
                >
                  <span>RUC</span>
                  <span>RAZÓN SOCIAL</span>
                  <span>ESTADO</span>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "180px 1fr 140px",
                    alignItems: "center",
                    padding: "18px 18px",
                    backgroundColor: withAlpha(semantic.allowed, 0.06),
                  }}
                >
                  <span style={{ ...tabularNums, fontSize: 22, fontWeight: fontWeight.bold, color: semantic.mcp }}>
                    {SEED_RUC.ruc}
                  </span>
                  <span style={{ fontSize: 20, fontWeight: fontWeight.semibold }}>{SEED_RUC.razonSocial}</span>
                  <div>
                    <StatusBadge status="ACTIVO" size="sm" delaySec={0.9} />
                  </div>
                </div>
              </div>

              <div
                style={{
                  marginTop: "auto",
                  padding: "16px 18px",
                  borderRadius: radius.md,
                  border: `1px solid ${withAlpha(semantic.mcp, 0.45)}`,
                  backgroundColor: withAlpha(semantic.mcp, 0.07),
                  fontSize: 20,
                  color: cad.textPrimary,
                  lineHeight: 1.38,
                }}
              >
                Tu aplicación web y sus validaciones <strong>ya existen y operan en producción</strong> sin depender de
                ningún modelo de IA.
              </div>
            </div>
          </div>

          {/* Panel derecho: Modal "Registrar RUC" (14 campos de RucCreateDTO) */}
          <PanelCard
            eyebrow="POST /api/v1/rucs · RucCreateDTO"
            title='Modal Web "Registrar RUC" (14 campos)'
            accentColor={laser.main}
            delaySec={2.3}
            active={modalIn > 0.5}
            padding={22}
            bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {DTO_FIELDS.map((field, idx) => {
                const fIn = springIn({ frame, fps, delaySec: 2.5 + idx * 0.14, preset: "gentle" });
                return (
                  <div
                    key={field.key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "11px 14px",
                      borderRadius: radius.sm,
                      backgroundColor: withAlpha(cad.background, 0.78),
                      border: `1px solid ${field.req ? withAlpha(cad.border, 1) : withAlpha(semantic.mcp, 0.55)}`,
                      opacity: fIn,
                      translate: `0px ${lerp(12, 0, fIn)}px`,
                    }}
                  >
                    <span style={{ ...tabularNums, fontSize: 15, color: cad.textSecondary }}>
                      {field.key}
                      {field.req ? <span style={{ color: laser.main }}> *</span> : null}
                    </span>
                    <span
                      style={{
                        ...tabularNums,
                        fontSize: 15,
                        fontWeight: fontWeight.semibold,
                        color: field.req ? cad.textPrimary : semantic.mcp,
                      }}
                    >
                      {field.val}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: 12,
                borderTop: `1px solid ${cad.border}`,
                ...tabularNums,
                fontSize: 15,
                color: cad.textSecondary,
              }}
            >
              <span>5 obligatorios + 9 opcionales (extra_data JSONB)</span>
              <span style={{ color: semantic.allowed }}>Mismo DTO en MCP</span>
            </div>
          </PanelCard>
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloque 2.2 (9.0 – 19.0 s): Montaje de la Capa /mcp ─────────────────────
const MountMcpLayerBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mcpMountFocus = springIn({ frame, fps, delaySec: 4.2, preset: "gentle" });

  // Conectores internos del diagrama derecho (coordenadas en lienzo 1920x1080).
  return (
    <CadGridBackground focal={{ x: 72, y: 50 }} haloIntensity={0.6}>
      <LaserPath
        points={[
          { x: 1280, y: 335 },
          { x: 1415, y: 475 },
        ]}
        startSec={1.4}
        drawSec={0.6}
        color={semantic.mcp}
      />
      <LaserPath
        points={[
          { x: 1625, y: 335 },
          { x: 1495, y: 475 },
        ]}
        startSec={4.2}
        drawSec={0.6}
        color={laser.main}
        arrow
      />
      <LaserPath
        points={[
          { x: 1455, y: 615 },
          { x: 1455, y: 710 },
        ]}
        startSec={5.0}
        drawSec={0.5}
        color={semantic.allowed}
        arrow
      />
      <DataPacket
        from={{ x: 1625, y: 335 }}
        to={{ x: 1495, y: 475 }}
        startSec={4.7}
        durationSec={1.6}
        label="mcp_create_ruc"
        color={laser.main}
      />
      <DataPacket
        from={{ x: 1455, y: 615 }}
        to={{ x: 1455, y: 710 }}
        startSec={6.4}
        durationSec={1.5}
        label="SQLAlchemy async"
        color={semantic.allowed}
      />

      <SafeArea style={{ display: "grid", gridTemplateColumns: "1.12fr 0.88fr", gap: 32, alignItems: "stretch" }}>
        {/* Izquierda: CodeBlock de app/main.py con resaltado progresivo (inactivas al 35%) */}
        <CodeBlock
          path={MAIN_PY_SNIPPET.path}
          title="Un único monolito expone Web, REST y /mcp"
          language="python"
          lines={MAIN_PY_SNIPPET.lines}
          activeLines={[0, 4]}
          highlightSchedule={[
            { atSec: 0.3, lines: [0, 4] },
            { atSec: 2.0, lines: [6, 7, 8] },
            { atSec: 4.2, lines: [2, 10, 11] },
          ]}
          fontSize={20}
          headerRight={<StatusBadge status="MCP" label="stateless_http=True" size="sm" delaySec={4.2} pulse />}
        />

        {/* Derecha: Arquitectura de capa envolvente reutilizando RucService */}
        <PanelCard
          eyebrow="ARQUITECTURA DE CAPA ENVOLVENTE"
          title="Cero duplicación de reglas de negocio"
          accentColor={laser.main}
          delaySec={0.25}
          padding={26}
          bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 22 }}
        >
          {/* Nivel superior: 2 puertas de entrada */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <div
              style={{
                padding: "18px 18px",
                borderRadius: radius.md,
                backgroundColor: withAlpha(semantic.mcp, 0.09),
                border: `1.5px solid ${withAlpha(semantic.mcp, 0.65)}`,
              }}
            >
              <div style={{ ...tabularNums, fontSize: 13, color: semantic.mcp, fontWeight: fontWeight.bold }}>
                ENTRADA HUMANA ACTUAL
              </div>
              <div style={{ ...tabularNums, fontSize: 21, fontWeight: fontWeight.bold, marginTop: 6 }}>
                GET / · /api/v1/*
              </div>
              <div style={{ fontSize: 16, color: cad.textSecondary, marginTop: 4 }}>Dashboard SSR + API REST</div>
            </div>

            <div
              style={{
                padding: "18px 18px",
                borderRadius: radius.md,
                backgroundColor: withAlpha(laser.main, lerp(0.06, 0.16, mcpMountFocus)),
                border: `1.5px solid ${mcpMountFocus > 0.2 ? laser.main : cad.border}`,
                scale: lerp(0.96, 1.02, mcpMountFocus),
              }}
            >
              <div style={{ ...tabularNums, fontSize: 13, color: laser.main, fontWeight: fontWeight.bold }}>
                NUEVA CAPA ENVOLVENTE
              </div>
              <div style={{ ...tabularNums, fontSize: 21, fontWeight: fontWeight.bold, marginTop: 6 }}>
                POST /mcp
              </div>
              <div style={{ ...tabularNums, fontSize: 15, color: cad.textSecondary, marginTop: 4 }}>
                app/mcp/ · stateless_http=True
              </div>
            </div>
          </div>

          {/* Nivel central: RucService compartido */}
          <div
            style={{
              padding: "22px 24px",
              borderRadius: radius.md,
              backgroundColor: withAlpha(cad.background, 0.88),
              border: `1.5px solid ${withAlpha(semantic.allowed, 0.75)}`,
              textAlign: "center",
            }}
          >
            <div style={{ ...tabularNums, fontSize: 14, color: semantic.allowed, fontWeight: fontWeight.bold }}>
              NÚCLEO COMPARTIDO · app/services/ruc_service.py
            </div>
            <div style={{ ...tabularNums, fontSize: 28, fontWeight: fontWeight.heavy, marginTop: 6 }}>
              RucService + AuditService
            </div>
            <div style={{ fontSize: 18, color: cad.textSecondary, marginTop: 6 }}>
              Ambos canales ejecutan las mismas validaciones, permisos y auditoría
            </div>
          </div>

          {/* Nivel inferior: PostgreSQL */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 22px",
              borderRadius: radius.md,
              backgroundColor: withAlpha(cad.background, 0.72),
              border: `1px solid ${cad.border}`,
            }}
          >
            <div>
              <div style={{ ...tabularNums, fontSize: 14, color: cad.textSecondary }}>PERSISTENCIA TRANSACCIONAL</div>
              <div style={{ ...tabularNums, fontSize: 22, fontWeight: fontWeight.bold, marginTop: 2 }}>
                PostgreSQL · rucs (JSONB) + audit_logs
              </div>
            </div>
            <StatusBadge status="ALLOWED" label="0 CÓDIGO DUPLICADO" size="sm" delaySec={5.2} />
          </div>
        </PanelCard>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloques 2.3 y 2.4 (19.0 – 34.0 s): Catálogo de 5 Herramientas + Margen ─
const FiveToolsCatalogBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = springIn({ frame, fps, delaySec: 0.15, preset: "soft" });

  return (
    <CadGridBackground focal={{ x: 50, y: 55 }} haloIntensity={0.55}>
      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            fontFamily: fonts.sans,
            opacity: headIn,
            translate: `0px ${lerp(14, 0, headIn)}px`,
          }}
        >
          <div>
            <div
              style={{
                ...tabularNums,
                fontSize: fontSize.micro,
                color: laser.main,
                fontWeight: fontWeight.bold,
                letterSpacing: letterSpacing.hud,
              }}
            >
              CATÁLOGO CONTROLADO · app/mcp/server.py
            </div>
            <div style={{ fontSize: 44, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 4 }}>
              Cinco herramientas explícitas con anotaciones de seguridad
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <StatusBadge status="read_only_hint" size="sm" delaySec={0.4} />
            <StatusBadge status="destructive_hint" size="sm" delaySec={0.55} />
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0 }}>
          {/* 19.0->23.5 (0->4.5s local): las 5; 23.5->28.0 (4.5->9.0s): read_only; 28.0->33.0 (9.0->14.0s): write/delete; 33.0->34.0s margen estable */}
          <ToolCatalogGrid startSec={0.25} focusReadOnlyAtSec={4.5} focusWriteDeleteAtSec={9.0} />
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

/**
 * Escena 2 (`34.0 s` | `2040 f` @60fps):
 * Capa sobre App Existente — Dashboard SSR base, montaje de `/mcp` en `app/main.py`
 * reutilizando `RucService`, y catálogo escalonado de las 5 herramientas MCP.
 */
export const Scene02AppIntegration: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Sequence name="2.1 App Base Operativa" from={0} durationInFrames={sec(9.0, fps)}>
        <BaseAppAlreadyRunningBlock />
      </Sequence>
      <Sequence name="2.2 Montaje de /mcp" from={sec(9.0, fps)} durationInFrames={sec(10.0, fps)}>
        <MountMcpLayerBlock />
      </Sequence>
      <Sequence name="2.3-2.4 Catalogo de 5 Tools y Margen" from={sec(19.0, fps)} durationInFrames={sec(15.0, fps)}>
        <FiveToolsCatalogBlock />
      </Sequence>
    </AbsoluteFill>
  );
};
