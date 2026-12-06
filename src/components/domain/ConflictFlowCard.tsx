import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { CONFLICT_FLOW_FIXTURE, SEED_RUC } from "../../data/fixtures";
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
import { DataPacket } from "../primitives/DataPacket";
import { JsonPayloadCard } from "../primitives/JsonPayloadCard";
import { LaserPath } from "../primitives/LaserPath";
import { StatusBadge } from "../primitives/StatusBadge";
import { lerp, oscillate, springIn } from "../primitives/motion";

export interface ConflictFlowCardProps {
  /** Segundo local (relativo al inicio del bloque 3.3) en que entra el flujo. */
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

/**
 * Regla anti-sobrescritura en dos pasos (`ADR-003` · `RucService.mcp_create_ruc`):
 * 1) `create_ruc("20601820111")` -> bloqueado con `CONFLICT_EXISTS` + `existing_record` + `DENIED`.
 * 2) Confirmación humana explícita en el chat.
 * 3) `update_ruc` fusionando claves en `extra_data` JSONB -> `ALLOWED`.
 */
export const ConflictFlowCard: React.FC<ConflictFlowCardProps> = ({ delaySec = 0.2, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Tiempos internos dentro del bloque 3.3 (duración activa 12.0 s: 27.0 -> 39.0 s + 1.0 s margen).
  const stage1At = delaySec;
  const conflictAt = 2.6;
  const confirmAt = 5.6;
  const mergeAt = 8.4;

  const s1In = springIn({ frame, fps, delaySec: stage1At, preset: "gentle" });
  const conflictIn = springIn({ frame, fps, delaySec: conflictAt, preset: "snappy" });
  const confirmIn = springIn({ frame, fps, delaySec: confirmAt, preset: "gentle" });
  const mergeIn = springIn({ frame, fps, delaySec: mergeAt, preset: "gentle" });
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.0);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "grid",
        gridTemplateColumns: "1fr 0.86fr 1fr",
        gap: 32,
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        ...style,
      }}
    >
      {/* Conectores láser entre las 3 columnas (sistema 1820x870) */}
      <LaserPath
        viewBoxWidth={1820}
        viewBoxHeight={870}
        points={[
          { x: 604, y: 420 },
          { x: 636, y: 420 },
        ]}
        startSec={confirmAt - 0.35}
        drawSec={0.45}
        color={semantic.warning}
        arrow
      />
      <DataPacket
        from={{ x: 590, y: 420 }}
        to={{ x: 646, y: 420 }}
        startSec={confirmAt - 0.3}
        durationSec={0.8}
        variant="dot"
        color={semantic.warning}
      />

      <LaserPath
        viewBoxWidth={1820}
        viewBoxHeight={870}
        points={[
          { x: 1184, y: 420 },
          { x: 1216, y: 420 },
        ]}
        startSec={mergeAt - 0.35}
        drawSec={0.45}
        color={semantic.allowed}
        arrow
      />
      <DataPacket
        from={{ x: 1170, y: 420 }}
        to={{ x: 1226, y: 420 }}
        startSec={mergeAt - 0.3}
        durationSec={0.8}
        variant="dot"
        color={semantic.allowed}
      />

      {/* Columna 1: Intento de create_ruc bloqueado con CONFLICT_EXISTS */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          padding: "24px 24px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${conflictIn > 0.2 ? semantic.warning : cad.border}`,
          boxShadow:
            conflictIn > 0.2
              ? `${shadows.elevation2}, 0 0 ${Math.round(18 + 10 * pulse)}px ${withAlpha(semantic.warning, 0.22)}`
              : shadows.elevation1,
          opacity: s1In,
          translate: `0px ${lerp(26, 0, s1In)}px`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 3,
            width: `${s1In * 100}%`,
            backgroundColor: semantic.warning,
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <span style={{ ...tabularNums, fontSize: 14, color: semantic.warning, fontWeight: fontWeight.bold }}>
            PASO 01 · ADR-003
          </span>
          <StatusBadge status="CONFLICT_EXISTS" size="sm" delaySec={conflictAt} pulse={conflictIn > 0.4 && mergeIn < 0.2} />
        </div>

        <div>
          <div style={{ fontSize: 24, fontWeight: fontWeight.bold }}>Intento de alta sobre RUC existente</div>
          <div style={{ ...tabularNums, fontSize: 16, color: cad.textSecondary, marginTop: 4 }}>
            {CONFLICT_FLOW_FIXTURE.serviceMethod} frena la sobrescritura
          </div>
        </div>

        <div
          style={{
            padding: "10px 14px",
            borderRadius: radius.sm,
            backgroundColor: withAlpha(cad.background, 0.8),
            border: `1px solid ${cad.border}`,
            ...tabularNums,
            fontSize: 16,
          }}
        >
          <span style={{ color: semantic.mcp }}>tools/call</span> · create_ruc(&quot;{SEED_RUC.ruc}&quot;)
        </div>

        <div style={{ flex: 1, minHeight: 0, opacity: conflictIn, translate: `0px ${lerp(14, 0, conflictIn)}px` }}>
          <JsonPayloadCard
            bare
            data={CONFLICT_FLOW_FIXTURE.conflictResponse}
            highlightKeys={["existing_record"]}
            highlightFromSec={conflictAt + 0.3}
            accentColor={semantic.warning}
            fontSize={16}
            style={{
              padding: "10px 8px",
              borderRadius: radius.sm,
              border: `1px solid ${withAlpha(semantic.warning, 0.5)}`,
              backgroundColor: withAlpha(cad.background, 0.88),
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 10,
            borderTop: `1px solid ${cad.border}`,
            opacity: conflictIn,
          }}
        >
          <span style={{ ...tabularNums, fontSize: 15, color: cad.textSecondary }}>Registro en audit_logs:</span>
          <StatusBadge status="DENIED" size="sm" delaySec={conflictAt + 0.2} />
        </div>
      </div>

      {/* Columna 2: Compuerta humana de confirmación */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 18,
          padding: "24px 24px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${confirmIn > 0.2 ? semantic.mcp : cad.border}`,
          boxShadow: shadows.elevation1,
          opacity: Math.max(0.28, confirmIn),
          translate: `0px ${lerp(22, 0, confirmIn)}px`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 3,
            width: `${confirmIn * 100}%`,
            backgroundColor: semantic.mcp,
          }}
        />

        <div>
          <div style={{ ...tabularNums, fontSize: 14, color: semantic.mcp, fontWeight: fontWeight.bold }}>
            PASO 02 · CONTROL HUMANO
          </div>
          <div style={{ fontSize: 24, fontWeight: fontWeight.bold, marginTop: 6 }}>
            Confirmación antes de mutar
          </div>
        </div>

        {/* Burbuja del asistente presentando existing_record */}
        <div
          style={{
            padding: "16px 18px",
            borderRadius: radius.md,
            backgroundColor: withAlpha(cad.background, 0.78),
            border: `1px solid ${cad.border}`,
            fontSize: 19,
            lineHeight: 1.38,
          }}
        >
          <div style={{ ...tabularNums, fontSize: 13, color: cad.textSecondary, marginBottom: 6 }}>
            CHATGPT MUESTRA EL REGISTRO ACTUAL
          </div>
          El RUC <span style={{ ...tabularNums, color: semantic.warning }}>{SEED_RUC.ruc}</span> ya pertenece a{" "}
          <strong>{SEED_RUC.razonSocial}</strong> ¿Deseas actualizar sus metadatos sin borrar lo existente?
        </div>

        {/* Burbuja de respuesta humana */}
        <div
          style={{
            alignSelf: "flex-end",
            width: "92%",
            padding: "16px 18px",
            borderRadius: radius.md,
            backgroundColor: withAlpha(semantic.allowed, 0.12),
            border: `1.5px solid ${withAlpha(semantic.allowed, 0.75)}`,
            fontSize: 20,
            fontWeight: fontWeight.semibold,
          }}
        >
          <div style={{ ...tabularNums, fontSize: 13, color: semantic.allowed, marginBottom: 4 }}>
            USUARIO AUTORIZA
          </div>
          &ldquo;{CONFLICT_FLOW_FIXTURE.userConfirmation}&rdquo;
        </div>

        <div
          style={{
            padding: "12px 14px",
            borderRadius: radius.sm,
            border: `1px dashed ${withAlpha(laser.main, 0.55)}`,
            ...tabularNums,
            fontSize: 15,
            color: cad.textSecondary,
            letterSpacing: letterSpacing.normal,
          }}
        >
          Sin confirmación explícita, el padrón jamás se sobrescribe.
        </div>
      </div>

      {/* Columna 3: update_ruc con merge seguro JSONB */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 16,
          padding: "24px 24px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${mergeIn > 0.2 ? semantic.allowed : cad.border}`,
          boxShadow:
            mergeIn > 0.2
              ? `${shadows.elevation2}, 0 0 ${Math.round(20 + 10 * pulse)}px ${withAlpha(semantic.allowed, 0.26)}`
              : shadows.elevation1,
          opacity: Math.max(0.24, mergeIn),
          translate: `0px ${lerp(26, 0, mergeIn)}px`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 3,
            width: `${mergeIn * 100}%`,
            backgroundColor: semantic.allowed,
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <span style={{ ...tabularNums, fontSize: 14, color: semantic.allowed, fontWeight: fontWeight.bold }}>
            PASO 03 · MERGE JSONB SEGURO
          </span>
          <StatusBadge status="ALLOWED" size="sm" delaySec={mergeAt + 0.2} pulse={mergeIn > 0.4} />
        </div>

        <div>
          <div style={{ fontSize: 24, fontWeight: fontWeight.bold }}>Fusión en extra_data sin pérdida</div>
          <div style={{ ...tabularNums, fontSize: 16, color: cad.textSecondary, marginTop: 4 }}>
            Conserva claves previas y agrega las nuevas
          </div>
        </div>

        <div
          style={{
            padding: "10px 14px",
            borderRadius: radius.sm,
            backgroundColor: withAlpha(cad.background, 0.8),
            border: `1px solid ${withAlpha(semantic.allowed, 0.5)}`,
            ...tabularNums,
            fontSize: 16,
          }}
        >
          <span style={{ color: semantic.allowed }}>tools/call</span> · update_ruc(&quot;{SEED_RUC.ruc}&quot;)
        </div>

        <JsonPayloadCard
          bare
          data={{
            ruc: SEED_RUC.ruc,
            estado: SEED_RUC.estado,
            extra_data: CONFLICT_FLOW_FIXTURE.mergedExtraData,
          }}
          highlightKeys={["extra_data"]}
          highlightFromSec={mergeAt + 0.25}
          accentColor={semantic.allowed}
          fontSize={17}
          style={{
            padding: "12px 10px",
            borderRadius: radius.sm,
            border: `1px solid ${withAlpha(semantic.allowed, 0.55)}`,
            backgroundColor: withAlpha(cad.background, 0.88),
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 10,
            borderTop: `1px solid ${cad.border}`,
          }}
        >
          <span style={{ ...tabularNums, fontSize: 15, color: cad.textSecondary }}>Auditoría final:</span>
          <StatusBadge status="ALLOWED" size="sm" delaySec={mergeAt + 0.25} />
        </div>
      </div>
    </div>
  );
};
