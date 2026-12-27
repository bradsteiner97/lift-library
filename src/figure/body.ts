import { add, angleOf, capsule, dir, mix, num, P, unit, type Pt } from './geometry.ts';
import type { Drawing, Muscle, Solved } from './types.ts';

type Chain = [Pt, Pt, Pt];
/** Drawn twice: a thick dark pass, then the fill, so overlapping parts share one clean outline. */
const group = (parts: string[], cls: string) => {
  const d = parts.map((p) => `<path d="${p}"/>`).join('');
  return `<g class="o">${d}</g><g class="${cls}">${d}</g>`;
};
const armParts = (a: Chain) => [
  capsule(a[0], 6, a[1], 4.4),
  capsule(a[1], 4.7, a[2], 3.1),
  capsule(a[2], 3.9, add(a[2], unit(a[1], a[2]), 2), 3.6),
];
const legParts = (l: Chain, toe: number, foot = 11) => {
  const calf = add(l[1], unit(l[1], l[2]), 13), fw = dir(toe);
  return [
    capsule(l[0], 8.6, l[1], 5.8), capsule(l[1], 5.8, calf, 5.9), capsule(calf, 5.9, l[2], 3.5),
    capsule(add(l[2], fw, -2), 3.6, add(l[2], fw, foot), 2.6),
  ];
};
const shorts = (l: Chain) => capsule(l[0], 8.9, mix(l[0], l[1], 0.55), 7.7);
const blob = (c: Pt, axis: Pt, rx: number, ry: number) =>
  `<ellipse class="m" cx="${num(c[0])}" cy="${num(c[1])}" rx="${rx}" ry="${ry}" transform="rotate(${num(angleOf([0, 0], axis))} ${P(c)})"/>`;
/** A muscle on a limb: `t` along the bone, `k` toward its front. */
const onLimb = (L: Chain, bone: 0 | 1, t: number, k: number, rx: number, ry: number, side = 1) => {
  const d = unit(L[bone], L[bone + 1]);
  return blob(add(mix(L[bone], L[bone + 1], t), [d[1], -d[0]], k * side), d, rx, ry);
};

const ON_ARM: Muscle[] = ['delts', 'rear-delts', 'biceps', 'triceps', 'forearms'];
const ON_LEG: Muscle[] = ['quads', 'hams', 'glutes', 'calves', 'adductors', 'abductors'];

function sideMuscle(m: Muscle, s: Solved): string {
  const { u, u2, f, f2 } = s;
  switch (m) {
    case 'chest': return blob(add(s.sh, u2, -11, f2, 4.6), u2, 10, 4.2);
    case 'back': return blob(add(s.sh, u2, -20, f2, -4.4), u2, 15, 4.2);
    case 'lower-back': return blob(add(s.hip, u, 15, f, -4), u, 10, 3.4);
    case 'traps': return blob(add(s.sh, u2, 3, f2, -3.5), u2, 9, 3.6);
    case 'abs': return blob(add(s.waist, u2, -4, f, 3.8), u, 12, 3.2);
    case 'obliques': return blob(add(s.waist, u, -4, f, 0.5), u, 9, 4);
    case 'delts': return onLimb(s.arm, 0, 0.1, 0, 7.2, 5.4);
    case 'rear-delts': return onLimb(s.arm, 0, 0.1, -1.6, 7, 4.2);
    case 'biceps': return onLimb(s.arm, 0, 0.55, 1.8, 8, 3);
    case 'triceps': return onLimb(s.arm, 0, 0.5, -1.8, 9, 3);
    case 'forearms': return onLimb(s.arm, 1, 0.35, 0.4, 7.5, 3.2);
    case 'quads': return onLimb(s.leg, 0, 0.55, 2.6, 13, 4);
    case 'hams': return onLimb(s.leg, 0, 0.55, -2.8, 12, 3.6);
    case 'glutes': case 'abductors': return blob(add(s.hip, u, 1, f, -4.5), u, 7, 4.4);
    case 'calves': return onLimb(s.leg, 1, 0.33, -2, 8, 3.2);
    case 'adductors': return onLimb(s.leg, 0, 0.45, 0, 11, 3.6);
  }
}

