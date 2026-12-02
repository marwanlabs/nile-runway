import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

const ARTIFACT_DIR =
  'C:/Users/marme/.antigravity-profiles/account2/.gemini/antigravity/brain/e0f85afe-0117-42e3-af4a-148b0c167e99';
const MODELS_OUT = 'c:/maro/coding/fashion/public/assets/models';
const PIECES_OUT = 'c:/maro/coding/fashion/public/assets/pieces';

fs.mkdirSync(MODELS_OUT, { recursive: true });
fs.mkdirSync(PIECES_OUT, { recursive: true });

/**
 * Border-connected BFS flood-fill background removal for white studio photos.
 * Preserves interior white/ivory clothing while making the outer studio sweep transparent,
 * with a soft 2px anti-aliased alpha ramp along the silhouette edge.
 */
async function cutoutWhiteStudio(srcPath, destPath) {
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const total = width * height;
  const visited = new Uint8Array(total);
  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgPixel = (idx) => {
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const chroma = maxC - minC;
    // Pure white / soft studio off-white floor
    return r >= 224 && g >= 224 && b >= 224 && chroma <= 18;
  };

  const enqueue = (idx) => {
    if (!visited[idx] && isBgPixel(idx)) {
      visited[idx] = 1;
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed all 4 borders
  for (let x = 0; x < width; x++) {
    enqueue(x);
    enqueue((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    enqueue(y * width);
    enqueue(y * width + (width - 1));
  }

  // BFS flood-fill
  while (head < tail) {
    const cur = queue[head++];
    const x = cur % width;
    const y = (cur - x) / width;
    if (x > 0) enqueue(cur - 1);
    if (x < width - 1) enqueue(cur + 1);
    if (y > 0) enqueue(cur - width);
    if (y < height - 1) enqueue(cur + width);
  }

  // Apply alpha: 0 for bgMask, soft anti-alias for 1px boundary pixels that are bright
  for (let i = 0; i < total; i++) {
    if (bgMask[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // Soft edge feathering for foreground pixels directly adjacent to background
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      if (bgMask[i]) continue;
      let bgNeighbors = 0;
      if (bgMask[i - 1]) bgNeighbors++;
      if (bgMask[i + 1]) bgNeighbors++;
      if (bgMask[i - width]) bgNeighbors++;
      if (bgMask[i + width]) bgNeighbors++;
      if (bgNeighbors > 0) {
        const o = i * 4;
        const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
        if (lum > 215) {
          const factor = Math.max(0.15, 1 - (lum - 215) / 42);
          data[o + 3] = Math.round(255 * factor);
        }
      }
    }
  }

  // Compute tight bounding box of non-transparent pixels
  let minX = width,
    maxX = 0,
    minY = height,
    maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const pad = 12;
  const cropLeft = Math.max(0, minX - pad);
  const cropTop = Math.max(0, minY - pad);
  const cropW = Math.min(width - cropLeft, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - cropTop, maxY - minY + 1 + pad * 2);

  await sharp(data, { raw: { width, height, channels: 4 } })
    .extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH })
    .png({ compressionLevel: 8 })
    .toFile(destPath);

  console.log(`Cutout saved: ${path.basename(destPath)} (${cropW}x${cropH})`);
}

async function copySquarePiece(srcFile, destFile) {
  await sharp(path.join(ARTIFACT_DIR, srcFile))
    .resize(320, 320, { fit: 'cover' })
    .png({ compressionLevel: 8 })
    .toFile(path.join(PIECES_OUT, destFile));
  console.log(`Piece saved: ${destFile}`);
}

async function cropGarmentDetail(srcFile, destFile, region) {
  const srcPath = path.join(ARTIFACT_DIR, srcFile);
  const meta = await sharp(srcPath).metadata();
  const left = Math.round(meta.width * region.x);
  const top = Math.round(meta.height * region.y);
  const w = Math.round(meta.width * region.w);
  const h = Math.round(meta.height * region.h);

  await sharp(srcPath)
    .extract({
      left: Math.max(0, left),
      top: Math.max(0, top),
      width: Math.min(meta.width - left, w),
      height: Math.min(meta.height - top, h),
    })
    .resize(320, 320, { fit: 'cover', position: 'center' })
    .png({ compressionLevel: 8 })
    .toFile(path.join(PIECES_OUT, destFile));
  console.log(`Crop saved: ${destFile}`);
}

async function main() {
  // 1. Cut out all 7 generated model images
  const models = [
    ['look_01_hero_1796219561369.jpg', 'look-01-hero.png'],
    ['look_06_hero_1796219560748.jpg', 'look-02-hero.png'],
    ['look_06_walk_1796219596496.jpg', 'look-02-walk.png'],
    ['look_11_hero_1796219598247.jpg', 'look-03-hero.png'],
    ['look_07_walk_1796219618801.jpg', 'look-04-walk.png'],
    ['look_12_hero_1796219611983.jpg', 'look-05-hero.png'],
    ['look_13_hero_1796219623580.jpg', 'look-06-hero.png'],
  ];

  for (const [src, dest] of models) {
    await cutoutWhiteStudio(path.join(ARTIFACT_DIR, src), path.join(MODELS_OUT, dest));
  }

  // 2. Copy the 5 dedicated studio piece thumbnails
  const pieces = [
    ['cream_blazer_1796219559668.jpg', 'cream-blazer.png'],
    ['bow_tie_1796219573702.jpg', 'bow-tie.png'],
    ['suede_loafers_1796219600019.jpg', 'suede-loafers.png'],
    ['patent_oxfords_1796219610169.jpg', 'patent-oxfords.png'],
    ['white_sneakers_1796219629954.jpg', 'white-sneakers.png'],
  ];
  for (const [src, dest] of pieces) {
    await copySquarePiece(src, dest);
  }

  // 3. Create matching garment detail crops from our high-res studio models
  const crops = [
    // Look 01 Men
    ['look_01_hero_1796219561369.jpg', 'cream-trousers.png', { x: 0.34, y: 0.54, w: 0.32, h: 0.34 }],
    ['look_01_hero_1796219561369.jpg', 'sky-shirt.png', { x: 0.38, y: 0.20, w: 0.24, h: 0.16 }],
    ['look_01_hero_1796219561369.jpg', 'leather-folio.png', { x: 0.30, y: 0.45, w: 0.18, h: 0.14 }],
    // Look 02 Boys
    ['look_06_walk_1796219596496.jpg', 'junior-navy-blazer.png', { x: 0.34, y: 0.22, w: 0.36, h: 0.34 }],
    ['look_06_walk_1796219596496.jpg', 'ivory-chinos.png', { x: 0.34, y: 0.54, w: 0.38, h: 0.32 }],
    ['look_06_walk_1796219596496.jpg', 'junior-oxford-shirt.png', { x: 0.42, y: 0.21, w: 0.16, h: 0.16 }],
    // Look 03 Girls
    ['look_11_hero_1796219598247.jpg', 'ivory-tulle-dress.png', { x: 0.28, y: 0.32, w: 0.44, h: 0.44 }],
    ['look_11_hero_1796219598247.jpg', 'pearl-headband.png', { x: 0.38, y: 0.16, w: 0.24, h: 0.14 }],
    ['look_11_hero_1796219598247.jpg', 'champagne-flats.png', { x: 0.26, y: 0.82, w: 0.48, h: 0.14 }],
    // Look 04 Boys
    ['look_07_walk_1796219618801.jpg', 'ivory-linen-shirt.png', { x: 0.36, y: 0.22, w: 0.32, h: 0.25 }],
    ['look_07_walk_1796219618801.jpg', 'sand-linen-trousers.png', { x: 0.34, y: 0.46, w: 0.40, h: 0.38 }],
    ['look_07_walk_1796219618801.jpg', 'woven-belt.png', { x: 0.39, y: 0.42, w: 0.24, h: 0.08 }],
    // Look 05 Girls
    ['look_12_hero_1796219611983.jpg', 'blush-pleated-dress.png', { x: 0.32, y: 0.28, w: 0.36, h: 0.38 }],
    ['look_12_hero_1796219611983.jpg', 'cream-cardigan.png', { x: 0.30, y: 0.26, w: 0.42, h: 0.28 }],
    ['look_12_hero_1796219611983.jpg', 'rosegold-maryjanes.png', { x: 0.26, y: 0.80, w: 0.48, h: 0.14 }],
    // Look 06 Girls
    ['look_13_hero_1796219623580.jpg', 'oatmeal-trench.png', { x: 0.28, y: 0.23, w: 0.44, h: 0.40 }],
    ['look_13_hero_1796219623580.jpg', 'plaid-skirt.png', { x: 0.32, y: 0.60, w: 0.36, h: 0.12 }],
    ['look_13_hero_1796219623580.jpg', 'brown-loafers.png', { x: 0.34, y: 0.82, w: 0.32, h: 0.14 }],
  ];

  for (const [src, dest, region] of crops) {
    await cropGarmentDetail(src, dest, region);
  }

  console.log('ALL ASSETS PROCESSED SUCCESSFULLY.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
