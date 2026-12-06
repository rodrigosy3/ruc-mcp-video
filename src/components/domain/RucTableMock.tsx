import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { OPERATOR_NEW_RUC, SEED_RUC } from "../../data/fixtures";
import {
  cad,
  fontWeight,
  fonts,
  laser,
  letterSpacing,
  radius,
  semantic,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { JsonPayloadCard } from "../primitives/JsonPayloadCard";
import { StatusBadge } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, springIn } from "../primitives/motion";

export interface RucTableMockProps {
  /** Segundo local de la Escena 4 en que `operator` registra el segundo RUC. */
  readonly operatorCreateAtSec?: number;
  /** Segundo local en que se abre el drawer de inspección `extra_data` JSONB. */
  readonly drawerOpenAtSec?: number;
  /** Segundo local en que `admin` borra el segundo RUC. */
  readonly adminDeleteAtSec?: number;
  readonly style?: CSSProperties;
}

/**
 * Vista de la pestaña **Directorio RUC** (`GET /api/v1/rucs`) para la Escena 4:
 * muestra el RUC semilla, anima el alta de `OPERATOR_NEW_RUC` (`20131312955`) y
 * despliega un drawer inferior inspeccionando `extra_data` JSONB.
 */
export const RucTableMock: React.FC<RucTableMockProps> = ({
  operatorCreateAtSec = 23.0,
  drawerOpenAtSec = 23.4,
  adminDeleteAtSec = 38.0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const created = frame >= sec(operatorCreateAtSec, fps);
  const deleted = frame >= sec(adminDeleteAtSec, fps);
  const newRowIn = springIn({ frame, fps, delaySec: operatorCreateAtSec, preset: "gentle" });
  const newRowFlash = created
    ? clampInterpolate(
        frame - sec(operatorCreateAtSec, fps),
        [0, sec(1.5, fps)],
        [1, 0],
        EASE.out,
      )
    : 0;
  const drawerIn = springIn({ frame, fps, delaySec: drawerOpenAtSec, preset: "gentle" });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 16,
        height: "100%",
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        ...style,
      }}
    >
      {/* Tabla de contribuyentes */}
      <div
        style={{
          borderRadius: radius.md,
          border: `1px solid ${cad.border}`,
          backgroundColor: withAlpha(cad.background, 0.62),
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "156px 1fr 124px 136px",
            gap: 12,
            padding: "12px 18px",
            borderBottom: `1px solid ${cad.border}`,
            backgroundColor: withAlpha(cad.background, 0.85),
            ...tabularNums,
            fontSize: 13,
            fontWeight: fontWeight.bold,
            letterSpacing: letterSpacing.wide,
            color: cad.textSecondary,
          }}
        >
          <span>RUC</span>
          <span>RAZÓN SOCIAL</span>
          <span>ESTADO</span>
          <span>ORIGEN</span>
        </div>

        {/* Fila 1: RUC semilla */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "156px 1fr 124px 136px",
            gap: 12,
            alignItems: "center",
            padding: "15px 18px",
            borderBottom: `1px solid ${withAlpha(cad.border, 0.7)}`,
          }}
        >
          <span style={{ ...tabularNums, fontSize: 18, fontWeight: fontWeight.bold, color: semantic.mcp }}>
            {SEED_RUC.ruc}
          </span>
          <span style={{ fontSize: 17, fontWeight: fontWeight.medium }}>{SEED_RUC.razonSocial}</span>
          <div>
            <StatusBadge status="ACTIVO" size="sm" />
          </div>
          <span style={{ ...tabularNums, fontSize: 14, color: cad.textSecondary }}>seed inicial</span>
        </div>

        {/* Fila 2: Nuevo RUC dado de alta por operator */}
        {created ? (
          <div
            style={{
              position: "relative",
              display: "grid",
              gridTemplateColumns: "156px 1fr 124px 136px",
              gap: 12,
              alignItems: "center",
              padding: "15px 18px",
              backgroundColor: deleted
                ? withAlpha(semantic.denied, 0.08)
                : withAlpha(semantic.allowed, 0.09 + 0.16 * newRowFlash),
              opacity: Math.min(1, newRowIn * 1.35) * (deleted ? 0.55 : 1),
              translate: `0px ${lerp(18, 0, newRowIn)}px`,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: 3,
                backgroundColor: deleted ? semantic.denied : semantic.allowed,
              }}
            />
            <span
              style={{
                ...tabularNums,
                fontSize: 18,
                fontWeight: fontWeight.bold,
                color: deleted ? semantic.denied : semantic.allowed,
                textDecoration: deleted ? "line-through" : "none",
              }}
            >
              {OPERATOR_NEW_RUC.ruc}
            </span>
            <span
              style={{
                fontSize: 16,
                fontWeight: fontWeight.semibold,
                textDecoration: deleted ? "line-through" : "none",
              }}
            >
              {OPERATOR_NEW_RUC.razonSocial}
            </span>
            <div>
              <StatusBadge
                status={deleted ? "DENIED" : "ACTIVO"}
                label={deleted ? "ELIMINADO" : "ACTIVO"}
                size="sm"
                delaySec={operatorCreateAtSec}
                pulse={newRowFlash > 0.3}
              />
            </div>
            <span style={{ ...tabularNums, fontSize: 14, color: semantic.allowed }}>MCP · operator</span>
          </div>
        ) : null}
      </div>

      {/* Drawer / modal rápido de detalle JSONB */}
      {created ? (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            padding: "16px 20px",
            borderRadius: radius.md,
            backgroundColor: withAlpha(cad.background, 0.85),
            border: `1.5px solid ${withAlpha(laser.main, 0.7)}`,
            opacity: drawerIn,
            translate: `0px ${lerp(22, 0, drawerIn)}px`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ ...tabularNums, fontSize: 14, fontWeight: fontWeight.bold, color: laser.main }}>
              ● DETALLE RUC {OPERATOR_NEW_RUC.ruc} · COLUMNA JSONB extra_data
            </span>
            <StatusBadge status="ALLOWED" label="Mod-11 verificado" size="sm" delaySec={drawerOpenAtSec} />
          </div>

          <JsonPayloadCard
            bare
            data={{
              ruc: OPERATOR_NEW_RUC.ruc,
              estado: OPERATOR_NEW_RUC.estado,
              extra_data: OPERATOR_NEW_RUC.extraData,
            }}
            highlightKeys={["extra_data"]}
            highlightFromSec={drawerOpenAtSec + 0.15}
            accentColor={semantic.allowed}
            fontSize={17}
          />
        </div>
      ) : null}
    </div>
  );
};
