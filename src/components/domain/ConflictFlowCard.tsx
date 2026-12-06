import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { CONFLICT_FLOW_FIXTURE, SEED_RUC } from "../../data/fixtures";
import {
  cad,
  fontWeight,
  fonts,
  laser,
  radius,
  semantic,
  shadows,
  tabularNums,
} from "../../theme/tokens";
import { JsonPayloadCard } from "../primitives/JsonPayloadCard";
import { StatusBadge } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, springIn } from "../primitives/motion";

export interface ConflictFlowCardProps {
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

/**
 * Diseño limpio de 2 columnas (como `video1.mp4` 01:38, enriquecido con transición real
 * de JSON): a la izquierda los 3 pasos (`create_ruc` DENIED -> Confirmación humana ->
 * `update_ruc` ALLOWED); a la derecha el payload vivo que pasa de `CONFLICT_EXISTS`
 * (`existing_record`) al registro fusionado (`extra_data`).
 */
export const ConflictFlowCard: React.FC<ConflictFlowCardProps> = ({ delaySec = 0.2, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Tiempos locales del bloque 3.3 (local 0.0 = global 92.0 s = 27.0 s de Escena 3):
  // 0.1-4.9s: "Y si la IA intenta crear... bloquea la sobrescritura"
  // 4.9-8.0s: "devuelve CONFLICT_EXISTS con el registro actual"
  // 8.0-11.5s: "y exige confirmación humana para actualizar sin perder datos"
  const conflictAt = 4.6;
  const confirmAt = 7.8;
  const updateAt = 9.4;

  const leftIn = springIn({ frame, fps, delaySec, preset: "soft" });
  const rightIn = springIn({ frame, fps, delaySec: delaySec + 0.2, preset: "soft" });

  const step2Active = frame >= sec(confirmAt, fps);
  const step3Active = frame >= sec(updateAt, fps);
  const swapP = clampInterpolate(
    frame,
    [sec(updateAt, fps), sec(updateAt + 0.45, fps)],
    [0, 1],
    EASE.inOut,
  );

  const STEPS = [
    {
      id: "create",
      title: "create_ruc",
      badge: "DENIED" as const,
      active: true,
      highlight: !step2Active,
      color: semantic.denied,
    },
    {
      id: "confirm",
      title: "Confirmación humana",
      badge: "CONFLICT_EXISTS" as const,
      badgeLabel: "Confirmar",
      active: step2Active,
      highlight: step2Active && !step3Active,
      color: semantic.warning,
    },
    {
      id: "update",
      title: "update_ruc",
      badge: "ALLOWED" as const,
      active: step3Active,
      highlight: step3Active,
      color: semantic.allowed,
    },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "0.82fr 1.18fr",
        gap: 32,
        width: "100%",
        height: "100%",
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        ...style,
      }}
    >
      {/* Izquierda: Riel limpio de 3 etapas */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 18,
          opacity: leftIn,
          translate: `${lerp(-24, 0, leftIn)}px 0px`,
        }}
      >
        {STEPS.map((st, idx) => (
          <div
            key={st.id}
            style={{
              position: "relative",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 12,
              padding: "22px 28px",
              borderRadius: radius.lg,
              backgroundColor: cad.surface,
              border: `1.5px solid ${st.highlight ? st.color : cad.border}`,
              boxShadow: st.highlight ? shadows.elevation2 : shadows.elevation1,
              opacity: st.active ? 1 : 0.36,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: 4,
                backgroundColor: st.color,
                opacity: st.active ? 1 : 0.3,
              }}
            />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ ...tabularNums, fontSize: 28, fontWeight: fontWeight.bold }}>
                {idx === 1 ? st.title : `${st.title}("${SEED_RUC.ruc}")`}
              </span>
            </div>
            <div>
              <StatusBadge
                status={st.badge}
                label={st.badgeLabel}
                size="sm"
                delaySec={idx === 0 ? 0.4 : idx === 1 ? confirmAt : updateAt}
                pulse={st.highlight}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Derecha: Visor JSON limpio que conmuta de CONFLICT_EXISTS a actualización fusionada */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          padding: "28px 30px",
          borderRadius: radius.lg,
          backgroundColor: cad.surface,
          border: `1.5px solid ${step3Active ? semantic.allowed : semantic.warning}`,
          boxShadow: shadows.elevation2,
          opacity: rightIn,
          translate: `${lerp(24, 0, rightIn)}px 0px`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            backgroundColor: step3Active ? semantic.allowed : laser.main,
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>
            {step3Active ? "Actualización confirmada · merge JSONB" : "Respuesta al alta · RucService.mcp_create_ruc"}
          </span>
          <StatusBadge
            status={step3Active ? "ALLOWED" : "CONFLICT_EXISTS"}
            size="sm"
            delaySec={0.5}
          />
        </div>

        <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
          {swapP < 1 ? (
            <div style={{ position: "absolute", inset: 0, opacity: 1 - swapP }}>
              <JsonPayloadCard
                bare
                data={{
                  status: "CONFLICT_EXISTS",
                  existing_record: {
                    ruc: SEED_RUC.ruc,
                    razon_social: SEED_RUC.razonSocial,
                    extra_data: SEED_RUC.extraData,
                  },
                }}
                highlightKeys={["existing_record"]}
                highlightFromSec={conflictAt}
                accentColor={semantic.warning}
                fontSize={22}
              />
            </div>
          ) : null}

          {swapP > 0 ? (
            <div style={{ position: "absolute", inset: 0, opacity: swapP }}>
              <JsonPayloadCard
                bare
                data={{
                  ruc: SEED_RUC.ruc,
                  estado: SEED_RUC.estado,
                  extra_data: CONFLICT_FLOW_FIXTURE.mergedExtraData,
                }}
                highlightKeys={["extra_data"]}
                highlightFromSec={updateAt + 0.15}
                accentColor={semantic.allowed}
                fontSize={22}
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
