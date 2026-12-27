import { add, capsule, dir, mix, num, P, unit, type Pt } from './geometry.ts';
import type { Drawing, Muscle, Solved } from './types.ts';

type Chain = [Pt, Pt, Pt];
/** How wide a limb is at `t` along its bone: toward its front, then toward its back. */
type Width = [t: number, front: number, back: number];

/** A smooth closed line through every point. */
function smooth(p: Pt[]): string {
  const n = p.length, at = (i: number) => p[(i + n) % n], k = 1 / 6;
  let d = `M${P(p[0])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${P([b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k])} ${P([c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k])} ${P(c)}`;
  }
  return d + 'Z';
}
/** A point beside a bone: `t` along it, `k` toward its front. */
const beside = (a: Pt, b: Pt, t: number, k: number): Pt => {
  const d = unit(a, b);
  return add(mix(a, b, t), [d[1], -d[0]], k);
};
const outline = (a: Pt, b: Pt, w: Width[], side = 1) =>
  smooth([...w.map(([t, k]) => beside(a, b, t, k * side)), ...[...w].reverse().map(([t, , k]) => beside(a, b, t, -k * side))]);

/** Drawn twice: first slightly larger in the background colour, so overlapping limbs are parted by a fine gap instead of an outline. */
const group = (parts: string[], cls: string) => {
  const d = parts.map((p) => `<path d="${p}"/>`).join('');
  return `<g class="gap">${d}</g><g class="${cls}">${d}</g>`;
};

const UPPER_ARM: Width[] = [[-0.2, 3.6, 4], [0, 5.9, 6.1], [0.2, 5.6, 6], [0.42, 5, 5.1], [0.62, 4.9, 4.4], [0.85, 3.7, 3.4], [1.06, 2.6, 2.8]];
const FOREARM: Width[] = [[-0.06, 2.6, 2.8], [0.12, 4, 3.5], [0.3, 4.3, 3.7], [0.6, 3.1, 2.9], [0.9, 2.1, 2.1], [1.02, 2, 2]];
const THIGH: Width[] = [[-0.12, 5.4, 6], [0.04, 8, 8.6], [0.25, 8.8, 8.2], [0.5, 8.1, 7], [0.75, 6.3, 5.4], [0.92, 5.3, 4.7], [1.05, 4, 3.8]];
const SHIN: Width[] = [[-0.06, 4, 3.6], [0.06, 4.9, 4.6], [0.2, 4.4, 6], [0.36, 3.7, 6.2], [0.55, 3.2, 4.6], [0.78, 2.7, 3], [1.03, 2.5, 2.7]];
const THIGH_FRONT: Width[] = [[-0.12, 6.4, 5], [0.04, 8.4, 7.4], [0.25, 8.9, 7.6], [0.5, 8, 6.7], [0.75, 6, 5.7], [0.92, 5, 5.1], [1.05, 3.9, 3.9]];
const SHIN_FRONT: Width[] = [[-0.06, 3.8, 3.8], [0.06, 4.6, 4.7], [0.24, 5.4, 5.7], [0.42, 4.9, 4.8], [0.65, 3.4, 3.3], [0.85, 2.6, 2.6], [1.03, 2.5, 2.5]];

const arm = (a: Chain) => {
  const w = unit(a[1], a[2]);
  return [outline(a[0], a[1], UPPER_ARM), outline(a[1], a[2], FOREARM), capsule(add(a[2], w, 0.6), 2.9, add(a[2], w, 4), 2.5)];
};
/** `side` is 1 when the front of the bone (or, face on, its outer edge) is to the right as the leg hangs down. */
const leg = (l: Chain, toe: number, front = false, side = 1) => {
  const fw = dir(toe), down: Pt = [-fw[1], fw[0]], foot = (x: number, y: number) => add(l[2], fw, x, down, y);
  return [
    outline(l[0], l[1], front ? THIGH_FRONT : THIGH, side), outline(l[1], l[2], front ? SHIN_FRONT : SHIN, side),
    front
      ? capsule(l[2], 2.7, add(l[2], fw, 7), 3)
      : smooth([foot(-3.4, -1.5), foot(1.6, -3.4), foot(6, -0.6), foot(11.5, 1.2), foot(13.2, 2.8), foot(12, 3.9), foot(4, 3.9), foot(-3.4, 3.9), foot(-4.5, 1.8)]),
  ];
};
/** Fitted shorts: the thigh again, cut straight across above the knee. */
const shorts = (l: Chain, front = false, side = 1) => {
  const w = (front ? THIGH_FRONT : THIGH).slice(0, 4), e = 0.35;
  const right = w.map(([t, k]) => beside(l[0], l[1], t, (k + e) * side)), left = [...w].reverse().map(([t, , k]) => beside(l[0], l[1], t, -(k + e) * side));
  return `M${right.map(P).join('L')}L${left.map(P).join('L')}Z`;
};

