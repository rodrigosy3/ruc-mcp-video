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
  springIn,
} from "../components/primitives";
import { sec } from "../config/timeline";
import { MAIN_PY_SNIPPET, SEED_RUC } from "../data/fixtures";
import {
  cad,
  fontWeight,
  fonts,
  laser,
  radius,
  semantic,
  tabularNums,
  withAlpha,
} from "../theme/tokens";

// ── Bloque 2.1 (0.0 – 9.0 s): La App Base Ya Opera ─────────────────────────
const BaseAppAlreadyRunningBlock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headIn = springIn({ frame, fps, delaySec: 0.45, preset: "soft" });

  return (
    <CadGridBackground focal={{ x: 46, y: 52 }} haloColor={semantic.mcp} haloIntensity={0.5}>
      <SafeArea style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 28 }}>
        <div style={{ fontFamily: fonts.sans, opacity: headIn, translate: `0px ${lerp(14, 0, headIn)}px` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 3, height: 18, backgroundColor: laser.main }} />
            <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>ruc-mcp-demo / GET /</span>
          </div>
          <div style={{ fontSize: 54, fontWeight: fontWeight.heavy, color: cad.textPrimary, marginTop: 8 }}>
            El directorio ya está en producción
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 32, maxHeight: 540 }}>
          {/* Tarjeta izquierda: Directorio actual */}
          <PanelCard
            eyebrow="GET /api/v1/rucs"
            title="Directorio RUC"
            accentColor={semantic.mcp}
            delaySec={0.6}
            padding={32}
            bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}
          >
            <div style={{ ...tabularNums, fontSize: 54, fontWeight: fontWeight.heavy, color: cad.textPrimary }}>
              {SEED_RUC.ruc}
            </div>
            <div style={{ fontSize: 26, color: cad.textSecondary, fontWeight: fontWeight.medium }}>
              {SEED_RUC.razonSocial}
            </div>
            <div>
              <StatusBadge status="ACTIVO" size="md" delaySec={0.9} />
            </div>
          </PanelCard>

          {/* Tarjeta derecha: Modal de alta manual (aparece con "y registrar contribuyentes manualmente" ~3.5s) */}
          <PanelCard
            eyebrow="POST /api/v1/rucs"
            title="Registrar RUC"
            accentColor={laser.main}
            delaySec={3.4}
            padding={32}
            bodyStyle={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}
          >
            <div>
              <div style={{ fontSize: 16, color: cad.textSecondary }}>RUC</div>
              <div style={{ ...tabularNums, fontSize: 28, fontWeight: fontWeight.bold, marginTop: 4 }}>
                {SEED_RUC.ruc}
              </div>
            </div>
            <div style={{ height: 1, backgroundColor: cad.border }} />
            <div>
              <div style={{ fontSize: 16, color: cad.textSecondary }}>Razón social · RucCreateDTO</div>
              <div style={{ fontSize: 22, fontWeight: fontWeight.semibold, marginTop: 4 }}>
                {SEED_RUC.razonSocial}
              </div>
            </div>
          </PanelCard>
        </div>

        <div />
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
