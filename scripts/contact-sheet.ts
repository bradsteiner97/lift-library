/**
 * Draws many lifts on one page so they can be checked by eye.
 * npm run sheet                 every lift
 * npm run sheet -- Chest        one muscle group
 * npm run sheet -- push-up dip  lifts whose file name contains these words
 * npm run sheet -- =push-up     exactly this lift
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { frame, motionFigure } from '../src/figure/render.ts';
import { FIGURE_CSS } from '../src/figure/style.ts';

const dir = new URL('../src/data/lifts/', import.meta.url);
const words = process.argv.slice(2);
const lifts = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ id: f.slice(0, -5), ...JSON.parse(readFileSync(new URL(f, dir), 'utf8')) }))
  .filter((l) => !words.length || words.some((w) => l.group === w || (w.startsWith('=') ? l.id === w.slice(1) : l.id.includes(w.toLowerCase()))));
const cells = lifts.map((l) => {
  const middle = l.drawing.finish ? frame(l, 0.5) : '';
  return `<figure><div>${motionFigure(l)}${middle}</div><figcaption>${l.name}</figcaption></figure>`;
});
mkdirSync(new URL('../.sheet/', import.meta.url), { recursive: true });
writeFileSync(new URL('../.sheet/index.html', import.meta.url),
  `<!doctype html><meta charset="utf-8"><style>${FIGURE_CSS}body{margin:0;display:grid;grid-template-columns:repeat(5,1fr);font:600 14px sans-serif;background:#0c0c0d;color:#fff}figure{margin:0;border:1px solid #222}figure div{display:grid;grid-template-columns:1fr 1fr}figcaption{padding:2px 8px 6px}</style>${cells.join('')}`);
console.log(`${lifts.length} lifts drawn in .sheet/index.html`);
