/** SVG geometry for the Tie-Up cards. Every card is drawn on a 540 × 960 canvas. */
export type Point = [number, number];

const n = (v: number) => v.toFixed(1);

/** A smooth line through the points, flowing sideways, or downwards when vertical. */
function curve(points: Point[], vertical: boolean, start: 'M' | 'L') {
  let d = `${start}${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const midX = (ax + bx) / 2;
    const midY = (ay + by) / 2;
    d += vertical
      ? `C${n(ax)} ${n(midY)} ${n(bx)} ${n(midY)} ${n(bx)} ${n(by)}`
      : `C${n(midX)} ${n(ay)} ${n(midX)} ${n(by)} ${n(bx)} ${n(by)}`;
  }
  return d;
}

/** The area between two smooth lines. */
export const band = (a: Point[], b: Point[], vertical = false) =>
  `${curve(a, vertical, 'M')}${curve([...b].reverse(), vertical, 'L')}Z`;

/** Splits a river into stacked bands whose widths follow the given amounts. */
export function riverBands(xs: number[], tops: number[], widths: number[], amounts: number[]) {
  const total = amounts.reduce((a, b) => a + b, 0) || 1;
  let sum = 0;
  return amounts.map(amount => {
    const from = sum / total;
    sum += amount;
    const to = sum / total;
    return band(
      xs.map((x, i): Point => [x, tops[i] + widths[i] * from]),
      xs.map((x, i): Point => [x, tops[i] + widths[i] * to + 1]),
    );
  });
}

// The winding river on the archetype card, as Bézier segments
const BENDS: [Point, Point, Point, Point][] = [
  [[-60, 250], [20, 250], [80, 300], [170, 300]],
  [[170, 300], [260, 300], [260, 284], [320, 290]],
  [[320, 290], [380, 296], [420, 300], [448, 372]],
  [[448, 372], [474, 440], [420, 486], [330, 488]],
  [[330, 488], [240, 490], [110, 470], [60, 550]],
  [[60, 550], [10, 630], [80, 650], [270, 632]],
];

const path: Point[] = BENDS.flatMap(([a, b, c, d], s) =>
  Array.from({ length: 24 }, (_, i): Point => {
    const t = i / 24;
    const u = 1 - t;
    const at = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
    return [at(0), at(1)];
  }).concat(s === BENDS.length - 1 ? [d] : []));

const lengths = path.reduce<number[]>((acc, p, i) =>
  [...acc, i === 0 ? 0 : acc[i - 1] + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1])], []);

const indexAt = (share: number) => {
  const target = share * lengths[lengths.length - 1];
  const i = lengths.findIndex(l => l >= target);
  return i < 0 ? path.length - 1 : i;
};

/** A point part of the way (0 to 1) along the winding river. */
export const windingPoint = (share: number) => path[indexAt(share)];

/** The stretch of the winding river between two shares of its length. */
export const windingStretch = (from: number, to: number) =>
  `M${path.slice(indexAt(from), indexAt(to) + 1).map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}`;