/** A point on the torso: `x` out from the spine, `y` up from the hips, where 23 is the waist and 46 the shoulders. Follows the curl of the back. */
const onTorso = (s: Solved) => {
  const len = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]) / 23, low = len(s.hip, s.waist), high = len(s.waist, s.sh);
  return (x: number, y: number): Pt => {
    const k = Math.min(1, Math.max(0, (y - 17) / 12));
    const a = add(s.hip, s.u, y * low, s.f, x), b = add(s.waist, s.u2, (y - 23) * high, s.f2, x);
    return mix(a, b, k);
  };
};
type Spot = [number, number];
const shape = (at: (x: number, y: number) => Pt, pts: Spot[], k = 1) => smooth(pts.map(([x, y]) => at(x * k, y)));

const TORSO_SIDE: Spot[] = [
  [3.2, 53], [3.9, 47], [7.6, 43], [9.8, 37], [9.4, 31], [7.6, 25], [7, 17], [7.4, 8], [6.8, 0], [2, -6], [-5, -6.5], [-8.8, -2],
  [-8.8, 4], [-6.6, 11], [-5.4, 17], [-6.6, 25], [-8.4, 33], [-8.2, 40], [-6, 46], [-3.6, 50], [-3.2, 54],
];
const HALF_TORSO: Spot[] = [[3.6, 55], [4.3, 49.5], [9, 46.8], [16, 44.5], [18, 40], [15.6, 34], [14.4, 28], [11.8, 20], [11, 13], [12.6, 5], [13.6, -2], [9, -7]];

/** Muscles on the torso seen from the side, front at positive x. */
const SIDE: Partial<Record<Muscle, Spot[][]>> = {
  chest: [[[1.5, 43], [6.6, 42.4], [9.3, 37], [8.8, 32], [5, 30.4], [0.5, 33], [-0.6, 38]]],
  back: [[[-5.4, 40], [-8, 36], [-7.6, 29], [-5.6, 20], [-3, 14], [0, 20], [2, 29], [0, 37]]],
  'lower-back': [[[-6.4, 9], [-5, 16], [-5.4, 23], [-3.4, 24], [-2.2, 16], [-2.8, 8], [-4.6, 5.5]]],
  traps: [[[-2.6, 53], [-4.8, 48], [-7.4, 43], [-7.8, 36], [-5, 38], [-2, 44], [-0.6, 49]]],
  abs: [27, 21, 15].map((y) => [[3, y + 2.2], [6.8, y + 2.2], [6.7, y - 2.2], [3, y - 2.2]] as Spot[]).concat([[[2.8, 10.4], [6.7, 10.4], [6.5, 3], [4, 1.5]]]),
  obliques: [[[-3.6, 24], [1.6, 26.5], [2, 18], [1.4, 9], [-2, 10], [-4, 16]]],
};
/** Right half of the body seen face on. Mirrored for the left. */
const FRONT: Partial<Record<Muscle, Spot[][]>> = {
  chest: [[[0.8, 42.4], [7, 43], [13.6, 40.4], [13.4, 35.4], [9, 31.4], [3.4, 31], [0.8, 32.6]]],
  traps: [[[3.8, 52], [5, 48.6], [13, 45.6], [8, 44.6], [3, 45.4]]],
  back: [[[14.8, 37], [15, 32], [13.4, 25], [11.2, 18.4], [10.8, 25], [12.6, 32]]],
  'lower-back': [[[10.8, 18], [11.2, 12], [10, 8], [9.2, 13]]],
  abs: [27.2, 21.4, 15.6].map((y) => [[0.7, y + 2.3], [5.6, y + 2.3], [5.4, y - 2.3], [0.7, y - 2.3]] as Spot[]).concat([[[0.7, 12.2], [5.2, 12.2], [4.4, 5], [0.7, 1.6]]]),
  obliques: [[[11.8, 28], [12, 23], [10.6, 17], [10.8, 11], [7.4, 9.6], [6.8, 17], [7.6, 25]]],
  glutes: [[[10, 8], [12.8, 4], [13, -3], [10, -7], [8.4, 0]]],
  abductors: [[[9.6, 9], [12.6, 5], [13.4, -3], [10.6, -8], [8.6, 0]]],
};
const REAR: typeof FRONT = {
  ...FRONT,
  traps: [[[0.5, 54], [3.6, 50], [13.6, 45.6], [7, 40], [0.5, 27]]],
  back: [[[14.4, 38], [14.6, 31], [12, 21], [6, 13], [1.6, 11.5], [2.4, 23], [6.6, 34]]],
  'lower-back': [[[0.6, 21], [4, 19], [4.6, 11], [2.6, 5], [0.6, 6]]],
  glutes: [[[0.8, 4], [5, 7.6], [11, 5], [12.4, -2], [8.6, -8.4], [2.6, -8], [0.8, -4]]],
};

