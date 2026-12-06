import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sec } from "../../config/timeline";
import {
  INVALID_RUC,
  SEED_RUC,
  SEED_RUC_MOD11,
  SUNAT_VALID_PREFIXES,
  computeMod11Breakdown,
} from "../../data/fixtures";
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
import { StatusBadge } from "../primitives/StatusBadge";
import { clampInterpolate, EASE, lerp, oscillate, springIn } from "../primitives/motion";

export interface Mod11CalculatorProps {
  /** Segundo local (relativo al inicio del bloque 3.2) en que entra el componente. */
  readonly delaySec?: number;
  readonly style?: CSSProperties;
}

/**
 * Pantalla dividida del validador `app/schemas/ruc.py` (`validate_sunat_ruc`):
 * Izquierda: 11 celdas tabulares de `20601820111`, multiplicación progresiva por pesos
 * `(5,4,3,2,7,6,5,4,3,2)` -> suma `98` -> `11 - (98 % 11) = 1`.
 * Derecha: contraste `20601820111` (`VALID` verde) vs. `20601820112` (`422 VALIDATION_ERROR` rojo).
 */
export const Mod11Calculator: React.FC<Mod11CalculatorProps> = ({ delaySec = 0.2, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const breakdown = computeMod11Breakdown(SEED_RUC_MOD11.ruc);
  const leftIn = springIn({ frame, fps, delaySec, preset: "soft" });
  const rightIn = springIn({ frame, fps, delaySec: delaySec + 0.25, preset: "soft" });
  const pulse = 0.5 + 0.5 * oscillate(frame, fps, 2.1);

  // Tiempos internos relativos al inicio del bloque 3.2 (duración 13.0 s: 14.0 -> 27.0 s).
  const weightsStartSec = 2.6;
  const stepPerDigitSec = 0.32;
  const formulaAtSec = 6.6;
  const validCardAtSec = 7.4;
  const invalidCardAtSec = 9.8;

  // Suma acumulada conforme se iluminan los 10 productos.
  let runningSum = 0;
  for (let i = 0; i < 10; i++) {
    const p = clampInterpolate(
      frame,
      [sec(weightsStartSec + i * stepPerDigitSec, fps), sec(weightsStartSec + i * stepPerDigitSec + 0.28, fps)],
      [0, 1],
      EASE.out,
    );
    runningSum += breakdown.products[i] * p;
  }
  const displayedSum = Math.round(runningSum);

  const formulaZoom = clampInterpolate(
    frame,
    [sec(formulaAtSec, fps), sec(formulaAtSec + 0.6, fps)],
    [0, 1],
    EASE.out,
  );
  const invalidReveal = springIn({ frame, fps, delaySec: invalidCardAtSec, preset: "snappy" });

  return (
    <div style={{ display: "flex", gap: 28, width: "100%", height: "100%", fontFamily: fonts.sans, ...style }}>
      {/* Columna izquierda (56%): desglose matemático Mod-11 */}
      <div
        style={{
          position: "relative",
          flex: 0.56,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "26px 28px",
          backgroundColor: cad.surface,
          borderRadius: radius.lg,
          border: `1px solid ${cad.border}`,
          boxShadow: shadows.elevation2,
          color: cad.textPrimary,
          opacity: leftIn,
          translate: `${lerp(-32, 0, leftIn)}px 0px`,
          overflow: "hidden",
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

        {/* Cabecera */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div style={{ ...tabularNums, fontSize: 15, letterSpacing: letterSpacing.wide, color: cad.textSecondary }}>
              ● app/schemas/ruc.py · RucCreateDTO
            </div>
            <div style={{ fontSize: 28, fontWeight: fontWeight.bold, marginTop: 4 }}>
              validate_sunat_ruc · Módulo 11
            </div>
          </div>
          <div
            style={{
              ...tabularNums,
              padding: "6px 12px",
              borderRadius: 6,
              border: `1px solid ${withAlpha(semantic.mcp, 0.6)}`,
              backgroundColor: withAlpha(semantic.mcp, 0.1),
              color: semantic.mcp,
              fontSize: 15,
              fontWeight: fontWeight.semibold,
            }}
          >
            prefijos válidos: {SUNAT_VALID_PREFIXES.join(" · ")}
          </div>
        </div>

        {/* 11 celdas tabulares del RUC + fila de pesos + fila de productos */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ ...tabularNums, fontSize: 14, color: cad.textSecondary, letterSpacing: letterSpacing.wide }}>
            10 DÍGITOS BASE + DÍGITO VERIFICADOR [11]
          </div>

          {/* Fila 1: Dígitos */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {breakdown.digits.map((digit, i) => {
              const isCheck = i === 10;
              const isPrefix = i < 2;
              const activeP = isCheck
                ? formulaZoom
                : clampInterpolate(
                    frame,
                    [sec(weightsStartSec + i * stepPerDigitSec, fps), sec(weightsStartSec + i * stepPerDigitSec + 0.25, fps)],
                    [0, 1],
                    EASE.out,
                  );

              const borderColor = isCheck
                ? formulaZoom > 0.2
                  ? semantic.allowed
                  : cad.border
                : activeP > 0.2
                  ? laser.main
                  : isPrefix
                    ? withAlpha(semantic.mcp, 0.7)
                    : cad.border;

              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
                  {isCheck ? (
                    <div
                      style={{
                        width: 2,
                        height: 54,
                        backgroundColor: laser.main,
                        marginRight: 2,
                      }}
                    />
                  ) : null}
                  <div
                    style={{
                      flex: 1,
                      height: 64,
                      borderRadius: radius.sm,
                      border: `1.5px solid ${borderColor}`,
                      backgroundColor: isCheck
                        ? withAlpha(semantic.allowed, 0.14 * formulaZoom)
                        : withAlpha(laser.main, 0.1 * activeP),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      ...tabularNums,
                      fontSize: 32,
                      fontWeight: fontWeight.bold,
                      color: isCheck && formulaZoom > 0.2 ? semantic.allowed : cad.textPrimary,
                      scale: lerp(1, 1.06, isCheck ? formulaZoom : activeP * 0.5),
                    }}
                  >
                    {digit}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Fila 2: Pesos SUNAT */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {breakdown.weights.map((weight, i) => {
              const p = clampInterpolate(
                frame,
                [sec(weightsStartSec + i * stepPerDigitSec, fps), sec(weightsStartSec + i * stepPerDigitSec + 0.25, fps)],
                [0, 1],
                EASE.out,
              );
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 40,
                    borderRadius: 5,
                    border: `1px solid ${withAlpha(semantic.mcp, lerp(0.25, 0.75, p))}`,
                    backgroundColor: withAlpha(semantic.mcp, 0.08 * p),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    ...tabularNums,
                    fontSize: 18,
                    fontWeight: fontWeight.semibold,
                    color: p > 0.2 ? semantic.mcp : cad.textSecondary,
                  }}
                >
                  ×{weight}
                </div>
              );
            })}
            <div style={{ flex: 1, marginLeft: 10, textAlign: "center", ...tabularNums, fontSize: 14, color: cad.textSecondary }}>
              verif.
            </div>
          </div>

          {/* Fila 3: Productos individuales */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {breakdown.products.map((prod, i) => {
              const p = clampInterpolate(
                frame,
                [sec(weightsStartSec + i * stepPerDigitSec + 0.08, fps), sec(weightsStartSec + i * stepPerDigitSec + 0.3, fps)],
                [0, 1],
                EASE.out,
              );
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 44,
                    borderRadius: 5,
                    border: `1px solid ${withAlpha(cad.border, lerp(0.4, 1, p))}`,
                    backgroundColor: withAlpha(cad.background, 0.8),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    ...tabularNums,
                    fontSize: 20,
                    fontWeight: fontWeight.bold,
                    color: laser.main,
                    opacity: lerp(0.2, 1, p),
                    translate: `0px ${lerp(8, 0, p)}px`,
                  }}
                >
                  {prod}
                </div>
              );
            })}
            <div
              style={{
                flex: 1,
                marginLeft: 10,
                height: 44,
                borderRadius: 5,
                border: `1px dashed ${withAlpha(semantic.allowed, lerp(0.3, 0.9, formulaZoom))}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                ...tabularNums,
                fontSize: 20,
                fontWeight: fontWeight.bold,
                color: semantic.allowed,
                opacity: lerp(0.35, 1, formulaZoom),
              }}
            >
              ={breakdown.expectedCheckDigit}
            </div>
          </div>
        </div>

        {/* Tarjeta de fórmula con ligero zoom de cámara */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 18,
            padding: "18px 22px",
            borderRadius: radius.md,
            border: `1.5px solid ${formulaZoom > 0.2 ? semantic.allowed : cad.border}`,
            backgroundColor: withAlpha(cad.background, 0.88),
            boxShadow:
              formulaZoom > 0.2
                ? `0 0 ${Math.round(18 + 10 * pulse)}px ${withAlpha(semantic.allowed, 0.25)}`
                : "none",
            scale: lerp(0.985, 1.015, formulaZoom),
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ ...tabularNums, fontSize: 14, color: cad.textSecondary, letterSpacing: letterSpacing.wide }}>
              SUMA DE PRODUCTOS
            </span>
            <span style={{ ...tabularNums, fontSize: 34, fontWeight: fontWeight.heavy, color: cad.textPrimary }}>
              Σ = {displayedSum}
            </span>
          </div>

          <div style={{ width: 1, height: 48, backgroundColor: cad.border }} />

          <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
            <span style={{ ...tabularNums, fontSize: 14, color: cad.textSecondary, letterSpacing: letterSpacing.wide }}>
              CÁLCULO DEL DÍGITO VERIFICADOR
            </span>
            <span
              style={{
                ...tabularNums,
                fontSize: 30,
                fontWeight: fontWeight.bold,
                color: formulaZoom > 0.2 ? semantic.allowed : cad.textSecondary,
              }}
            >
              {SEED_RUC_MOD11.formula}
            </span>
          </div>

          <StatusBadge status="VALID" delaySec={validCardAtSec} pulse={formulaZoom > 0.5} />
        </div>
      </div>

      {/* Columna derecha (44%): contraste RUC válido vs. RUC alucinado rechazado */}
      <div
        style={{
          flex: 0.44,
          display: "flex",
          flexDirection: "column",
          gap: 24,
          opacity: rightIn,
          translate: `${lerp(32, 0, rightIn)}px 0px`,
        }}
      >
        {/* Caso 1: RUC válido */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "24px 26px",
            borderRadius: radius.lg,
            backgroundColor: cad.surface,
            border: `1.5px solid ${withAlpha(semantic.allowed, 0.8)}`,
            boxShadow: shadows.elevation1,
            color: cad.textPrimary,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ ...tabularNums, fontSize: 15, color: semantic.allowed, fontWeight: fontWeight.bold }}>
              ● RUC REAL · DÍGITO COINCIDE
            </span>
            <StatusBadge status="VALID" size="md" delaySec={validCardAtSec} />
          </div>

          <div>
            <div style={{ ...tabularNums, fontSize: 44, fontWeight: fontWeight.heavy, letterSpacing: "0.04em" }}>
              2060182011<span style={{ color: semantic.allowed }}>1</span>
            </div>
            <div style={{ fontSize: 20, color: cad.textSecondary, marginTop: 6 }}>{SEED_RUC.razonSocial}</div>
          </div>

          <div
            style={{
              padding: "10px 14px",
              borderRadius: radius.sm,
              backgroundColor: withAlpha(semantic.allowed, 0.1),
              border: `1px solid ${withAlpha(semantic.allowed, 0.4)}`,
              ...tabularNums,
              fontSize: 16,
              color: semantic.allowed,
            }}
          >
            Pydantic aprueba DTO → continúa a RucService
          </div>
        </div>

        {/* Caso 2: RUC alterado / alucinado por LLM */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "24px 26px",
            borderRadius: radius.lg,
            backgroundColor: cad.surface,
            border: `1.5px solid ${invalidReveal > 0.2 ? semantic.denied : cad.border}`,
            boxShadow:
              invalidReveal > 0.2
                ? `${shadows.elevation2}, 0 0 ${Math.round(20 + 10 * pulse)}px ${withAlpha(semantic.denied, 0.28)}`
                : shadows.elevation1,
            color: cad.textPrimary,
            scale: lerp(0.97, 1, invalidReveal || 1),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <span style={{ ...tabularNums, fontSize: 15, color: semantic.denied, fontWeight: fontWeight.bold }}>
              ● DÍGITO ALTERADO / ALUCINACIÓN IA
            </span>
            <StatusBadge status="422" size="sm" delaySec={invalidCardAtSec} pulse={invalidReveal > 0.4} />
          </div>

          <div>
            <div style={{ ...tabularNums, fontSize: 44, fontWeight: fontWeight.heavy, letterSpacing: "0.04em" }}>
              2060182011
              <span
                style={{
                  color: semantic.denied,
                  textDecoration: "underline",
                  textDecorationColor: semantic.denied,
                }}
              >
                2
              </span>
            </div>
            <div style={{ ...tabularNums, fontSize: 17, color: cad.textSecondary, marginTop: 6 }}>
              {INVALID_RUC.message}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 14px",
              borderRadius: radius.sm,
              backgroundColor: withAlpha(semantic.denied, 0.12),
              border: `1px solid ${withAlpha(semantic.denied, 0.55)}`,
              ...tabularNums,
              fontSize: 16,
              color: semantic.denied,
              fontWeight: fontWeight.semibold,
            }}
          >
            <span>✕ Bloqueado antes de tocar PostgreSQL</span>
            <span>0 queries SQL</span>
          </div>
        </div>
      </div>
    </div>
  );
};
