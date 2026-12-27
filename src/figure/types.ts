import type { Pt } from './geometry.ts';

/**
 * A limb is written in one of two ways.
 * - swing: angles in degrees of the upper and lower bone (0 = right, 90 = down). For limbs that move freely.
 * - to: a fixed point the hand or ankle must reach. For planted feet and gripped bars.
 * `mid` pins the elbow or knee by hand; `scale` shortens the bones when a limb points toward the viewer.
 */
export interface Limb {
  swing?: [number, number];
  to?: Pt;
  mid?: Pt;
  scale?: [number, number];
  /** Bend the joint the other way. */
  flip?: boolean;
}

export interface Pose {
  /** Centre of the hips. The grid is 200 by 200 with the floor at y = 180. */
  hip: Pt;
  /** Torso angle in degrees: 0 is upright, 90 is face down with the head to the right, -90 is lying on the back with the head to the left. */
  lean: number;
  /** Extra curl of the upper back in degrees, for crunches. */
  bend?: number;
  /** Extra tilt of the head in degrees. */
  look?: number;
  /** Shortens the torso when it tips toward the viewer in a front view. 1 is full length. */
  torso?: number;
  arm: Limb;
  leg: Limb;
  /** The far limb (side view) or the limb on the left of the screen (front view). Copied from the near one if left out. */
  arm2?: Limb;
  leg2?: Limb;
  toe?: number;
  toe2?: number;
}

export type Attach =
  | 'hand' | 'hand2' | 'elbow' | 'elbow2' | 'knee' | 'knee2' | 'toe' | 'foot' | 'foot2' | 'shin' | 'shin2'
  | 'back' | 'front' | 'hips' | 'hip' | 'chest' | 'shoulder' | 'head' | 'sole';

export type Gear = { layer?: 'back' | 'front' } & (
  | { type: 'frame'; points: Pt[]; thin?: boolean }
  | { type: 'pad'; from: Pt; to: Pt; thick?: number }
  | { type: 'box'; x: number; y: number; w: number; h: number }
  | { type: 'bar'; at?: Pt; from?: Pt; to?: Pt }
  | { type: 'cable'; from: Pt; to: Attach; end?: 'bar' | 'rope' | 'handle' | 'cuff' | 'ring' | 'none' }
  | { type: 'stack'; x: number }
  | { type: 'dumbbell'; at: Attach; view: 'end' | 'side'; turn?: number }
  | { type: 'kettlebell'; at: Attach; angle?: number; along?: boolean }
  | { type: 'barbell'; at: Attach; plate?: number }
  | { type: 'plate'; at: Attach; r?: number; view?: 'face' | 'edge' }
  /** `plates` is how far past the hands the weight sits. Negative puts it on the base side. */
  | { type: 'landmine'; pivot: Pt; at?: Attach; plates?: number }
  | { type: 'lever'; pivot: Pt; to: Attach; pad?: boolean; via?: Pt }
  | { type: 'roller'; at: Attach | Pt; offset?: Pt; r?: number }
  | { type: 'platform'; angle: number; at?: Attach; len?: number }
  /** A back pad that slides with the lifter, as on a hack squat. */
  | { type: 'sled' }
  | { type: 'band'; from: Pt | Attach; to: Attach }
  | { type: 'ball'; at: Attach | Pt; r: number }
  | { type: 'wheel'; at: Attach }
);

export const MUSCLES = [
  'chest', 'delts', 'rear-delts', 'traps', 'back', 'lower-back', 'biceps', 'triceps', 'forearms',
  'abs', 'obliques', 'quads', 'hams', 'glutes', 'calves', 'adductors', 'abductors',
] as const;
export type Muscle = (typeof MUSCLES)[number];

export interface Drawing {
  view: 'side' | 'front' | 'rear' | 'end';
  start: Pose;
  /** Left out for holds such as planks. */
  finish?: Pose;
  gear: Gear[];
  /** Which point the dotted path follows. */
  track?: Attach;
  /** Moves the dotted path so it does not cover the figure. Worked out automatically if left out. */
  pathOffset?: Pt;
  floor?: number;
  /** Front views only: highlight the muscle on the working side (right of the screen) and not the other. */
  oneSide?: boolean;
}

/** A pose with every joint worked out. */
export interface Solved {
  hip: Pt; waist: Pt; sh: Pt;
  /** Unit vectors: up the lower torso, up the upper torso, and out of the chest. */
  u: Pt; u2: Pt; f: Pt; f2: Pt;
  head: Pt; h: Pt;
  arm: [Pt, Pt, Pt]; arm2: [Pt, Pt, Pt]; leg: [Pt, Pt, Pt]; leg2: [Pt, Pt, Pt];
  toe: number; toe2: number;
}