/** Muscles on the limbs, as widths along the bone: from the first edge to the second. */
const LIMB: Partial<Record<Muscle, { on: 'arm' | 'leg'; bone: 0 | 1; side: Width[][]; front: Width[][] }>> = {
  delts: { on: 'arm', bone: 0, side: [[[-0.17, 2.6, 2.8], [0, 5.4, 5.6], [0.2, 4.8, 5], [0.4, 1.8, 2], [0.5, 0.2, 0.2]]], front: [[[-0.17, 2.6, 2.8], [0, 5.4, 5.4], [0.2, 4.8, 4.6], [0.4, 1.8, 1.8], [0.5, 0.2, 0.2]]] },
  'rear-delts': { on: 'arm', bone: 0, side: [[[-0.17, 0, 3], [0, 0.6, 5.6], [0.2, 0.6, 5.2], [0.4, 0.4, 2.8], [0.5, -0.8, 1.4]]], front: [[[-0.17, 2.6, 2.8], [0, 5.4, 5.4], [0.2, 4.8, 4.6], [0.4, 1.8, 1.8], [0.5, 0.2, 0.2]]] },
  biceps: { on: 'arm', bone: 0, side: [[[0.3, 3, -1.4], [0.45, 4.4, -0.4], [0.64, 4.4, -0.2], [0.82, 3.3, -0.6], [0.96, 1.8, -1]]], front: [[[0.28, 1, 1], [0.45, 3.1, 3.1], [0.64, 3.2, 3.2], [0.82, 2.2, 2.2], [0.96, 0.5, 0.5]]] },
  triceps: { on: 'arm', bone: 0, side: [[[0.2, -1.6, 4], [0.36, -0.4, 4.9], [0.55, -0.2, 4.2], [0.75, -0.6, 3.3], [0.92, -1.4, 2.4]]], front: [[[0.2, 3.6, -0.6], [0.4, 4.6, -0.3], [0.6, 4, -0.4], [0.82, 2.4, -0.9]], [[0.22, -0.8, 3.4], [0.4, -0.4, 4.4], [0.55, -0.5, 3.6], [0.7, -1.2, 2.2]]] },
  forearms: { on: 'arm', bone: 1, side: [[[0.04, 1.6, 0.6], [0.2, 3.7, 1], [0.38, 3.4, 1], [0.65, 1.8, 0.4], [0.8, 0.8, 0]]], front: [[[0.04, 1.4, 1.4], [0.2, 3.4, 2.8], [0.38, 3.2, 2.6], [0.65, 1.5, 1.4], [0.8, 0.4, 0.4]]] },
  quads: { on: 'leg', bone: 0, side: [[[0.06, 6.4, -4.2], [0.25, 8, -4], [0.5, 7.4, -3.8], [0.75, 5.6, -3], [0.93, 3.8, -2.4]], [[0.16, 2.6, 1], [0.35, 3, 1.4], [0.58, 2.8, 1], [0.8, 2, 0], [0.9, 1.4, -0.4]]], front: [[[0.12, 7, -4.4], [0.32, 8, -3.4], [0.55, 6.8, -3], [0.78, 4.6, -2.6]], [[0.08, 2.4, 2.4], [0.3, 2.7, 2.9], [0.55, 2.3, 2.5], [0.84, 1, 1.2]], [[0.42, -3.9, 5.4], [0.62, -3.2, 5.8], [0.8, -2, 5], [0.92, -2.6, 3.8]]] },
  hams: { on: 'leg', bone: 0, side: [[[0.14, -1.6, 7.2], [0.32, -1.8, 7], [0.56, -1.6, 5.9], [0.8, -1.4, 4.4], [0.96, -2, 3.4]]], front: [[[0.2, 6.6, -0.5], [0.4, 7.2, -0.4], [0.65, 5.8, -0.8], [0.94, 3.6, -2]], [[0.16, -0.5, 6], [0.4, -0.4, 6.2], [0.65, -0.6, 5], [0.94, -1.8, 3.6]]] },
  adductors: { on: 'leg', bone: 0, side: [[[0.06, 2.4, 3], [0.3, 1.8, 3.2], [0.55, 1.2, 2.4], [0.72, 0.2, 0.8]]], front: [[[0.02, -1.6, 6.6], [0.2, -1.8, 6.8], [0.42, -3, 6.2], [0.62, -4.4, 5.4]]] },
  calves: { on: 'leg', bone: 1, side: [[[0.05, -0.6, 3.8], [0.2, 0, 5.4], [0.36, -0.2, 5.6], [0.52, -0.8, 4], [0.66, -1.4, 2.6]]], front: [[[0.06, 3.2, -0.5], [0.24, 4.7, -0.4], [0.42, 4, -0.5], [0.54, 2.2, -1]], [[0.06, -0.5, 3.2], [0.24, -0.4, 5], [0.46, -0.5, 4], [0.6, -1.2, 2.2]]] },
};
const muscle = (d: string) => `<path class="m" d="${d}"/>`;

