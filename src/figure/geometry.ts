export type Pt = [number, number];
export const DEG = Math.PI / 180;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix = (p: Pt, q: Pt, t: number): Pt => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
export const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const unit = (a: Pt, b: Pt): Pt => {
  const d = dist(a, b) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
/** p moved `k` along u, and optionally `j` along v. */
export const add = (p: Pt, u: Pt, k: number, v: Pt = [0, 0], j = 0): Pt => [
  p[0] + u[0] * k + v[0] * j,
  p[1] + u[1] * k + v[1] * j,
];
/** Unit vector for an angle in degrees: 0 points right, 90 points down. */
export const dir = (deg: number): Pt => [Math.cos(deg * DEG), Math.sin(deg * DEG)];
export const angleOf = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG;
/** Turn by the shorter way round. */
export const lerpAngle = (a: number, b: number, t: number) => {
  const d = ((((b - a) % 360) + 540) % 360) - 180;
  return a + d * t;
};

const n = (x: number) => String(+x.toFixed(1));
export const P = (p: Pt) => `${n(p[0])} ${n(p[1])}`;
export const num = n;

/** Two-bone solver: where the elbow or knee sits when both ends of the limb are known. */
export function joint(a: Pt, b: Pt, l1: number, l2: number, side: number): Pt {
  const d = Math.min(Math.max(dist(a, b), Math.abs(l1 - l2) + 0.1), l1 + l2 - 0.01);
  const u = unit(a, b);
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  return [a[0] + u[0] * k + side * u[1] * h, a[1] + u[1] * k - side * u[0] * h];
}

/** Outline of a tapered limb segment: two circles joined by their outer tangents. */
export function capsule(a: Pt, ra: number, b: Pt, rb: number): string {
  const d = dist(a, b);
  if (d < Math.abs(ra - rb) + 0.01) {
    const [c, r] = ra > rb ? [a, ra] : [b, rb];
    return `M${P([c[0] - r, c[1]])}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0Z`;
  }
  const th = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const f = Math.acos((ra - rb) / d);
  const c = (p: Pt, r: number, w: number) => P([p[0] + r * Math.cos(w), p[1] + r * Math.sin(w)]);
  return (
    `M${c(a, ra, th + f)}L${c(b, rb, th + f)}A${rb} ${rb} 0 ${f > Math.PI / 2 ? 1 : 0} 0 ${c(b, rb, th - f)}` +
    `L${c(a, ra, th - f)}A${ra} ${ra} 0 ${f < Math.PI / 2 ? 1 : 0} 0 ${c(a, ra, th + f)}Z`
  );
}