function frontMuscle(m: Muscle, s: Solved, oneSide = false): string {
  const { u, u2, f, f2 } = s;
  const pair = (fn: (k: 1 | -1, arm: Chain, leg: Chain) => string) => fn(1, s.arm, s.leg) + (oneSide ? '' : fn(-1, s.arm2, s.leg2));
  switch (m) {
    case 'chest': return pair((k) => blob(add(s.sh, u2, -11, f2, 7.6 * k), f2, 7, 5));
    case 'traps': return pair((k) => blob(add(s.sh, u2, 0.5, f2, 6.5 * k), add([0, 0], f2, k, u2, -0.45), 6.5, 3));
    case 'back': return pair((k) => blob(add(s.sh, u2, -20, f2, 8 * k), add([0, 0], u2, 1, f2, 0.3 * k), 12, 4.6));
    case 'lower-back': return pair((k) => blob(add(s.hip, u, 13, f, 3.6 * k), u, 8, 2.8));
    case 'abs': return pair((k) => blob(add(s.hip, u, 15, f, 3.6 * k), u, 10, 3));
    case 'obliques': return pair((k) => blob(add(s.hip, u, 16, f, 9 * k), u, 9, 2.6));
    case 'delts': case 'rear-delts': return pair((_, a) => onLimb(a, 0, 0.08, 0, 6.6, 5.4));
    case 'biceps': case 'triceps': return pair((_, a) => onLimb(a, 0, 0.55, 0, 8, 3.2));
    case 'forearms': return pair((_, a) => onLimb(a, 1, 0.35, 0, 7.5, 3));
    case 'quads': case 'hams': return pair((_, _a, l) => onLimb(l, 0, 0.55, 0, 13, 4.4));
    case 'adductors': return pair((k, _, l) => onLimb(l, 0, 0.42, 3, 12, 3.2, k));
    case 'abductors': return pair((k) => blob(add(s.hip, u, 1, f, 13 * k), u, 6.5, 3.4));
    case 'glutes': return pair((k) => blob(add(s.hip, u, -2, f, 7 * k), u, 6.5, 5.6));
    case 'calves': return pair((_, _a, l) => onLimb(l, 1, 0.33, 0, 8, 3.8));
  }
}

function headShape(s: Solved, view: Drawing['view']) {
  const hf: Pt = [-s.h[1], s.h[0]];
  const at = (x: number, y: number) => P(add(s.head, s.h, y, hf, x));
  if (view === 'side') {
    return {
      skin: [capsule(s.head, 8.8, add(s.head, s.h, -3, hf, 1.6), 7.2)],
      hair: `<path class="hair" d="M${at(7.6, 5)}A9 9 0 0 0 ${at(-8.4, -3.4)}Q${at(-4, -1)} ${at(-3, 3.4)}Q${at(2, 5)} ${at(7.6, 5)}Z"/>`,
    };
  }
  const c = add(s.head, hf, -2);
  const q = (x: number, y: number) => P(add(c, s.h, y, hf, x));
  const skin = [capsule(add(c, s.h, 1.5), 8.6, add(c, s.h, -3), 7.2)];
  if (view === 'rear') return { skin, hair: `<path class="hair" d="M${q(-8.6, 1)}A8.7 8.7 0 0 1 ${q(8.6, 1)}Q${q(8, -6)} ${q(5, -7)}L${q(-5, -7)}Q${q(-8, -6)} ${q(-8.6, 1)}Z"/>` };
  return { skin, hair: `<path class="hair" d="M${q(-8.8, 0)}A8.8 8.8 0 0 1 ${q(8.8, 0)}Q${q(7, 5)} ${q(1, 5)}Q${q(-6, 5.5)} ${q(-8.8, 0)}Z"/>` };
}

