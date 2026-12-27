import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EQUIPMENT, GROUPS, liftSchema, type Lift } from '../src/data/schema.ts';
import { dist, type Pt } from '../src/figure/geometry.ts';
import { BONE, poseAt } from '../src/figure/pose.ts';
import { frame, motionFigure, motionPath } from '../src/figure/render.ts';
import type { Limb, Pose } from '../src/figure/types.ts';

const dir = new URL('../src/data/lifts/', import.meta.url);
const lifts = readdirSync(dir).map((f) => ({ id: f.replace(/\.json$/, ''), raw: JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Lift }));
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

describe('the library as a whole', () => {
  it('covers every muscle group and every kind of equipment', () => {
    for (const g of GROUPS) expect(lifts.filter((l) => l.raw.group === g).length, g).toBeGreaterThanOrEqual(15);
    for (const e of EQUIPMENT) expect(lifts.some((l) => l.raw.equipment === e), e).toBe(true);
  });
  it('never lists the same lift twice, even under another name', () => {
    const names = lifts.flatMap((l) => [l.raw.name, ...(l.raw.aka ?? [])].map(slug));
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });
});

describe.each(lifts)('$id', ({ id, raw }) => {
  const d = raw.drawing;
  it('is complete and its file name matches its name', () => {
    expect(liftSchema.safeParse(raw).error?.issues ?? []).toEqual([]);
    expect(id).toBe(slug(raw.name));
  });
  it('only reaches as far as arms and legs can', () => {
    const check = (p: Pose, at: number) => {
      const s = poseAt(d, at);
      const one = (l: Limb | undefined, c: [Pt, Pt, Pt], a: number, b: number, what: string) => {
        if (!l?.to) return;
        if (l.mid) { expect(dist(c[0], c[1]), `${what} upper`).toBeLessThan(a + 5); expect(dist(c[1], c[2]), `${what} lower`).toBeLessThan(b + 5); }
        else expect(dist(c[0], c[2]), what).toBeLessThan(a * (l.scale?.[0] ?? 1) + b * (l.scale?.[1] ?? 1) + 2.5);
      };
      one(p.arm, s.arm, BONE.upperArm, BONE.foreArm, 'arm');
      one(p.arm2, s.arm2, BONE.upperArm, BONE.foreArm, 'arm2');
      one(p.leg, s.leg, BONE.thigh, BONE.shin, 'leg');
      one(p.leg2, s.leg2, BONE.thigh, BONE.shin, 'leg2');
    };
    check(d.start, 0);
    if (d.finish) check(d.finish, 1);
  });
  it('stays inside the picture and above the floor', () => {
    for (const t of [0, 1]) {
      const s = poseAt(d, t);
      for (const p of [s.hip, s.sh, s.head, ...s.arm, ...s.arm2, ...s.leg, ...s.leg2]) {
        expect(p[0]).toBeGreaterThan(-1); expect(p[0]).toBeLessThan(201);
        expect(p[1]).toBeGreaterThan(-6); expect(p[1]).toBeLessThan((d.floor ?? 180) + 1);
      }
    }
  });
  it('draws without broken numbers', () => {
    for (const svg of [motionFigure(raw), frame(raw, 0), frame(raw, 0.5), frame(raw, 1)]) expect(svg).not.toMatch(/NaN|undefined|Infinity/);
  });
  it('shows a movement path unless it is a hold', () => {
    if (d.finish && !raw.name.endsWith('carry')) expect(motionPath(raw)).not.toBe('');
  });
});
