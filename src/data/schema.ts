import { z } from 'astro/zod';
import { MUSCLES } from '../figure/types.ts';

export const GROUPS = ['Chest', 'Shoulders', 'Back', 'Biceps', 'Triceps', 'Legs', 'Abs'] as const;
export const EQUIPMENT = [
  'Barbell', 'Dumbbells', 'Kettlebell', 'EZ bar', 'Trap bar', 'Smith machine', 'Landmine', 'Cable', 'Machine',
  'Bodyweight', 'Suspension straps', 'Bands', 'Other',
] as const;

const pt = z.tuple([z.number(), z.number()]);
const limb = z.strictObject({
  swing: pt.optional(), to: pt.optional(), mid: pt.optional(), scale: pt.optional(), flip: z.boolean().optional(),
}).refine((l) => Boolean(l.swing) !== Boolean(l.to), 'Give a limb either swing or to, not both');
const pose = z.strictObject({
  hip: pt, lean: z.number(), bend: z.number().optional(), look: z.number().optional(), torso: z.number().optional(),
  arm: limb, leg: limb, arm2: limb.optional(), leg2: limb.optional(), toe: z.number().optional(), toe2: z.number().optional(),
});
const attach = z.enum([
  'hand', 'hand2', 'elbow', 'elbow2', 'knee', 'knee2', 'toe', 'foot', 'foot2', 'shin', 'shin2',
  'back', 'front', 'hips', 'hip', 'chest', 'shoulder', 'head', 'sole',
]);
const layer = z.enum(['back', 'front']).optional();
const num = z.number(), opt = z.number().optional();
const gear = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('frame'), layer, points: z.array(pt).min(2), thin: z.boolean().optional() }),
  z.strictObject({ type: z.literal('pad'), layer, from: pt, to: pt, thick: opt }),
  z.strictObject({ type: z.literal('box'), layer, x: num, y: num, w: num, h: num }),
  z.strictObject({ type: z.literal('bar'), layer, at: pt.optional(), from: pt.optional(), to: pt.optional() }),
  z.strictObject({ type: z.literal('cable'), layer, from: pt, to: attach, end: z.enum(['bar', 'rope', 'handle', 'cuff', 'ring', 'none']).optional() }),
  z.strictObject({ type: z.literal('stack'), layer, x: num }),
  z.strictObject({ type: z.literal('dumbbell'), layer, at: attach, view: z.enum(['end', 'side']), turn: opt }),
  z.strictObject({ type: z.literal('kettlebell'), layer, at: attach, angle: opt, along: z.boolean().optional() }),
  z.strictObject({ type: z.literal('barbell'), layer, at: attach, plate: opt }),
  z.strictObject({ type: z.literal('plate'), layer, at: attach, r: opt, view: z.enum(['face', 'edge']).optional() }),
  z.strictObject({ type: z.literal('landmine'), layer, pivot: pt, at: attach.optional(), plates: opt }),
  z.strictObject({ type: z.literal('lever'), layer, pivot: pt, to: attach, pad: z.boolean().optional(), via: pt.optional() }),
  z.strictObject({ type: z.literal('roller'), layer, at: z.union([attach, pt]), offset: pt.optional(), r: opt }),
  z.strictObject({ type: z.literal('platform'), layer, angle: num, at: attach.optional(), len: opt }),
  z.strictObject({ type: z.literal('sled'), layer }),
  z.strictObject({ type: z.literal('band'), layer, from: z.union([attach, pt]), to: attach }),
  z.strictObject({ type: z.literal('ball'), layer, at: z.union([attach, pt]), r: num }),
  z.strictObject({ type: z.literal('wheel'), layer, at: attach }),
]);

/** The shape of every file in src/data/lifts. The build stops if a file does not match. */
export const liftSchema = z.strictObject({
  name: z.string().min(3).max(45),
  group: z.enum(GROUPS),
  equipment: z.enum(EQUIPMENT),
  /** Highlighted in red on the drawing. */
  muscles: z.array(z.enum(MUSCLES)).min(1).max(3),
  alsoWorks: z.array(z.string()).max(4),
  setup: z.string().min(3).max(90),
  steps: z.array(z.string().min(10).max(160)).min(3).max(5),
  cue: z.string().min(10).max(160),
  variations: z.array(z.string()).max(5).optional(),
  /** Other names people search for. */
  aka: z.array(z.string()).optional(),
  drawing: z.strictObject({
    view: z.enum(['side', 'front', 'rear', 'end']),
    start: pose, finish: pose.optional(), gear: z.array(gear),
    track: attach.optional(), pathOffset: pt.optional(), floor: opt, oneSide: z.boolean().optional(),
  }),
});
export type Lift = z.infer<typeof liftSchema>;
