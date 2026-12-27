// Draws the home-screen icons. Run again only if the design changes: node scripts/icons.mjs
import sharp from 'sharp';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#0b1b3f"/>
<g transform="rotate(-24 256 256)" fill="#fff"><rect x="150" y="238" width="212" height="36" rx="10"/><rect x="146" y="160" width="46" height="192" rx="14"/><rect x="320" y="160" width="46" height="192" rx="14"/><rect x="96" y="192" width="38" height="128" rx="12"/><rect x="378" y="192" width="38" height="128" rx="12"/></g></svg>`;
for (const [file, size] of [['icon-512', 512], ['icon-192', 192], ['apple-touch-icon', 180]]) await sharp(Buffer.from(svg)).resize(size).png().toFile(new URL(`../public/${file}.png`, import.meta.url).pathname);