/** Returns the body in two layers so held weights can sit between the torso and the near arm. */
export function drawBody(s: Solved, { view, oneSide }: Drawing, muscles: Muscle[]): { body: string; arms: string } {
  const pick = (list: Muscle[], keep: boolean) => muscles.filter((m) => list.includes(m) === keep);
  if (view === 'end') return endBody(s, muscles);
  const { u, u2, h, hip, sh, waist } = s;
  const head = headShape(s, view);
  const neck = capsule(sh, 4.6, add(sh, h, 11), 4.2);

  if (view === 'side') {
    const hit = (list: Muscle[]) => muscles.filter((m) => list.includes(m)).map((m) => sideMuscle(m, s)).join('');
    const torso = pick([...ON_ARM, ...ON_LEG], false).map((m) => sideMuscle(m, s)).join('');
    return {
      body:
        group(armParts(s.arm2), 'far') + group(legParts(s.leg2, s.toe2), 'far') +
        `<g class="short2"><path d="${shorts(s.leg2)}"/></g>` +
        group([neck, capsule(add(sh, u2, -7), 9.6, waist, 8.3), capsule(waist, 8.3, add(hip, u, 14), 7.7), capsule(add(hip, u, 14), 7.7, hip, 8.6), ...head.skin], 'near') +
        head.hair + torso +
        group(legParts(s.leg, s.toe), 'near') +
        `<g class="short"><path d="${shorts(s.leg)}"/><path d="${capsule(add(hip, u, 7), 7.6, hip, 8.6)}"/></g>` +
        hit(ON_LEG),
      arms: group(armParts(s.arm), 'near') + hit(ON_ARM),
    };
  }

  const { f, f2 } = s, hit = (list: Muscle[]) => muscles.filter((m) => list.includes(m)).map((m) => frontMuscle(m, s, oneSide)).join('');
  const top = add(sh, u2, -4), torso = [
    neck,
    capsule(add(top, f2, -13), 6.4, add(top, f2, 13), 6.4),
    `M${[add(top, f2, -18.5), add(top, f2, 18.5), add(waist, f, 13), add(hip, f, 14), add(hip, f, -14), add(waist, f, -13)].map(P).join('L')}Z`,
    capsule(add(hip, f, -7), 8.4, add(hip, f, 7), 8.4),
    ...head.skin,
  ];
  // Feet point out a little in the front view.
  const legs = [...legParts(s.leg, 58, 8), ...legParts(s.leg2, 122, 8)];
  return {
    body:
      group(legs, 'near') + group(torso, 'near') + head.hair +
      `<g class="short"><path d="${shorts(s.leg)}"/><path d="${shorts(s.leg2)}"/><path d="${capsule(add(hip, f, -7, u, 2), 8, add(hip, f, 7, u, 2), 8)}"/></g>` +
      pick([...ON_ARM, ...ON_LEG], false).map((m) => frontMuscle(m, s, oneSide)).join('') + hit(ON_LEG),
    arms: group([...armParts(s.arm), ...armParts(s.arm2)], 'near') + hit(ON_ARM),
  };
}

/** Seen from behind the head of someone lying on a bench. `sh` is the middle of the chest. */
function endBody(s: Solved, muscles: Muscle[]) {
  const c = s.sh, leg = (k: number): Chain => [[c[0] + 9 * k, c[1] + 5], [c[0] + 25 * k, c[1] + 7], [c[0] + 28 * k, 175]];
  const chest = muscles.includes('chest')
    ? blob([c[0] + 9, c[1] - 6], [1, 0.25], 7.5, 3.6) + blob([c[0] - 9, c[1] - 6], [1, -0.25], 7.5, 3.6) : '';
  const arms = muscles.filter((m) => ON_ARM.includes(m)).map((m) => frontMuscle(m, s)).join('');
  return {
    body:
      group([...legParts(leg(1), 60, 8), ...legParts(leg(-1), 120, 8)], 'far') +
      `<g class="short2"><path d="${shorts(leg(1))}"/><path d="${shorts(leg(-1))}"/></g>` +
      group([capsule([c[0] - 13, c[1] + 1], 9.5, [c[0] + 13, c[1] + 1], 9.5)], 'near') + chest,
    arms:
      group([...armParts(s.arm), ...armParts(s.arm2)], 'near') + arms +
      group([capsule([c[0], c[1] + 3], 9, [c[0], c[1] + 5], 8.4)], 'near') +
      `<path class="hair" d="M${P([c[0] - 9, c[1] + 6])}A9 9 0 1 1 ${P([c[0] + 9, c[1] + 6])}Q${P([c[0], c[1] + 11])} ${P([c[0] - 9, c[1] + 6])}Z"/>`,
  };
}
