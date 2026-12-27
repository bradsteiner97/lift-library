import { add, angleOf, dir, dist, joint, lerp, lerpAngle, mix, type Pt } from './geometry.ts';
import type { Drawing, Limb, Pose, Solved } from './types.ts';

export const BONE = { torso: 46, upperArm: 26, foreArm: 24, thigh: 37, shin: 37, shoulder: 17, hip: 8 };
type Chain = [Pt, Pt, Pt];
const isSide = (view: Drawing['view']) => view === 'side';

function limb(root: Pt, l: Limb, l1: number, l2: number, side: number): Chain {
  const [s1, s2] = l.scale ?? [1, 1];
  if (l.swing) {
    const mid = add(root, dir(l.swing[0]), l1 * s1);
    return [root, mid, add(mid, dir(l.swing[1]), l2 * s2)];
  }
  if (!l.to) throw new Error('A limb needs either swing or to');
  return [root, l.mid ?? joint(root, l.to, l1 * s1, l2 * s2, l.flip ? -side : side), l.to];
}

const shift = (l: Limb, dx: number, dy: number): Limb => ({
  ...l,
  to: l.to && [l.to[0] + dx, l.to[1] + dy],
  mid: l.mid && [l.mid[0] + dx, l.mid[1] + dy],
});
const mirror = (l: Limb, x: number): Limb => ({
  ...l,
  swing: l.swing && [180 - l.swing[0], 180 - l.swing[1]],
  to: l.to && [2 * x - l.to[0], l.to[1]],
  mid: l.mid && [2 * x - l.mid[0], l.mid[1]],
});

function spine(hip: Pt, lean: number, bend: number, look: number, scale: number) {
  const u = dir(lean - 90), u2 = dir(lean + bend - 90), h = dir(lean + bend + look - 90);
  const waist = add(hip, u, (BONE.torso / 2) * scale), sh = add(waist, u2, (BONE.torso / 2) * scale);
  const f: Pt = [-u[1], u[0]], f2: Pt = [-u2[1], u2[0]];
  return { hip, waist, sh, u, u2, f, f2, h, head: add(sh, h, 18, [-h[1], h[0]], 2) };
}

/** Where each limb is rooted. Side view: near and far share a joint, nudged for depth. Front view: left and right. */
function roots(s: ReturnType<typeof spine>, view: Drawing['view']) {
  if (isSide(view)) {
    return { arm: s.sh, arm2: [s.sh[0] + 3, s.sh[1] - 1] as Pt, leg: s.hip, leg2: [s.hip[0] + 3, s.hip[1] - 1] as Pt };
  }
  const drop = view === 'end' ? 0 : 3;
  return {
    arm: add(s.sh, s.u2, -drop, s.f2, BONE.shoulder), arm2: add(s.sh, s.u2, -drop, s.f2, -BONE.shoulder),
    leg: add(s.hip, s.f, BONE.hip), leg2: add(s.hip, s.f, -BONE.hip),
  };
}

export function solve(p: Pose, view: Drawing['view']): Solved {
  const s = spine(p.hip, p.lean, p.bend ?? 0, p.look ?? 0, p.torso ?? 1);
  const r = roots(s, view), side = isSide(view);
  const arm2 = p.arm2 ?? (side ? shift(p.arm, 4, -2) : mirror(p.arm, p.hip[0]));
  const leg2 = p.leg2 ?? (side ? shift(p.leg, 5, -1) : mirror(p.leg, p.hip[0]));
  const { upperArm, foreArm, thigh, shin } = BONE;
  return {
    ...s,
    arm: limb(r.arm, p.arm, upperArm, foreArm, side ? -1 : 1),
    arm2: limb(r.arm2, arm2, upperArm, foreArm, -1),
    leg: limb(r.leg, p.leg, thigh, shin, 1),
    leg2: limb(r.leg2, leg2, thigh, shin, side ? 1 : -1),
    toe: p.toe ?? 0,
    toe2: p.toe2 ?? p.toe ?? 0,
  };
}

const cross = (c: Chain) =>
  (c[1][0] - c[0][0]) * (c[2][1] - c[1][1]) - (c[1][1] - c[0][1]) * (c[2][0] - c[1][0]);

function between(root: Pt, a: Chain, b: Chain, planted: boolean, t: number): Chain {
  const l1 = lerp(dist(a[0], a[1]), dist(b[0], b[1]), t), l2 = lerp(dist(a[1], a[2]), dist(b[1], b[2]), t);
  if (planted) {
    const end = mix(a[2], b[2], t);
    const bent = Math.abs(cross(a)) > Math.abs(cross(b)) ? a : b;
    return [root, joint(root, end, l1, l2, cross(bent) > 0 ? 1 : -1), end];
  }
  const mid = add(root, dir(lerpAngle(angleOf(a[0], a[1]), angleOf(b[0], b[1]), t)), l1);
  return [root, mid, add(mid, dir(lerpAngle(angleOf(a[1], a[2]), angleOf(b[1], b[2]), t)), l2)];
}

/** The figure part-way through the rep. t = 0 is the start, t = 1 is the finish. */
export function poseAt(d: Drawing, t: number): Solved {
  const a = d.start, b = d.finish ?? d.start;
  const A = solve(a, d.view), B = solve(b, d.view);
  if (t <= 0) return A;
  if (t >= 1) return B;
  const s = spine(mix(a.hip, b.hip, t), lerp(a.lean, b.lean, t), lerp(a.bend ?? 0, b.bend ?? 0, t), lerp(a.look ?? 0, b.look ?? 0, t), lerp(a.torso ?? 1, b.torso ?? 1, t));
  const r = roots(s, d.view);
  const planted = (k: 'arm' | 'leg', far: boolean) => {
    const pick = (p: Pose) => (far ? (k === 'arm' ? p.arm2 : p.leg2) : undefined) ?? p[k];
    return Boolean(pick(a).to && pick(b).to);
  };
  return {
    ...s,
    arm: between(r.arm, A.arm, B.arm, planted('arm', false), t),
    arm2: between(r.arm2, A.arm2, B.arm2, planted('arm', true), t),
    leg: between(r.leg, A.leg, B.leg, planted('leg', false), t),
    leg2: between(r.leg2, A.leg2, B.leg2, planted('leg', true), t),
    toe: lerp(A.toe, B.toe, t),
    toe2: lerp(A.toe2, B.toe2, t),
  };
}
