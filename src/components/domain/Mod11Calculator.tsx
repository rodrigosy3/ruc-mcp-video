import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import { SEED_RUC, SEED_RUC_MOD11, computeMod11Breakdown } from "../../data/fixtures";
import {
  cad,
  fontWeight,
  fonts,
  laser,
  radius,
  semantic,
  shadows,
  tabularNums,
  withAlpha,
} from "../../theme/tokens";
import { StatusBadge } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";

export interface Mod11CalculatorProps {
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

/**
 * Calculadora visual limpia de `validate_sunat_ruc` (`app/schemas/ruc.py`)
 * sincronizada con los tres tramos de locución del bloque 3.2.
 */
export const Mod11Calculator: React.FC<Mod11CalculatorProps> = ({ delaySec = 0.2, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const breakdown = computeMod11Breakdown(SEED_RUC_MOD11.ruc);
  const leftIn = springIn({ frame, fps, delaySec, preset: "soft" });
  const rightIn = springIn({ frame, fps, delaySec: delaySec + 0.2, preset: "soft" });
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.1);

  // Tiempos locales del bloque 3.2 (local 0.0 = global 79.0 s = 14.0 s de Escena 3):
  // 0.1-3.3s: "Luego aplicamos Zero Trust..." -> 3.3-7.7s: "El validador verifica..." -> 7.7-12.8s: "si el modelo alucina... 422"
  const weightsStartSec = 3.2;
  const stepPerDigitSec = 0.28;
  const formulaAtSec = 6.2;
  const invalidCardAtSec = 7.7;

  let runningSum = 0;
  for (let i = 0; i < 10; i++) {
    const p = clampInterpolate(
      frame,
      [sec(weightsStartSec + i * stepPerDigitSec, fps), sec(weightsStartSec + i * stepPerDigitSec + 0.24, fps)],
      [0, 1],
      EASE.out,
    );
    runningSum += breakdown.products[i] * p;
  }
  const displayedSum = Math.round(runningSum);

  const formulaZoom = clampInterpolate(
    frame,
    [sec(formulaAtSec, fps), sec(formulaAtSec + 0.55, fps)],
    [0, 1],
    EASE.out,
  );
  const invalidReveal = springIn({ frame, fps, delaySec: invalidCardAtSec, preset: "snappy" });
  const invalidReached = frame >= sec(invalidCardAtSec, fps);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 28,
        width: "100%",
        height: "100%",
        fontFamily: fonts.sans,
        ...style,
      }}
    >
      {/* Izquierda: Tabla Dígito / Peso / Producto + Fórmula */}
      <div
        style={{
          position: "relative",
          flex: 0.6,
          height: 580,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "24px 28px",
          backgroundColor: cad.surface,
          borderRadius: radius.lg,
          border: `1px solid ${cad.border}`,
          boxShadow: shadows.elevation2,
          color: cad.textPrimary,
          opacity: leftIn,
          translate: `${lerp(-28, 0, leftIn)}px 0px`,
          overflow: "hidden",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 3,
            width: `${leftIn * 100}%`,
            backgroundColor: laser.main,
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ ...tabularNums, fontSize: 18, color: cad.textSecondary }}>SUNAT · Módulo 11</span>
          <span style={{ ...tabularNums, fontSize: 16, color: semantic.mcp }}>prefijos 10 · 15 · 17 · 20</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Dígitos */}
          <div style={{ display: "grid", gridTemplateColumns: "92px repeat(11, 1fr)", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 16, color: cad.textSecondary }}>Dígito</span>
            {breakdown.digits.map((digit, i) => {
              const isCheck = i === 10;
              const activeP = isCheck
                ? formulaZoom
                : clampInterpolate(
                    frame,
                    [sec(weightsStartSec + i * stepPerDigitSec, fps), sec(weightsStartSec + i * stepPerDigitSec + 0.22, fps)],
                    [0, 1],
                    EASE.out,
                  );
              return (
                <div
                  key={i}
                  style={{
                    height: 62,
                    borderRadius: radius.sm,
                    border: `1.5px solid ${
                      isCheck ? semantic.allowed : activeP > 0.2 ? laser.main : cad.border
                    }`,
                    backgroundColor: isCheck
                      ? withAlpha(semantic.allowed, 0.14)
                      : withAlpha(laser.main, 0.08 * activeP),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    ...tabularNums,
                    fontSize: 32,
                    fontWeight: fontWeight.bold,
                    color: isCheck ? semantic.allowed : cad.textPrimary,
                  }}
                >
                  {digit}
                </div>
              );
            })}
          </div>

          {/* Pesos */}
          <div style={{ display: "grid", gridTemplateColumns: "92px repeat(11, 1fr)", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 16, color: cad.textSecondary }}>Peso</span>
            {breakdown.weights.map((weight, i) => (
              <div
                key={i}
                style={{
                  height: 44,
                  borderRadius: 5,
                  backgroundColor: withAlpha(cad.background, 0.65),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  ...tabularNums,
                  fontSize: 20,
                  color: cad.textSecondary,
                }}
              >
                {weight}
              </div>
            ))}
            <div style={{ textAlign: "center", ...tabularNums, fontSize: 18, color: cad.textSecondary }}>·</div>
          </div>

          {/* Productos */}
          <div style={{ display: "grid", gridTemplateColumns: "92px repeat(11, 1fr)", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 16, color: cad.textSecondary }}>Producto</span>
            {breakdown.products.map((prod, i) => {
              const p = clampInterpolate(
                frame,
                [sec(weightsStartSec + i * stepPerDigitSec + 0.05, fps), sec(weightsStartSec + i * stepPerDigitSec + 0.26, fps)],
                [0, 1],
                EASE.out,
              );
              return (
                <div
                  key={i}
                  style={{
                    height: 48,
                    borderRadius: 5,
                    border: `1px solid ${withAlpha(laser.main, 0.45 * p)}`,
                    backgroundColor: withAlpha(laser.main, 0.1 * p),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    ...tabularNums,
                    fontSize: 20,
                    fontWeight: fontWeight.bold,
                    color: p > 0.2 ? cad.textPrimary : withAlpha(cad.textSecondary, 0.35),
                  }}
                >
                  {prod}
                </div>
              );
            })}
            <div style={{ textAlign: "center", ...tabularNums, fontSize: 18, color: cad.textSecondary }}>·</div>
          </div>
        </div>

        {/* Fórmula limpia */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 22px",
            borderRadius: radius.md,
            border: `1.5px solid ${formulaZoom > 0.2 ? semantic.allowed : cad.border}`,
            backgroundColor: withAlpha(cad.background, 0.85),
            scale: lerp(0.99, 1.012, formulaZoom),
          }}
        >
          <span style={{ ...tabularNums, fontSize: 28, fontWeight: fontWeight.bold, color: cad.textSecondary }}>
            Σ = <span style={{ color: cad.textPrimary }}>{displayedSum}</span>
          </span>
          <span
            style={{
              ...tabularNums,
              fontSize: 32,
              fontWeight: fontWeight.heavy,
              color: formulaZoom > 0.2 ? semantic.allowed : cad.textSecondary,
            }}
          >
            11 - (98 % 11) = <span style={{ color: semantic.allowed }}>1</span>
          </span>
        </div>
      </div>

      {/* Derecha: 2 tarjetas minimalistas con aire vertical (Válido vs 422) */}
      <div
        style={{
          flex: 0.4,
          height: 580,
          display: "flex",
          flexDirection: "column",
          gap: 22,
          opacity: rightIn,
          translate: `${lerp(28, 0, rightIn)}px 0px`,
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 12,
            padding: "22px 30px",
            borderRadius: radius.lg,
            backgroundColor: cad.surface,
            border: `1.5px solid ${withAlpha(semantic.allowed, 0.8)}`,
            boxShadow: shadows.elevation1,
            color: cad.textPrimary,
          }}
        >
          <div style={{ ...tabularNums, fontSize: 46, fontWeight: fontWeight.heavy, letterSpacing: "0.03em", lineHeight: 1.08 }}>
            2060182011<span style={{ color: semantic.allowed }}>1</span>
          </div>
          <div style={{ fontSize: 16, color: cad.textSecondary, fontWeight: fontWeight.medium }}>
            {SEED_RUC.razonSocial}
          </div>
          <div style={{ marginTop: 2 }}>
            <StatusBadge status="VALID" size="md" delaySec={0.5} />
          </div>
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 14,
            padding: "22px 30px",
            borderRadius: radius.lg,
            backgroundColor: cad.surface,
            border: `1.5px solid ${invalidReached ? semantic.denied : cad.border}`,
            boxShadow: invalidReached
              ? `${shadows.elevation2}, 0 0 ${Math.round(18 + 10 * pulse)}px ${withAlpha(semantic.denied, 0.26)}`
              : shadows.elevation1,
            color: cad.textPrimary,
            opacity: invalidReached ? 1 : 0.28,
            scale: lerp(0.97, 1, invalidReached ? invalidReveal : 1),
          }}
        >
          <div style={{ ...tabularNums, fontSize: 46, fontWeight: fontWeight.heavy, letterSpacing: "0.03em", lineHeight: 1.08 }}>
            2060182011<span style={{ color: semantic.denied }}>2</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <StatusBadge status="422" size="md" delaySec={invalidCardAtSec} pulse={invalidReached} />
            <span style={{ ...tabularNums, fontSize: 16, color: cad.textSecondary }}>0 consultas SQL</span>
          </div>
        </div>
      </div>
    </div>
  );
};
