import { expect, it } from 'vitest';
import { matches } from '../src/scripts/match.ts';

const item = { group: 'Chest', eq: 'Dumbbells', words: "flat dumbbell bench press db bench chest dumbbells flat bench triceps" };
const none = { q: '', group: '', eq: '' };

it('shows everything with no filters', () => expect(matches(item, none)).toBe(true));
it('filters by group and equipment together', () => {
  expect(matches(item, { ...none, group: 'Chest', eq: 'Dumbbells' })).toBe(true);
  expect(matches(item, { ...none, group: 'Chest', eq: 'Cable' })).toBe(false);
});
it('finds words in any order, with plurals, short forms and hyphens', () => {
  for (const q of ['press dumbbell', 'Dumbbells', 'db press', 'flat-bench', ' BENCH ']) expect(matches(item, { ...none, q }), q).toBe(true);
  expect(matches(item, { ...none, q: 'bench squat' })).toBe(false);
});
