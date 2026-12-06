import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { OPERATOR_NEW_RUC, SEED_RUC } from "../../data/fixtures";
import {
  cad,
  fontWeight,
  fonts,
  laser,
  radius,
  semantic,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { JsonPayloadCard } from "../primitives/JsonPayloadCard";
import { StatusBadge } from "../primitives/StatusBadge";
import { lerp, springIn } from "../primitives/motion";

export interface RucTableMockProps {
  readonly operatorCreateAtSec?: number;
  readonly drawerOpenAtSec?: number;
  readonly adminDeleteAtSec?: number;
  readonly style?: CSSProperties;
}

/**
 * Pestaña limpia **Directorio RUC** con el alta de `20131312955` y vista `extra_data` JSONB.
 */
export const RucTableMock: React.FC<RucTableMockProps> = ({
  operatorCreateAtSec = 20.8,
  drawerOpenAtSec = 21.1,
  adminDeleteAtSec = 36.2,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const created = frame >= sec(operatorCreateAtSec, fps);
  const deleted = frame >= sec(adminDeleteAtSec, fps);
  const newRowIn = springIn({ frame, fps, delaySec: operatorCreateAtSec, preset: "gentle" });
  const drawerIn = springIn({ frame, fps, delaySec: drawerOpenAtSec, preset: "gentle" });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 18,
        height: "100%",
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        ...style,
      }}
    >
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
            gridTemplateColumns: "180px 1fr 130px",
            gap: 12,
            alignItems: "center",
            padding: "16px 20px",
            borderBottom: `1px solid ${withAlpha(cad.border, 0.7)}`,
          }}
        >
          <span style={{ ...tabularNums, fontSize: 20, fontWeight: fontWeight.bold, color: cad.textPrimary }}>
            {SEED_RUC.ruc}
          </span>
          <span style={{ fontSize: 18, color: cad.textSecondary }}>{SEED_RUC.razonSocial}</span>
          <div>
            <StatusBadge status="ACTIVO" size="sm" />
          </div>
        </div>

        {created && !deleted ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "180px 1fr 130px",
              gap: 12,
              alignItems: "center",
              padding: "16px 20px",
              backgroundColor: withAlpha(semantic.allowed, 0.1),
              opacity: newRowIn,
              translate: `0px ${lerp(14, 0, newRowIn)}px`,
            }}
          >
            <span style={{ ...tabularNums, fontSize: 20, fontWeight: fontWeight.bold, color: semantic.allowed }}>
              {OPERATOR_NEW_RUC.ruc}
            </span>
            <span style={{ fontSize: 18, color: cad.textPrimary }}>SUNAT</span>
            <div>
              <StatusBadge status="ACTIVO" size="sm" delaySec={operatorCreateAtSec} pulse />
            </div>
          </div>
        ) : null}
      </div>

      {created ? (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 10,
            padding: "18px 22px",
            borderRadius: radius.md,
            backgroundColor: withAlpha(cad.background, 0.85),
            border: `1px solid ${withAlpha(laser.main, 0.55)}`,
            opacity: drawerIn,
            translate: `0px ${lerp(18, 0, drawerIn)}px`,
          }}
        >
          <span style={{ ...tabularNums, fontSize: 16, color: cad.textSecondary }}>
            {OPERATOR_NEW_RUC.ruc} / extra_data · JSONB
          </span>
          <JsonPayloadCard
            bare
            data={OPERATOR_NEW_RUC.extraData}
            highlightKeys={["fuente"]}
            highlightFromSec={drawerOpenAtSec + 0.15}
            accentColor={semantic.allowed}
            fontSize={20}
          />
        </div>
      ) : null}
    </div>
  );
};