function drawMuscle(m: Muscle, s: Solved, view: Drawing['view'], oneSide = false): string {
  const at = onTorso(s), limb = LIMB[m];
  if (view === 'side') {
    if (limb) { const c = s[limb.on]; return limb.side.map((w) => muscle(outline(c[limb.bone], c[limb.bone + 1], w))).join(''); }
    if (m === 'glutes' || m === 'abductors') return muscle(shape(at, [[-7.8, 4.6], [-8.2, -1], [-5.6, -6], [-0.6, -5], [1, 0.5], [-2.6, 6]]));
    return (SIDE[m] ?? []).map((p) => muscle(shape(at, p))).join('');
  }
  const half = (k: 1 | -1) => {
    if (limb) { const c = s[`${limb.on}${k === 1 ? '' : '2'}` as 'arm' | 'arm2' | 'leg' | 'leg2']; return limb.front.map((w) => muscle(outline(c[limb.bone], c[limb.bone + 1], w, k))).join(''); }
    return ((view === 'rear' ? REAR : FRONT)[m] ?? []).map((p) => muscle(shape(at, p, k))).join('');
  };
  return half(1) + (oneSide ? '' : half(-1));
}

function headShape(s: Solved, side: boolean): string {
  const hf: Pt = [-s.h[1], s.h[0]], at = (x: number, y: number) => add(s.head, s.h, y * 0.94 - 1.6, hf, side ? x * 0.94 - 1 : x * 0.94 - 2);
  return smooth(side
    ? [at(0.6, 9.4), at(5, 7.4), at(6.5, 3.2), at(6.7, 0.4), at(7.4, -1.8), at(6.6, -3.4), at(6, -6), at(3.8, -8.2), at(-0.6, -6.4), at(-4.4, -4.4), at(-6.8, 0), at(-6.6, 5), at(-3.6, 8.6)]
    : [at(0, 9.4), at(4.6, 7.4), at(6.3, 2.6), at(5.9, -2.6), at(3.6, -7), at(0, -8.8), at(-3.6, -7), at(-5.9, -2.6), at(-6.3, 2.6), at(-4.6, 7.4)]);
}

