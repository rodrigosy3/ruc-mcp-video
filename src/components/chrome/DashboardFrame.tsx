import type { CSSProperties, ReactNode } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import type { AuditKpis } from "../../data/fixtures";
import {
  cad,
  fontSize,
  fontWeight,
  fonts,
  laser,
  radius,
  semantic,
  shadows,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";
import { KpiStrip } from "./KpiStrip";

export type DashboardTab = "rucs" | "audit";

const TAB_LABELS: Record<DashboardTab, string> = {
  rucs: "Directorio RUC",
  audit: "Auditoría MCP",
};
const TAB_ORDER: readonly DashboardTab[] = ["rucs", "audit"];
const TAB_WIDTH = 230;

export interface TabSwitch {
  readonly atSec: number;
  readonly tab: DashboardTab;
}

export interface DashboardFrameProps {
  /** Pestaña inicial. */
  readonly initialTab?: DashboardTab;
  /** Conmutaciones de pestaña en segundos locales. */
  readonly tabSchedule?: readonly TabSwitch[];
  readonly rucsContent?: ReactNode;
  readonly auditContent?: ReactNode;
  /** KPIs vigentes por segundo local (p. ej. `getAuditKpisAt`). */
  readonly kpiValuesAt: (localSec: number) => AuditKpis;
  readonly kpiTimeOffsetSec?: number;
  readonly title?: string;
  readonly route?: string;
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

const resolveTab = (frame: number, fps: number, initial: DashboardTab, schedule: readonly TabSwitch[]) => {
  let tab = initial;
  let prev = initial;
  let since = Number.POSITIVE_INFINITY;
  for (const s of schedule) {
    const f = sec(s.atSec, fps);
    if (frame >= f) {
      prev = tab;
      tab = s.tab;
      since = frame - f;
    }
  }
  return { tab, prev, since };
};

/**
 * Marco estilizado del Dashboard SSR de `ruc-mcp-demo` (`GET /`) con `KpiStrip`
 * integrado y pestañas conmutables `Directorio RUC` / `Auditoría MCP`.
 */
export const DashboardFrame: React.FC<DashboardFrameProps> = ({
  initialTab = "audit",
  tabSchedule = [],
  rucsContent,
  auditContent,
  kpiValuesAt,
  kpiTimeOffsetSec = 0,
  title = "Dashboard RUC",
  route = "GET /",
  delaySec = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = springIn({ frame, fps, delaySec, preset: "soft" });
  const { tab, prev, since } = resolveTab(frame, fps, initialTab, tabSchedule);

  const switchDur = sec(0.45, fps);
  const switchP = Number.isFinite(since) ? clampInterpolate(since, [0, switchDur], [0, 1], EASE.inOut) : 1;
  const indicatorX = lerp(TAB_ORDER.indexOf(prev) * TAB_WIDTH, TAB_ORDER.indexOf(tab) * TAB_WIDTH, switchP);
  const live = 0.5 + 0.5 * oscillate(frame, fps, 1.6);

  const contentFor = (t: DashboardTab) => (t === "rucs" ? rucsContent : auditContent);

  return (
    <div
      style={{
        position: "relative",
        flex: 1,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: cad.surface,
        border: `1px solid ${cad.border}`,
        borderRadius: radius.lg,
        boxShadow: shadows.elevation2,
        overflow: "hidden",
        fontFamily: fonts.sans,
        color: cad.textPrimary,
        opacity: enter,
        translate: `${lerp(40, 0, enter)}px 0px`,
        ...style,
      }}
    >
      {/* Barra superior */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "14px 22px",
          borderBottom: `1px solid ${cad.border}`,
          backgroundColor: withAlpha(cad.background, 0.55),
        }}
      >
        <span
          style={{
            ...tabularNums,
            fontSize: fontSize.micro,
            fontWeight: fontWeight.bold,
            color: semantic.mcp,
            padding: "4px 10px",
            border: `1px solid ${withAlpha(semantic.mcp, 0.6)}`,
            borderRadius: 6,
          }}
        >
          {route}
        </span>
        <span style={{ fontSize: fontSize.label, fontWeight: fontWeight.semibold }}>{title}</span>
        <span style={{ ...tabularNums, fontSize: fontSize.micro, color: cad.textSecondary }}>ruc-mcp-demo · SSR</span>
        <span style={{ flex: 1 }} />
        <span
          style={{
            ...tabularNums,
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontSize: fontSize.micro,
            color: semantic.allowed,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: 999,
              backgroundColor: semantic.allowed,
              boxShadow: `0 0 ${Math.round(4 + 10 * live)}px ${withAlpha(semantic.allowed, 0.8)}`,
            }}
          />
          EN VIVO
        </span>
      </div>

      {/* KPIs */}
      <div style={{ padding: "18px 22px 8px" }}>
        <KpiStrip valuesAt={kpiValuesAt} timeOffsetSec={kpiTimeOffsetSec} compact />
      </div>

      {/* Pestañas */}
      <div style={{ position: "relative", display: "flex", padding: "0 22px", borderBottom: `1px solid ${cad.border}` }}>
        {TAB_ORDER.map((t) => {
          const isActive = t === tab;
          const activeness = isActive ? switchP : t === prev ? 1 - switchP : 0;
          return (
            <div
              key={t}
              style={{
                width: TAB_WIDTH,
                padding: "14px 0",
                textAlign: "center",
                fontSize: fontSize.micro + 2,
                fontWeight: fontWeight.semibold,
                color: activeness > 0.5 ? cad.textPrimary : cad.textSecondary,
              }}
            >
              {TAB_LABELS[t]}
            </div>
          );
        })}
        <div
          style={{
            position: "absolute",
            bottom: -1,
            left: 22 + indicatorX,
            width: TAB_WIDTH,
            height: 3,
            backgroundColor: laser.main,
            boxShadow: `0 0 10px ${withAlpha(laser.main, 0.6)}`,
          }}
        />
      </div>

      {/* Contenido con fundido cruzado entre pestañas */}
      <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
        {prev !== tab && switchP < 1 ? (
          <div style={{ position: "absolute", inset: 0, padding: 22, opacity: 1 - switchP }}>{contentFor(prev)}</div>
        ) : null}
        <div
          style={{
            position: "absolute",
            inset: 0,
            padding: 22,
            opacity: switchP,
            translate: `0px ${lerp(10, 0, switchP)}px`,
          }}
        >
          {contentFor(tab)}
        </div>
      </div>
    </div>
  );
};
