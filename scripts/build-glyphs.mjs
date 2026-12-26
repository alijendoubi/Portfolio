// Extracts the ten letter outlines of the name from Rakkas (OFL), so the browser never loads a font parser.
// Usage: node scripts/build-glyphs.mjs <path to Rakkas-Regular.ttf>
import { readFileSync, writeFileSync } from 'node:fs';
import opentype from 'opentype.js';

const buf = readFileSync(process.argv[2]);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const s = 1 / font.charToGlyph('E').getBoundingBox().y2;
const round = (n) => Math.round(n * 1000) / 1000;
const out = {};

for (const char of 'ALIJENDOUB') {
  const g = font.charToGlyph(char);
  const { x1, x2 } = g.getBoundingBox();
  const mid = (x1 + x2) / 2;
  out[char] = {
    // Width of the ink, not the font's advance: serifs that overlap in print would collide in clay.
    w: round((x2 - x1) * s),
    // x is centred on the letter, y is 0 at the baseline and 1 at the cap height
    d: g.path.commands.map((c) => [
      c.type,
      ...['x1', 'y1', 'x2', 'y2', 'x', 'y'].filter((k) => k in c).map((k) => round((c[k] - (k[0] === 'x' ? mid : 0)) * s)),
    ]),
  };
}
writeFileSync(new URL('../scene/glyphs.json', import.meta.url), JSON.stringify(out));
