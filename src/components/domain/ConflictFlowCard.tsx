import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { CONFLICT_FLOW_FIXTURE, SEED_RUC } from "../../data/fixtures";
import {
  cad,
  fontWeight,
  fonts,
  radius,
  semantic,
  shadows,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { JsonPayloadCard } from "../primitives/JsonPayloadCard";
import { StatusBadge } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";

export interface ConflictFlowCardProps {
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

/**
 * Fusión híbrida v1 + v2 (T-09) para la regla anti-sobrescritura ADR-003:
 * 3 pasos conectados (`PASO 01` bloqueo CONFLICT_EXISTS -> `PASO 02` confirmación
 * humana en burbujas limpias de chat -> `PASO 03` merge seguro en `extra_data`).
 */
export const ConflictFlowCard: React.FC<ConflictFlowCardProps> = ({ delaySec = 0.2, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Tiempos locales del bloque 3.3 (local 0.0 s = 27.0 s de Escena 3 = 92.0 s global):
  // 0.12-4.95s: "Y si la IA intenta crear un RUC que ya existe, el servicio bloquea la sobrescritura,"
  // 4.95-8.05s: "devuelve CONFLICT_EXISTS con el registro actual"
  // 8.05-11.55s: "y exige confirmación humana para actualizar sin perder datos."
  const conflictAt = 4.65;
  const confirmAt = 7.85;
  const userReplyAt = 8.45;
  const mergeAt = 9.45;

  const s1In = springIn({ frame, fps, delaySec, preset: "soft" });
  const conflictIn = springIn({ frame, fps, delaySec: conflictAt, preset: "snappy" });
  const confirmIn = springIn({ frame, fps, delaySec: confirmAt, preset: "gentle" });
  const replyIn = springIn({ frame, fps, delaySec: userReplyAt, preset: "snappy" });
  const mergeIn = springIn({ frame, fps, delaySec: mergeAt, preset: "gentle" });

  const arrow1P = clampInterpolate(frame, [sec(confirmAt - 0.25, fps), sec(confirmAt + 0.2, fps)], [0, 1], EASE.inOut);
  const arrow2P = clampInterpolate(frame, [sec(mergeAt - 0.25, fps), sec(mergeAt + 0.2, fps)], [0, 1], EASE.inOut);

  const step2Reached = frame >= sec(confirmAt, fps);
  const step3Reached = frame >= sec(mergeAt, fps);
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.0);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 44px 0.96fr 44px 1fr",
        alignItems: "stretch",
        gap: 10,
        width: "100%",
        height: "100%",
        maxHeight: 610,
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        ...style,
      }}
    >
      {/* PASO 01: create_ruc bloqueado con CONFLICT_EXISTS */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 14,
          padding: "22px 22px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${!step2Reached ? semantic.warning : withAlpha(semantic.warning, 0.55)}`,
          boxShadow: !step2Reached
            ? `${shadows.elevation2}, 0 0 ${Math.round(16 + 8 * pulse)}px ${withAlpha(semantic.warning, 0.22)}`
            : shadows.elevation1,
          opacity: s1In,
          translate: `0px ${lerp(20, 0, s1In)}px`,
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
          <span style={{ ...tabularNums, fontSize: 14, fontWeight: fontWeight.bold, color: semantic.warning }}>
            PASO 01 · BLOQUEO
          </span>
          <StatusBadge status="CONFLICT_EXISTS" size="sm" delaySec={0.5} pulse={!step2Reached && conflictIn > 0.3} />
        </div>

        <div
          style={{
            ...tabularNums,
            padding: "9px 12px",
            borderRadius: radius.sm,
            backgroundColor: withAlpha(cad.background, 0.8),
            border: `1px solid ${cad.border}`,
            fontSize: 16,
            fontWeight: fontWeight.semibold,
          }}
        >
          <span style={{ color: semantic.mcp }}>create_ruc</span>(&quot;{SEED_RUC.ruc}&quot;)
        </div>

        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            alignItems: "center",
            padding: "10px 10px",
            borderRadius: radius.md,
            border: `1px solid ${conflictIn > 0.2 ? withAlpha(semantic.warning, 0.65) : cad.border}`,
            backgroundColor: withAlpha(cad.background, 0.86),
          }}
        >
          <JsonPayloadCard
            bare
            data={{
              status: "CONFLICT_EXISTS",
              existing_record: {
                ruc: SEED_RUC.ruc,
                extra_data: SEED_RUC.extraData,
              },
            }}
            highlightKeys={["existing_record"]}
            highlightFromSec={conflictAt}
            accentColor={semantic.warning}
            fontSize={17}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 10,
            borderTop: `1px solid ${cad.border}`,
          }}
        >
          <span style={{ ...tabularNums, fontSize: 14, color: cad.textSecondary }}>audit_logs</span>
          <StatusBadge status="DENIED" size="sm" delaySec={0.8} />
        </div>
      </div>

      {/* Flecha 1 -> 2 */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            ...tabularNums,
            width: 36,
            height: 36,
            borderRadius: radius.sm,
            border: `1.5px solid ${arrow1P > 0.4 ? semantic.mcp : cad.border}`,
            backgroundColor: arrow1P > 0.4 ? withAlpha(semantic.mcp, 0.18) : cad.surface,
            color: arrow1P > 0.4 ? semantic.mcp : cad.textSecondary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            fontWeight: fontWeight.bold,
            scale: lerp(0.9, 1.05, arrow1P),
          }}
        >
          →
        </div>
      </div>

      {/* PASO 02: Confirmación humana en burbujas limpias de chat (NO JSON) */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 14,
          padding: "22px 22px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${step2Reached && !step3Reached ? semantic.mcp : step2Reached ? withAlpha(semantic.mcp, 0.55) : cad.border}`,
          boxShadow:
            step2Reached && !step3Reached
              ? `${shadows.elevation2}, 0 0 ${Math.round(16 + 8 * pulse)}px ${withAlpha(semantic.mcp, 0.24)}`
              : shadows.elevation1,
          opacity: step2Reached ? Math.min(1, 0.4 + confirmIn * 0.8) : 0.3,
          translate: `0px ${lerp(18, 0, step2Reached ? confirmIn : 1)}px`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 3,
            width: `${(step2Reached ? confirmIn : 0) * 100}%`,
            backgroundColor: semantic.mcp,
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <span style={{ ...tabularNums, fontSize: 14, fontWeight: fontWeight.bold, color: semantic.mcp }}>
            PASO 02 · CONFIRMACIÓN
          </span>
          <StatusBadge status="MCP" label="Chat humano" size="sm" delaySec={confirmAt} pulse={step2Reached && !step3Reached} />
        </div>

        {/* Conversación limpia de 2 burbujas */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
          {/* Burbuja 1: Asistente IA */}
          <div
            style={{
              alignSelf: "flex-start",
              width: "92%",
              padding: "14px 16px",
              borderRadius: "12px 12px 12px 3px",
              backgroundColor: withAlpha(cad.background, 0.85),
              border: `1px solid ${withAlpha(semantic.mcp, 0.5)}`,
              fontSize: 18,
              lineHeight: 1.35,
            }}
          >
            <div style={{ ...tabularNums, fontSize: 12, color: semantic.mcp, fontWeight: fontWeight.bold, marginBottom: 5 }}>
              ChatGPT
            </div>
            <div>
              El RUC <span style={{ ...tabularNums, color: semantic.warning, fontWeight: fontWeight.bold }}>{SEED_RUC.ruc}</span> ya existe. ¿Actualizo sus datos?
            </div>
          </div>

          {/* Burbuja 2: Respuesta del usuario */}
          <div
            style={{
              alignSelf: "flex-end",
              width: "88%",
              padding: "14px 16px",
              borderRadius: "12px 12px 3px 12px",
              backgroundColor: withAlpha(semantic.allowed, 0.13),
              border: `1.5px solid ${withAlpha(semantic.allowed, 0.72)}`,
              fontSize: 18,
              fontWeight: fontWeight.semibold,
              opacity: frame >= sec(userReplyAt, fps) ? replyIn : 0.25,
              scale: lerp(0.95, 1, frame >= sec(userReplyAt, fps) ? replyIn : 1),
            }}
          >
            <div style={{ ...tabularNums, fontSize: 12, color: semantic.allowed, fontWeight: fontWeight.bold, marginBottom: 4 }}>
              Usuario
            </div>
            <div>&ldquo;{CONFLICT_FLOW_FIXTURE.userConfirmation}&rdquo;</div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 10,
            borderTop: `1px solid ${cad.border}`,
            ...tabularNums,
            fontSize: 14,
            color: cad.textSecondary,
          }}
        >
          <span>Compuerta humana</span>
          <span style={{ color: semantic.allowed }}>Sin sobrescritura ciega</span>
        </div>
      </div>

      {/* Flecha 2 -> 3 */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            ...tabularNums,
            width: 36,
            height: 36,
            borderRadius: radius.sm,
            border: `1.5px solid ${arrow2P > 0.4 ? semantic.allowed : cad.border}`,
            backgroundColor: arrow2P > 0.4 ? withAlpha(semantic.allowed, 0.18) : cad.surface,
            color: arrow2P > 0.4 ? semantic.allowed : cad.textSecondary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            fontWeight: fontWeight.bold,
            scale: lerp(0.9, 1.05, arrow2P),
          }}
        >
          →
        </div>
      </div>

      {/* PASO 03: update_ruc con merge seguro en extra_data */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 14,
          padding: "22px 22px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${step3Reached ? semantic.allowed : cad.border}`,
          boxShadow: step3Reached
            ? `${shadows.elevation2}, 0 0 ${Math.round(18 + 10 * pulse)}px ${withAlpha(semantic.allowed, 0.25)}`
            : shadows.elevation1,
          opacity: step3Reached ? Math.min(1, 0.4 + mergeIn * 0.8) : 0.26,
          translate: `0px ${lerp(20, 0, step3Reached ? mergeIn : 1)}px`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 3,
            width: `${(step3Reached ? mergeIn : 0) * 100}%`,
            backgroundColor: semantic.allowed,
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <span style={{ ...tabularNums, fontSize: 14, fontWeight: fontWeight.bold, color: semantic.allowed }}>
            PASO 03 · MERGE JSONB
          </span>
          <StatusBadge status="ALLOWED" size="sm" delaySec={mergeAt} pulse={step3Reached} />
        </div>

        <div
          style={{
            ...tabularNums,
            padding: "9px 12px",
            borderRadius: radius.sm,
            backgroundColor: withAlpha(cad.background, 0.8),
            border: `1px solid ${withAlpha(semantic.allowed, 0.5)}`,
            fontSize: 16,
            fontWeight: fontWeight.semibold,
          }}
        >
          <span style={{ color: semantic.allowed }}>update_ruc</span>(&quot;{SEED_RUC.ruc}&quot;)
        </div>

        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            alignItems: "center",
            padding: "10px 10px",
            borderRadius: radius.md,
            border: `1px solid ${step3Reached ? withAlpha(semantic.allowed, 0.65) : cad.border}`,
            backgroundColor: withAlpha(cad.background, 0.86),
          }}
        >
          <JsonPayloadCard
            bare
            data={{
              ruc: SEED_RUC.ruc,
              estado: SEED_RUC.estado,
              extra_data: CONFLICT_FLOW_FIXTURE.mergedExtraData,
            }}
            highlightKeys={["extra_data"]}
            highlightFromSec={mergeAt + 0.15}
            accentColor={semantic.allowed}
            fontSize={17}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 10,
            borderTop: `1px solid ${cad.border}`,
          }}
        >
          <span style={{ ...tabularNums, fontSize: 14, color: cad.textSecondary }}>audit_logs</span>
          <StatusBadge status="ALLOWED" label="Sin pérdida" size="sm" delaySec={mergeAt + 0.15} />
        </div>
      </div>
    </div>
  );
};
