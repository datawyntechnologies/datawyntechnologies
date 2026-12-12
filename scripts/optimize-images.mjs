// One-off asset optimization: recompress content JPGs, emit WebP siblings,
// and shrink the oversized logo PNGs. Run with: node scripts/optimize-images.mjs
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const IMG_DIR = path.resolve('src/assets/images');

const CONTENT_JPGS = [
  'about_studio_team_1795898970749.jpg',
  'blog_digital_strategy_1795898972039.jpg',
  'hero_agency_architecture_1795898969568.jpg',
  'work_construction_portal_1795898970016.jpg',
  'work_crm_analytics_1795898970545.jpg',
  'work_ecommerce_platform_1795898969557.jpg',
];

async function main() {
  for (const name of CONTENT_JPGS) {
    const file = path.join(IMG_DIR, name);
    const img = sharp(file);
    const meta = await img.metadata();

    // Recompress the JPG fallback in place (same dimensions, much smaller).
    await sharp(file)
      .jpeg({ quality: 80, mozjpeg: true, progressive: true })
      .toFile(file + '.tmp');
    fs.renameSync(file + '.tmp', file);

    // WebP sibling used via <picture> for supporting browsers.
    await sharp(file)
      .webp({ quality: 82, effort: 5 })
      .toFile(path.join(IMG_DIR, name.replace(/\.jpg$/i, '.webp')));

    const jpgSize = fs.statSync(file).size;
    const webpSize = fs.statSync(path.join(IMG_DIR, name.replace(/\.jpg$/i, '.webp'))).size;
    console.log(
      `${name}: ${meta.width}x${meta.height} jpg=${(jpgSize / 1024).toFixed(0)}KB webp=${(webpSize / 1024).toFixed(0)}KB`
    );
  }

  // Footer brand logo: 615x406 PNG (~79KB) -> WebP.
  await sharp(path.join(IMG_DIR, 'brand-logo.png'))
    .webp({ quality: 90, effort: 5 })
    .toFile(path.join(IMG_DIR, 'brand-logo.webp'));
  console.log('brand-logo.webp:', (fs.statSync(path.join(IMG_DIR, 'brand-logo.webp')).size / 1024).toFixed(0) + 'KB');

  // Header/menu logo icon: 2605x1771 PNG (~200KB) -> 384w WebP with alpha.
  await sharp(path.join(IMG_DIR, 'datawyn-logo-icon.png'))
    .resize({ width: 384, withoutEnlargement: true })
    .webp({ quality: 90, effort: 5 })
    .toFile(path.join(IMG_DIR, 'datawyn-logo-icon.webp'));
  console.log('datawyn-logo-icon.webp:', (fs.statSync(path.join(IMG_DIR, 'datawyn-logo-icon.webp')).size / 1024).toFixed(0) + 'KB');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
