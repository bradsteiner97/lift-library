import { add, dist, num, P, unit, type Pt } from './geometry.ts';
import { drawBody } from './body.ts';
import { attach, drawFixed, drawMoving } from './gear.ts';
import { poseAt } from './pose.ts';
import type { Drawing, Muscle } from './types.ts';

export interface Subject { name: string; muscles: Muscle[]; drawing: Drawing }

/** The lifter and everything that moves, at one moment of the rep. */
export function scene({ drawing, muscles }: Subject, t: number, ghost = false): string {
  const s = poseAt(drawing, t), kit = drawMoving(drawing, s, ghost), { body, arms } = drawBody(s, drawing, muscles);
  return kit.back + body + kit.front + arms;
}

export const backdrop = ({ drawing: d }: Subject) =>
  `<path class="floor" d="M4 ${(d.floor ?? 180) + 1.5}H196"/>` + drawFixed(d);

/** The dotted line showing where the weight (or the body) travels. */
export function motionPath({ drawing: d }: Subject): string {
  if (!d.finish) return '';
  const pts: Pt[] = [];
  let mid: Pt = [0, 0];
  for (let i = 0; i <= 24; i++) {
    const s = poseAt(d, i / 24);
    pts.push(attach(s, d.track ?? 'hand', d.view));
    if (i === 12) mid = s.waist;
  }
  const a = pts[0], b = pts[24];
  if (dist(a, b) < 3) return '';
  let off = d.pathOffset;
  if (!off) {
    const c = unit(a, b), m = pts[12], v: Pt = [-c[1], c[0]];
    const side = v[0] * (m[0] - mid[0]) + v[1] * (m[1] - mid[1]) >= 0 ? 14 : -14;
    off = [v[0] * side, v[1] * side];
  }
  const q = pts.map((p) => add(p, off, 1)), end = q[24], u = unit(q[21], end), v: Pt = [-u[1], u[0]];
  const line = `M${q.map(P).join('L')}M${P(add(end, u, -4.5, v, 4))}L${P(end)}L${P(add(end, u, -4.5, v, -4))}`;
  // A wider line in the background colour first, so the arrow stays readable where it crosses the figure.
  return `<path class="way halo" d="${line}"/><path class="way" d="${line}"/>`;
}

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export const wrap = (inner: string, label: string, style = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" class="fig" viewBox="0 -8 200 202" role="img" aria-label="${escape(label)}">${style && `<style>${style}</style>`}<defs><linearGradient id="skin" gradientUnits="userSpaceOnUse" x1="70" y1="20" x2="110" y2="180"><stop class="s1"/><stop class="s2" offset="1"/></linearGradient></defs>${inner}</svg>`;

/** Start faded, finish solid, dotted path between them. Used on the cards. */
export function motionFigure(l: Subject, style = ''): string {
  if (!l.drawing.finish) return wrap(backdrop(l) + scene(l, 0), `${l.name}: hold this position`, style);
  return wrap(
    `${backdrop(l)}<g class="ghost">${scene(l, 0, true)}</g>${scene(l, 1)}${motionPath(l)}`,
    `${l.name}: start position faded, finish position solid, dotted path of the movement`, style,
  );
}
export const frame = (l: Subject, t: number, style = '') =>
  wrap(backdrop(l) + scene(l, t), `${l.name}: ${t === 0 ? 'start' : t === 1 ? 'finish' : `${num(t * 100)} percent through the rep`}`, style);
