// One-off: download latin woff2 subsets for the site's Google Fonts and emit
// @font-face CSS + preload hints. Run: node scripts/fetch-fonts.mjs
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('public/fonts');
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

const FAMILIES = [
  { family: 'Plus Jakarta Sans', weights: [400, 500, 600, 700] },
  { family: 'Playfair Display', weights: [400, 500], italics: [400] },
  { family: 'JetBrains Mono', weights: [400, 500] },
];

function slugify(name) {
  return name.toLowerCase().replace(/\s+/g, '-');
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const faces = [];

  for (const { family, weights, italics = [] } of FAMILIES) {
    for (const style of ['normal', 'italic']) {
      const want = style === 'italic' ? italics : weights;
      if (!want.length) continue;
      for (const weight of want) {
        const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
          family
        )}:ital,wght@${style === 'italic' ? '1' : '0'},${weight}&display=swap`;
        const css = await (await fetch(cssUrl, { headers: { 'User-Agent': UA } })).text();

        // Keep only the latin unicode-range block.
        const latinMatch = css.match(/\/\* latin \*\/\s*@font-face\s*{([^}]+)}/);
        if (!latinMatch) {
          console.warn(`No latin block for ${family} ${style} ${weight}`);
          continue;
        }
        const block = latinMatch[1];
        const srcMatch = block.match(/url\((https:[^)]+\.woff2)\)/);
        if (!srcMatch) continue;
        const fontUrl = srcMatch[1];
        const buf = Buffer.from(await (await fetch(fontUrl)).arrayBuffer());
        const fileName = `${slugify(family)}-${style}-${weight}.woff2`;
        fs.writeFileSync(path.join(OUT_DIR, fileName), buf);
        const familyName = family;
        faces.push({ familyName, style, weight, fileName, bytes: buf.length });
        console.log(`${fileName}: ${(buf.length / 1024).toFixed(1)}KB`);
      }
    }
  }

  const css = faces
    .map(
      ({ familyName, style, weight, fileName }) => `@font-face {
  font-family: '${familyName}';
  font-style: ${style};
  font-weight: ${weight};
  font-display: swap;
  src: url('/fonts/${fileName}') format('woff2');
}`
    )
    .join('\n\n');

  fs.writeFileSync(path.resolve('src/fonts.css'), css + '\n');
  console.log('Wrote src/fonts.css');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