const ON_ARM: Muscle[] = ['delts', 'rear-delts', 'biceps', 'triceps', 'forearms'];
/** These sit under the near leg in a side view. The rest of the lower body is drawn over it. */
const ON_LEG: Muscle[] = ['quads', 'hams', 'glutes', 'calves', 'adductors', 'abductors'];

/** Returns the body in two layers so held weights can sit between the torso and the near arm. */
export function drawBody(s: Solved, { view, oneSide }: Drawing, muscles: Muscle[]): { body: string; arms: string } {
  if (view === 'end') return endBody(s, muscles);
  const hit = (keep: (m: Muscle) => boolean) => muscles.filter(keep).map((m) => drawMuscle(m, s, view, oneSide)).join('');
  const onArm = (m: Muscle) => ON_ARM.includes(m), onLeg = (m: Muscle) => ON_LEG.includes(m), onTrunk = (m: Muscle) => !onArm(m) && !onLeg(m);
  const at = onTorso(s), head = headShape(s, view === 'side'), neck = capsule(at(0, 47), 4.9, add(s.sh, s.h, 12), 4.3);

  if (view === 'side') {
    return {
      body:
        group(arm(s.arm2), 'far') + group(leg(s.leg2, s.toe2), 'far') + `<g class="short2"><path d="${shorts(s.leg2)}"/></g>` +
        group([neck, shape(at, TORSO_SIDE), head], 'near') + hit(onTrunk) +
        group(leg(s.leg, s.toe), 'near') +
        `<g class="short"><path d="${shape(at, [[7.8, 8.4], [7.6, 3], [7, -1], [2, -6.5], [-5, -7], [-9.1, -2], [-9.2, 4], [-7.8, 9.4]])}"/><path d="${shorts(s.leg)}"/></g>` + hit(onLeg),
      arms: group(arm(s.arm), 'near') + hit(onArm),
    };
  }
  const trunk = shape(at, [...HALF_TORSO, ...[...HALF_TORSO].reverse().map(([x, y]): Spot => [-x, y])]);
  return {
    body:
      group([...leg(s.leg, 62, true), ...leg(s.leg2, 118, true, -1)], 'near') + group([neck, trunk, head], 'near') +
      `<g class="short"><path d="${shape(at, [[11.9, 10], [13.4, 4], [14.6, -2], [9, -8], [0, -7], [-9, -8], [-14.6, -2], [-13.4, 4], [-11.9, 10], [0, 8.6]])}"/><path d="${shorts(s.leg, true)}"/><path d="${shorts(s.leg2, true, -1)}"/></g>` +
      hit(onTrunk) + hit(onLeg),
    arms: group([...arm(s.arm), ...arm(s.arm2)], 'near') + hit(onArm),
  };
}

/** Seen from behind the head of someone lying on a bench. `sh` is the middle of the chest. */
function endBody(s: Solved, muscles: Muscle[]) {
  const [x, y] = s.sh, thigh = (k: number): Chain => [[x + 9 * k, y + 5], [x + 25 * k, y + 7], [x + 28 * k, 175]];
  const pec = (k: number) => smooth([[x + 1 * k, y - 7], [x + 8 * k, y - 9.6], [x + 15 * k, y - 6], [x + 13 * k, y - 2.4], [x + 6 * k, y - 3], [x + 1 * k, y - 3.4]]);
  return {
    body:
      group([...leg(thigh(1), 60, true), ...leg(thigh(-1), 120, true, -1)], 'far') +
      group([smooth([[x - 20, y], [x - 14, y - 8], [x - 6, y - 9], [x, y - 7.4], [x + 6, y - 9], [x + 14, y - 8], [x + 20, y], [x + 14, y + 8.4], [x, y + 9.4], [x - 14, y + 8.4]])], 'near') +
      (muscles.includes('chest') ? muscle(pec(1)) + muscle(pec(-1)) : ''),
    arms:
      group([...arm(s.arm), ...arm(s.arm2)], 'near') + muscles.filter((m) => ON_ARM.includes(m)).map((m) => drawMuscle(m, s, 'front')).join('') +
      group([`M${num(x - 6.6)} ${num(y + 4)}a6.6 7.6 0 1 0 13.2 0a6.6 7.6 0 1 0 -13.2 0Z`], 'near'),
  };
}
