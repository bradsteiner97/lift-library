export interface Filter { q: string; group: string; eq: string }
export interface Item { group: string; eq: string; words: string }

const tidy = (s: string) => s.toLowerCase().replace(/[-\u2019']/g, ' ').replace(/\bdb\b/g, 'dumbbell').replace(/\bbb\b/g, 'barbell').replace(/\bkb\b/g, 'kettlebell').replace(/\s+/g, ' ').trim();

/** Every word typed must appear somewhere in the lift's name, other names, muscles, equipment or setup. */
export const matches = (i: Item, f: Filter) =>
  (!f.group || i.group === f.group) && (!f.eq || i.eq === f.eq) &&
  tidy(f.q).split(' ').every((w) => tidy(i.words).includes(w.length > 3 ? w.replace(/s$/, '') : w));
