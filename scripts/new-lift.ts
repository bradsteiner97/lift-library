/**
 * Starts a new lift by copying the one that looks most like it.
 * npm run new-lift -- "Pendlay row" barbell-bent-over-row
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const [name, from] = process.argv.slice(2);
if (!name || !from) { console.error('Usage: npm run new-lift -- "Name of the lift" file-name-of-a-similar-lift'); process.exit(1); }
const file = (id: string) => new URL(`../src/data/lifts/${id}.json`, import.meta.url);
const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
if (existsSync(file(id))) { console.error(`${id}.json already exists.`); process.exit(1); }
const text = readFileSync(file(from), 'utf8');
const { name: old } = JSON.parse(text);
writeFileSync(file(id), text.replace(JSON.stringify(old), JSON.stringify(name)));
console.log(`Created src/data/lifts/${id}.json from ${from}.\nNow rewrite every field that still describes "${old}", then run: npm run sheet -- ${id}`);
