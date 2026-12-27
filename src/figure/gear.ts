import { add, dir, dist, mix, num, P, unit, type Pt } from './geometry.ts';
import { poseAt } from './pose.ts';
import type { Attach, Drawing, Solved } from './types.ts';

const dot = (p: Pt, r: number, cls: string) => `<circle cx="${num(p[0])}" cy="${num(p[1])}" r="${r}" class="${cls}"/>`;
const line = (a: Pt, b: Pt, cls: string) => `<path d="M${P(a)}L${P(b)}" class="${cls}"/>`;
const poly = (pts: Pt[], cls: string, close = false) => `<path d="M${pts.map(P).join('L')}${close ? 'Z' : ''}" class="${cls}"/>`;
/** A rectangle centred on c, `w` along u and `h` across it. */
const slab = (c: Pt, u: Pt, w: number, h: number, cls: string) => {
  const v: Pt = [-u[1], u[0]];
  return poly([add(c, u, -w / 2, v, -h / 2), add(c, u, w / 2, v, -h / 2), add(c, u, w / 2, v, h / 2), add(c, u, -w / 2, v, h / 2)], cls, true);
};
const hex = (c: Pt, r: number, cls: string) => poly([0, 1, 2, 3, 4, 5].map((i) => add(c, dir(i * 60 + 30), r)), cls, true);

export function attach(s: Solved, a: Attach, view: Drawing['view']): Pt {
  const side = view === 'side';
  switch (a) {
    case 'hand': return s.arm[2];
    case 'hand2': return s.arm2[2];
    case 'elbow': return s.arm[1];
    case 'elbow2': return s.arm2[1];
    case 'knee': return s.leg[1];
    case 'knee2': return s.leg2[1];
    case 'toe': return add(s.leg[2], dir(s.toe), 11);
    case 'foot': return s.leg[2];
    case 'foot2': return s.leg2[2];
    case 'sole': return add(s.leg[2], dir(s.toe + 90), 4, dir(s.toe), 4);
    case 'shin': return mix(s.leg[1], s.leg[2], 0.85);
    case 'shin2': return mix(s.leg2[1], s.leg2[2], 0.85);
    case 'back': return side ? add(s.sh, s.u2, 3, s.f2, -8.5) : add(s.sh, s.u2, 2);
    case 'front': return side ? add(s.sh, s.u2, 1, s.f2, 9) : add(s.sh, s.u2, -4);
    case 'chest': return add(s.sh, s.u2, -12, s.f2, side ? 12 : 0);
    case 'hips': return side ? add(s.hip, s.u, 3, s.f, 11) : s.hip;
    case 'shoulder': return s.sh;
    case 'hip': return s.hip;
    case 'head': return s.head;
  }
}

const isPt = (a: Attach | Pt): a is Pt => Array.isArray(a);

/** Equipment that never moves. */
export function drawFixed(d: Drawing): string {
  return d.gear.map((g) => {
    switch (g.type) {
      case 'frame': return poly(g.points, g.thin ? 'fr thin' : 'fr');
      case 'pad': return line(g.from, g.to, 'pad') .replace('class="pad"', `class="pad" stroke-width="${g.thick ?? 8}"`);
      case 'box': return `<rect class="box" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="2"/>`;
      case 'bar': return g.from && g.to ? line(g.from, g.to, 'bar fat') : '';
      case 'cable': return dot(g.from, 5, 'pul');
      default: return '';
    }
  }).join('');
}

