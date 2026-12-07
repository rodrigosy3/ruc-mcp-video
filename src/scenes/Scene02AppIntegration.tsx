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
import { DEMO_BASE_URL, MAIN_PY_SNIPPET, SEED_RUC } from "../data/fixtures";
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
} from "../theme/tokens";

// ── Bloque 2.1 (0.0 – 9.0 s): La App Base Ya Opera (T-05) ───────────────────
const BaseAppAlreadyRunningBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headIn = springIn({ frame, fps, delaySec: 0.4, preset: "soft" });
  const dashIn = springIn({ frame, fps, delaySec: 0.55, preset: "gentle" });
  // Sincronizado con s02-02 (local 3.55 s): "con su tablero web y sus rutas para consultar y registrar..."
  const modalIn = springIn({ frame, fps, delaySec: 2.85, preset: "gentle" });
  const ctaPulse = 0.5 + 0.5 * oscillate(frame, fps, 2.2);

  return (
    <CadGridBackground focal={{ x: 46, y: 52 }} haloColor={semantic.mcp} haloIntensity={0.52}>
      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {/* Encabezado limpio estilo v2 */}
        <div style={{ fontFamily: fonts.sans, opacity: headIn, translate: `0px ${lerp(14, 0, headIn)}px` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>
              ruc-mcp-demo · GET / · /api/v1/rucs
            </span>
          </div>
          <div style={{ fontSize: 50, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 6 }}>
            Tu aplicación ya está en producción
          </div>
        </div>

        {/* Vista realista de la aplicación web existente + Modal "Registrar RUC" */}
        <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "1.18fr 0.82fr", gap: 28 }}>
          {/* Ventana izquierda: Dashboard SSR real (templates/dashboard.html) */}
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
              translate: `${lerp(-24, 0, dashIn)}px 0px`,
              overflow: "hidden",
            }}
          >
            {/* Barra de navegador sutil */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "11px 18px",
                borderBottom: `1px solid ${cad.border}`,
                backgroundColor: withAlpha(cad.background, 0.78),
              }}
            >
              <div style={{ display: "flex", gap: 7 }}>
                <span style={{ width: 10, height: 10, borderRadius: 99, backgroundColor: withAlpha(semantic.denied, 0.7) }} />
                <span style={{ width: 10, height: 10, borderRadius: 99, backgroundColor: withAlpha(semantic.warning, 0.7) }} />
                <span style={{ width: 10, height: 10, borderRadius: 99, backgroundColor: withAlpha(semantic.allowed, 0.7) }} />
              </div>
              <div
                style={{
                  ...tabularNums,
                  flex: 1,
                  padding: "5px 14px",
                  borderRadius: radius.sm,
                  backgroundColor: cad.surface,
                  border: `1px solid ${cad.border}`,
                  fontSize: 14,
                  color: cad.textSecondary,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span>{DEMO_BASE_URL}/</span>
                <span style={{ color: semantic.allowed }}>● PostgreSQL online</span>
              </div>
              <StatusBadge status="200" label="GET /" size="sm" delaySec={0.65} />
            </div>

            {/* Navbar de la aplicación + Pestañas reales de dashboard.html */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 22px 0 22px",
                borderBottom: `1px solid ${cad.border}`,
                backgroundColor: withAlpha(cad.background, 0.35),
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <div style={{ fontSize: 20, fontWeight: fontWeight.bold, paddingBottom: 12 }}>
                  Padrón Corporativo RUC
                </div>
                <div style={{ display: "flex", gap: 18 }}>
                  <span
                    style={{
                      fontSize: 16,
                      fontWeight: fontWeight.bold,
                      color: semantic.mcp,
                      paddingBottom: 12,
                      borderBottom: `2.5px solid ${semantic.mcp}`,
                    }}
                  >
                    Directorio RUC
                  </span>
                  <span
                    style={{
                      fontSize: 16,
                      fontWeight: fontWeight.medium,
                      color: cad.textSecondary,
                      paddingBottom: 12,
                    }}
                  >
                    Auditoría MCP
                  </span>
                </div>
              </div>

              <div style={{ paddingBottom: 10 }}>
                <span
                  style={{
                    ...tabularNums,
                    padding: "7px 15px",
                    borderRadius: radius.sm,
                    backgroundColor: laser.main,
                    color: "#FFFFFF",
                    fontSize: 15,
                    fontWeight: fontWeight.bold,
                    boxShadow: `0 0 ${Math.round(10 + 8 * ctaPulse)}px ${withAlpha(laser.main, 0.45)}`,
                  }}
                >
                  + Registrar RUC
                </span>
              </div>
            </div>

            {/* Cuerpo del Dashboard */}
            <div style={{ padding: "18px 22px", display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
              {/* Buscador + rutas REST activas */}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    flex: 1,
                    padding: "9px 14px",
                    borderRadius: radius.sm,
                    backgroundColor: withAlpha(cad.background, 0.72),
                    border: `1px solid ${cad.border}`,
                    fontSize: 15,
                    color: cad.textSecondary,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span>Buscar RUC o razón social...</span>
                  <span style={{ ...tabularNums, fontSize: 13, color: semantic.mcp }}>GET /api/v1/rucs</span>
                </div>
                <span
                  style={{
                    ...tabularNums,
                    fontSize: 13,
                    padding: "8px 11px",
                    borderRadius: radius.sm,
                    backgroundColor: withAlpha(cad.background, 0.72),
                    border: `1px solid ${cad.border}`,
                    color: cad.textSecondary,
                  }}
                >
                  GET /health · 200
                </span>
              </div>

              {/* Mini-KPIs del directorio */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                {[
                  { k: "CONTRIBUYENTES", v: "01", c: semantic.mcp },
                  { k: "ESTADO SUNAT", v: "ACTIVO", c: semantic.allowed },
                  { k: "ALMACÉN", v: "JSONB", c: cad.textPrimary },
                ].map((item) => (
                  <div
                    key={item.k}
                    style={{
                      padding: "10px 14px",
                      borderRadius: radius.sm,
                      backgroundColor: withAlpha(cad.background, 0.55),
                      border: `1px solid ${cad.border}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span style={{ ...tabularNums, fontSize: 12, color: cad.textSecondary }}>{item.k}</span>
                    <span style={{ ...tabularNums, fontSize: 17, fontWeight: fontWeight.bold, color: item.c }}>
                      {item.v}
                    </span>
                  </div>
                ))}
              </div>

              {/* Tabla del padrón RUC */}
              <div
                style={{
                  flex: 1,
                  borderRadius: radius.md,
                  border: `1px solid ${cad.border}`,
                  backgroundColor: withAlpha(cad.background, 0.62),
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "155px 1fr 110px 112px",
                    padding: "11px 16px",
                    borderBottom: `1px solid ${cad.border}`,
                    ...tabularNums,
                    fontSize: 13,
                    color: cad.textSecondary,
                    letterSpacing: letterSpacing.wide,
                  }}
                >
                  <span>RUC</span>
                  <span>RAZÓN SOCIAL</span>
                  <span>CONDICIÓN</span>
                  <span>ESTADO</span>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "155px 1fr 110px 112px",
                    alignItems: "center",
                    padding: "16px 16px",
                    backgroundColor: withAlpha(semantic.allowed, 0.06),
                    borderBottom: `1px solid ${withAlpha(cad.border, 0.6)}`,
                  }}
                >
                  <span style={{ ...tabularNums, fontSize: 19, fontWeight: fontWeight.bold, color: semantic.mcp }}>
                    {SEED_RUC.ruc}
                  </span>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: fontWeight.semibold, color: cad.textPrimary }}>
                      {SEED_RUC.razonSocial}
                    </div>
                    <div style={{ ...tabularNums, fontSize: 13, color: cad.textSecondary, marginTop: 3 }}>
                      E.I.R.L. · extra_data: {'{ "origen": "seed" }'}
                    </div>
                  </div>
                  <span style={{ ...tabularNums, fontSize: 14, color: cad.textSecondary }}>HABIDO</span>
                  <div>
                    <StatusBadge status="ACTIVO" size="sm" delaySec={0.85} />
                  </div>
                </div>

                <div
                  style={{
                    marginTop: "auto",
                    padding: "10px 16px",
                    borderTop: `1px solid ${cad.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    ...tabularNums,
                    fontSize: 13,
                    color: cad.textSecondary,
                  }}
                >
                  <span>PostgreSQL · tabla rucs</span>
                  <span>Mostrando 1 de 1 registro</span>
                </div>
              </div>
            </div>
          </div>

          {/* Ventana derecha: Modal Web "Registrar RUC" con campos de formulario realistas */}
          <PanelCard
            eyebrow="POST /api/v1/rucs · RucCreateDTO"
            title="Modal · Registrar RUC"
            headerRight={
              <span style={{ ...tabularNums, fontSize: 14, color: cad.textSecondary, padding: "2px 8px" }}>
                14 campos
              </span>
            }
            accentColor={laser.main}
            delaySec={2.85}
            active={modalIn > 0.5}
            padding={20}
            bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
              {/* Campo 1: RUC */}
              <div>
                <div style={{ ...tabularNums, fontSize: 13, color: cad.textSecondary, marginBottom: 5 }}>
                  RUC (11 dígitos SUNAT) <span style={{ color: laser.main }}>*</span>
                </div>
                <div
                  style={{
                    ...tabularNums,
                    padding: "10px 14px",
                    borderRadius: radius.sm,
                    backgroundColor: withAlpha(cad.background, 0.85),
                    border: `1.5px solid ${withAlpha(semantic.mcp, 0.65)}`,
                    fontSize: 18,
                    fontWeight: fontWeight.bold,
                    color: cad.textPrimary,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>{SEED_RUC.ruc}</span>
                  <span style={{ fontSize: 12, color: semantic.allowed }}>Mod-11 ✓</span>
                </div>
              </div>

              {/* Campo 2: Razón social */}
              <div>
                <div style={{ ...tabularNums, fontSize: 13, color: cad.textSecondary, marginBottom: 5 }}>
                  Razón social <span style={{ color: laser.main }}>*</span>
                </div>
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: radius.sm,
                    backgroundColor: withAlpha(cad.background, 0.85),
                    border: `1px solid ${cad.border}`,
                    fontSize: 16,
                    fontWeight: fontWeight.semibold,
                    color: cad.textPrimary,
                  }}
                >
                  {SEED_RUC.razonSocial}
                </div>
              </div>

              {/* Fila doble: Estado + Condición + Tipo */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[
                  { label: "Estado *", val: "ACTIVO", color: semantic.allowed },
                  { label: "Condición *", val: "HABIDO", color: cad.textPrimary },
                  { label: "Tipo *", val: "E.I.R.L.", color: cad.textPrimary },
                ].map((f) => (
                  <div key={f.label}>
                    <div style={{ ...tabularNums, fontSize: 12, color: cad.textSecondary, marginBottom: 4 }}>
                      {f.label}
                    </div>
                    <div
                      style={{
                        ...tabularNums,
                        padding: "9px 11px",
                        borderRadius: radius.sm,
                        backgroundColor: withAlpha(cad.background, 0.85),
                        border: `1px solid ${cad.border}`,
                        fontSize: 14,
                        fontWeight: fontWeight.semibold,
                        color: f.color,
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <span>{f.val}</span>
                      <span style={{ color: cad.textSecondary }}>▾</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Campo JSONB extra_data */}
              <div>
                <div style={{ ...tabularNums, fontSize: 13, color: cad.textSecondary, marginBottom: 5 }}>
                  extra_data (JSONB · 9 opcionales)
                </div>
                <div
                  style={{
                    ...tabularNums,
                    padding: "10px 14px",
                    borderRadius: radius.sm,
                    backgroundColor: withAlpha(cad.background, 0.85),
                    border: `1px solid ${withAlpha(semantic.mcp, 0.45)}`,
                    fontSize: 14,
                    color: semantic.mcp,
                  }}
                >
                  {'{ "origen": "alta_manual_web" }'}
                </div>
              </div>
            </div>

            {/* Acciones de formulario del modal */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: 12,
                borderTop: `1px solid ${cad.border}`,
              }}
            >
              <span style={{ ...tabularNums, fontSize: 13, color: semantic.allowed }}>
                ✓ Mismo DTO en MCP
              </span>
              <div style={{ display: "flex", gap: 10 }}>
                <span
                  style={{
                    padding: "8px 14px",
                    borderRadius: radius.sm,
                    border: `1px solid ${cad.border}`,
                    fontSize: 14,
                    color: cad.textSecondary,
                  }}
                >
                  Cancelar
                </span>
                <span
                  style={{
                    padding: "8px 16px",
                    borderRadius: radius.sm,
                    backgroundColor: laser.main,
                    color: "#FFFFFF",
                    fontSize: 14,
                    fontWeight: fontWeight.bold,
                  }}
                >
                  Guardar RUC
                </span>
              </div>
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
  const headIn = springIn({ frame, fps, delaySec: 0.2, preset: "soft" });

  return (
    <CadGridBackground focal={{ x: 70, y: 52 }} haloIntensity={0.55}>
      <LaserPath
        points={[
          { x: 1475, y: 465 },
          { x: 1475, y: 555 },
        ]}
        startSec={4.5}
        drawSec={0.55}
        color={semantic.allowed}
        arrow
      />
      <DataPacket
        from={{ x: 1475, y: 465 }}
        to={{ x: 1475, y: 555 }}
        startSec={5.1}
        durationSec={1.6}
        label="reutiliza"
        color={semantic.allowed}
        style={{ zIndex: 10 }}
      />

      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontFamily: fonts.sans, opacity: headIn, translate: `0px ${lerp(12, 0, headIn)}px` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>FastAPI / Integración ASGI</span>
          </div>
          <div style={{ fontSize: 52, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 6 }}>
            Una ruta más en tu aplicación
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 32 }}>
          <CodeBlock
            path={MAIN_PY_SNIPPET.path}
            language="python"
            lines={MAIN_PY_SNIPPET.lines}
            activeLines={[0, 4]}
            highlightSchedule={[
              { atSec: 0.2, lines: [0, 4] },
              { atSec: 1.8, lines: [5, 6] },
              { atSec: 3.4, lines: [2, 7] },
            ]}
            fontSize={21}
          />

          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 28 }}>
            <PanelCard
              eyebrow="app/mcp/server.py"
              accentColor={laser.main}
              delaySec={1.2}
              padding={28}
              style={{ flex: 1 }}
              bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}
            >
              <div style={{ ...tabularNums, fontSize: 38, fontWeight: fontWeight.heavy }}>/mcp</div>
              <div style={{ ...tabularNums, fontSize: 20, color: semantic.mcp }}>stateless_http=True</div>
            </PanelCard>

            <PanelCard
              eyebrow="app/services/ruc_service.py"
              accentColor={semantic.allowed}
              delaySec={4.4}
              padding={28}
              style={{ flex: 1 }}
              bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}
            >
              <div style={{ ...tabularNums, fontSize: 38, fontWeight: fontWeight.heavy }}>RucService</div>
              <div
                style={{
                  fontSize: 22,
                  color: cad.textSecondary,
                  padding: "6px 12px",
                  borderRadius: radius.sm,
                  backgroundColor: withAlpha(semantic.allowed, 0.08),
                  alignSelf: "flex-start",
                }}
              >
                Lógica de negocio y PostgreSQL
              </div>
            </PanelCard>
          </div>
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

// ── Bloques 2.3 y 2.4 (19.0 – 34.0 s): Catálogo de 5 Herramientas ──────────
const FiveToolsCatalogBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = springIn({ frame, fps, delaySec: 0.15, preset: "soft" });

  return (
    <CadGridBackground focal={{ x: 50, y: 55 }} haloIntensity={0.5}>
      <SafeArea style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ fontFamily: fonts.sans, opacity: headIn, translate: `0px ${lerp(12, 0, headIn)}px` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>app/mcp/server.py · tools/list</span>
          </div>
          <div style={{ fontSize: 50, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 6 }}>
            Cinco herramientas sobre un mismo servicio
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0 }}>
          <ToolCatalogGrid
            startSec={0.2}
            focusReadOnlyAtSec={3.0}
            focusWriteAtSec={6.35}
            focusDeleteAtSec={9.6}
          />
        </div>
      </SafeArea>
    </CadGridBackground>
  );
};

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
