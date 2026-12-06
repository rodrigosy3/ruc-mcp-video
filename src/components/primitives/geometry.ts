/**
 * Geometría pura para trazos láser y paquetes (sin medir el DOM).
 */

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface PointOnPath extends Point {
  /** Ángulo de la tangente en grados. */
  readonly angle: number;
}

const segmentLength = (a: Point, b: Point): number => Math.hypot(b.x - a.x, b.y - a.y);

/** Longitud total de una polilínea. */
export const polylineLength = (points: readonly Point[]): number => {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += segmentLength(points[i - 1], points[i]);
  }
  return total;
};

/** Punto (y tangente) a una fracción `t` (0..1) de la longitud de la polilínea. */
export const pointAtProgress = (points: readonly Point[], t: number): PointOnPath => {
  if (points.length === 0) return { x: 0, y: 0, angle: 0 };
  if (points.length === 1) return { ...points[0], angle: 0 };
  const total = polylineLength(points);
  let remaining = Math.min(Math.max(t, 0), 1) * total;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const len = segmentLength(a, b);
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    if (remaining <= len || i === points.length - 1) {
      const k = len === 0 ? 0 : Math.min(remaining / len, 1);
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, angle };
    }
    remaining -= len;
  }
  const last = points[points.length - 1];
  return { ...last, angle: 0 };
};

/** Convierte puntos en un atributo `d` de SVG. */
export const pointsToPath = (points: readonly Point[]): string =>
  points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ");

/**
 * Ruta ortogonal (estilo plano CAD) entre dos puntos con un codo en `bendAt` (0..1)
 * sobre el eje principal.
 */
export const elbowRoute = (
  from: Point,
  to: Point,
  axis: "horizontal" | "vertical" = "horizontal",
  bendAt: number = 0.5,
): Point[] => {
  if (axis === "horizontal") {
    const midX = from.x + (to.x - from.x) * bendAt;
    return [from, { x: midX, y: from.y }, { x: midX, y: to.y }, to];
  }
  const midY = from.y + (to.y - from.y) * bendAt;
  return [from, { x: from.x, y: midY }, { x: to.x, y: midY }, to];
};