/** Equipment that moves with the lifter, split into what sits behind the body and what sits in front. */
export function drawMoving(d: Drawing, s: Solved, ghost: boolean): { back: string; front: string } {
  let back = '', front = '';
  const at = (a: Attach | Pt): Pt => (isPt(a) ? a : attach(s, a, d.view));
  const first = poseAt(d, 0);
  const cable = d.gear.find((g) => g.type === 'cable');
  const travel = cable ? Math.max(0, dist(cable.from, attach(s, cable.to, d.view)) - dist(cable.from, attach(first, cable.to, d.view))) : 0;

  for (const g of d.gear) {
    let b = '', f = '';
    switch (g.type) {
      case 'bar': if (g.at) f = dot(g.at, 3.6, 'hub big'); break;
      case 'stack': {
        if (ghost) break;
        const up = Math.min(30, travel * 0.6);
        for (let i = 0; i < 9; i++) b += `<rect class="plate" x="${g.x - 11}" y="${num(116 + i * 6.6 - (i < 4 ? up : 0))}" width="22" height="5.4" rx="1"/>`;
        break;
      }
      case 'cable': {
        const h = at(g.to), u = unit(h, g.from), end = g.end ?? 'bar';
        const gap = end === 'rope' ? 13 : end === 'cuff' || end === 'none' ? 0 : 6, tip = add(h, u, gap);
        b = line(g.from, tip, 'cab');
        if (end === 'rope') { b += line(tip, d.view === 'side' ? at('hand2') : h, 'rope'); f = line(tip, add(h, u, -5), 'rope') + dot(tip, 2.6, 'hub'); }
        if (end === 'bar') f = poly([add(h, [-15, 7], 1), add(h, [-9, 1], 1), add(h, [12, -5], 1), add(h, [19, -2], 1)], 'bar');
        if (end === 'handle') f = poly([add(h, [u[1], -u[0]], 4.5), tip, add(h, [-u[1], u[0]], 4.5)], 'bar slim', true);
        if (end === 'ring') f = dot(h, 5.5, 'ring');
        if (end === 'cuff') f = slab(h, unit(s.leg[1], s.leg[2]), 5, 10, 'wt');
        break;
      }
      case 'dumbbell': {
        const h = at(g.at), far = g.at.endsWith('2') && d.view === 'side';
        const w = far ? 'wt2' : 'wt';
        const o = g.view === 'end'
          ? hex(h, far ? 9 : 10, w) + (far ? '' : hex(h, 5.6, 'wt-in') + dot(h, 1.8, 'hub'))
          : (() => { const u = dir(g.turn ?? 0); return line(add(h, u, -10), add(h, u, 10), 'bar') + slab(add(h, u, -10), u, 7, 15, w) + slab(add(h, u, 10), u, 7, 15, w); })();
        if (far) b = o; else f = o;
        break;
      }
      case 'kettlebell': {
        const h = at(g.at), u = g.along ? unit(s.arm[1], s.arm[2]) : dir(g.angle ?? 90), far = g.at.endsWith('2') && d.view === 'side', v: Pt = [-u[1], u[0]];
        const o = poly([add(h, u, 9, v, -7), add(h, u, -1, v, -5.5), add(h, u, -1, v, 5.5), add(h, u, 9, v, 7)], 'loop') + dot(add(h, u, 15), 10, far ? 'wt2' : 'wt');
        if (far) b = o; else f = o;
        break;
      }
      case 'barbell': {
        const r = g.plate ?? 22, c = at(g.at);
        if (d.view === 'side') {
          b = r ? dot(c, r, 'wt') + dot(c, r * 0.72, 'wt-in') + (r > 14 ? dot(c, r * 0.34, 'wt-in') : '') : '';
          f = dot(c, 3.6, 'hub big');
        } else {
          const p = g.at === 'hand' || g.at === 'hand2' ? mix(at('hand'), at('hand2'), 0.5) : c;
          const v = g.at === 'hand' ? unit(at('hand2'), at('hand')) : s.f2, o = line(add(p, v, -92), add(p, v, 92), 'bar') + (r ? slab(add(p, v, -80), v, 7, r * 2, 'wt') + slab(add(p, v, 80), v, 7, r * 2, 'wt') : '');
          if (g.at === 'back') b = o; else f = o;
        }
        break;
      }
      case 'plate': {
        const c = at(g.at), r = g.r ?? 16;
        f = g.view === 'edge' ? slab(c, unit(s.arm[1], s.arm[2]), r * 2, 6, 'wt') : dot(c, r, 'wt') + dot(c, r * 0.65, 'wt-in') + dot(c, 3, 'hub');
        break;
      }
      case 'landmine': {
        const h = at(g.at ?? 'hand'), u = unit(g.pivot, h), off = g.plates ?? -17, c = add(h, u, off), tip = add(h, u, Math.max(9, off + 7));
        b = dot(g.pivot, 4.5, 'wt') + line(g.pivot, tip, 'bar') + line(add(h, u, Math.min(-7, off - 7)), tip, 'bar fat') + slab(c, u, 6, 32, 'wt');
        break;
      }
      case 'lever': {
        const h = at(g.to);
        b = poly(g.via ? [g.pivot, add(h, g.via, 1), h] : [g.pivot, h], 'arm') + dot(g.pivot, 4.5, 'pul');
        f = g.pad ? dot(h, 6.5, 'cushion') : dot(h, 3.6, 'hub big');
        break;
      }
      case 'roller': { const p = add(at(g.at), g.offset ?? [0, 0], 1); f = dot(p, g.r ?? 6.5, 'cushion'); break; }
      case 'platform': {
        const c = at(g.at ?? 'sole'), u = dir(g.angle);
        f = line(add(c, u, -(g.len ?? 44) / 2), add(c, u, (g.len ?? 44) / 2), 'bar fat');
        break;
      }
      case 'sled': b = line(add(s.hip, s.u, -4, s.f, -14), add(s.sh, s.u2, 8, s.f2, -14), 'pad').replace('class=', 'stroke-width="8" class='); f = dot(add(s.sh, s.u2, 7, s.f2, -3), 5, 'cushion'); break;
      case 'band': f = line(at(g.from), at(g.to), 'band'); break;
      case 'ball': b = dot(at(g.at), g.r, 'gym-ball'); break;
      case 'wheel': b = dot(at(g.at), 11, 'wt') + dot(at(g.at), 6, 'wt-in'); f = dot(at(g.at), 3, 'hub big'); break;
      default: break;
    }
    if (g.layer === 'back') { back += b + f; } else if (g.layer === 'front') { front += b + f; } else { back += b; front += f; }
  }
  return { back, front };
}

