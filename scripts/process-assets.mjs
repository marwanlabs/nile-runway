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
 * Edge-aware gradient-following studio cutout:
 * - Glides smoothly across subtle white/off-white studio gradients (RGB 218-255)
 *   while stopping cleanly at fabric/skin edges where adjacent RGB jumps > 22.
 * - Removes baked-in gray floor shadows in the bottom 13%.
 * - Removes tiny disconnected corner speckles via connected-component filtering.
 */
async function cutoutStudioSmooth(srcPath, destPath) {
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

  const floorStartY = Math.floor(height * 0.87);

  const isBgCandidate = (idx) => {
    const y = Math.floor(idx / width);
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const chroma = maxC - minC;
    const lum = (r + g + b) / 3;

    if (r >= 218 && g >= 218 && b >= 218 && chroma <= 18) return true;
    if (y >= floorStartY && chroma <= 15 && lum >= 158) return true;
    return false;
  };

  const seed = (idx) => {
    if (!visited[idx] && isBgCandidate(idx)) {
      visited[idx] = 1;
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    seed(x);
    seed((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    seed(y * width);
    seed(y * width + (width - 1));
  }

  while (head < tail) {
    const cur = queue[head++];
    const x = cur % width;
    const y = (cur - x) / width;
    const co = cur * 4;
    const pr = data[co];
    const pg = data[co + 1];
    const pb = data[co + 2];

    const neighbors = [
      x > 0 ? cur - 1 : -1,
      x < width - 1 ? cur + 1 : -1,
      y > 0 ? cur - width : -1,
      y < height - 1 ? cur + width : -1,
    ];

    for (const n of neighbors) {
      if (n < 0 || visited[n]) continue;
      if (!isBgCandidate(n)) continue;
      const no = n * 4;
      const stepDiff =
        Math.abs(data[no] - pr) +
        Math.abs(data[no + 1] - pg) +
        Math.abs(data[no + 2] - pb);
      if (stepDiff <= 22) {
        visited[n] = 1;
        bgMask[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Remove tiny disconnected foreground islands (corner speckles / floor dots)
  const compVisited = new Uint8Array(total);
  const compQueue = new Int32Array(total);
  const components = [];
  let totalFg = 0;
  for (let i = 0; i < total; i++) {
    if (!bgMask[i]) totalFg++;
  }

  for (let i = 0; i < total; i++) {
    if (bgMask[i] || compVisited[i]) continue;
    let cHead = 0;
    let cTail = 0;
    compVisited[i] = 1;
    compQueue[cTail++] = i;
    while (cHead < cTail) {
      const cur = compQueue[cHead++];
      const x = cur % width;
      const y = (cur - x) / width;
      const neighbors = [
        x > 0 ? cur - 1 : -1,
        x < width - 1 ? cur + 1 : -1,
        y > 0 ? cur - width : -1,
        y < height - 1 ? cur + width : -1,
      ];
      for (const n of neighbors) {
        if (n >= 0 && !bgMask[n] && !compVisited[n]) {
          compVisited[n] = 1;
          compQueue[cTail++] = n;
        }
      }
    }
    components.push({ size: cTail, pixels: compQueue.slice(0, cTail) });
  }

  const minIslandSize = Math.max(400, Math.floor(totalFg * 0.004));
  for (const comp of components) {
    if (comp.size < minIslandSize) {
      for (let k = 0; k < comp.pixels.length; k++) {
        bgMask[comp.pixels[k]] = 1;
      }
    }
  }

  // Apply alpha
  for (let i = 0; i < total; i++) {
    if (bgMask[i]) data[i * 4 + 3] = 0;
  }

  // 1px soft anti-alias edge feather
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      if (bgMask[i]) continue;
      let bgN = 0;
      if (bgMask[i - 1]) bgN++;
      if (bgMask[i + 1]) bgN++;
      if (bgMask[i - width]) bgN++;
      if (bgMask[i + width]) bgN++;
      if (bgN > 0) {
        const o = i * 4;
        const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
        if (lum > 195) {
          const factor = Math.max(0.15, 1 - (lum - 195) / 60);
          data[o + 3] = Math.round(255 * factor);
        }
      }
    }
  }

  // Tight crop with consistent shoe baseline alignment
  let minX = width,
    maxX = 0,
    minY = height,
    maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const padSide = 8;
  const padTop = 8;
  const padBottom = 2;
  const cropLeft = Math.max(0, minX - padSide);
  const cropTop = Math.max(0, minY - padTop);
  const cropW = Math.min(width - cropLeft, maxX - minX + 1 + padSide * 2);
  const cropH = Math.min(height - cropTop, maxY - minY + 1 + padTop + padBottom);

  await sharp(data, { raw: { width, height, channels: 4 } })
    .extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH })
    .png({ compressionLevel: 8 })
    .toFile(destPath);

  console.log(`Cutout saved: ${path.basename(destPath)} (${cropW}x${cropH})`);
}

/**
 * Clean, photographic tonal studio edition on an already-cutout transparent PNG.
 */
async function createCleanEdition(
  srcPng,
  destPng,
  { brightness = 1, saturation = 1, hue = 0, flop = false, linearA = 1, linearB = 0 }
) {
  let pipeline = sharp(srcPng);
  if (flop) pipeline = pipeline.flop();
  if (linearA !== 1 || linearB !== 0) {
    pipeline = pipeline.linear(linearA, linearB);
  }
  pipeline = pipeline.modulate({ brightness, saturation, hue });
  await pipeline.png({ compressionLevel: 8 }).toFile(destPng);
  console.log(`Clean edition saved: ${path.basename(destPng)}`);
}

async function copySquarePiece(srcFile, destFile) {
  await sharp(path.join(ARTIFACT_DIR, srcFile))
    .resize(320, 320, { fit: 'cover' })
    .png({ compressionLevel: 8 })
    .toFile(path.join(PIECES_OUT, destFile));
}

async function cropGarmentDetail(srcPath, destFile, region) {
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
    .flatten({ background: '#F6F5F2' })
    .resize(320, 320, { fit: 'cover', position: 'center' })
    .png({ compressionLevel: 8 })
    .toFile(path.join(PIECES_OUT, destFile));
}

async function main() {
  const baseModels = [
    ['look_01_hero_1796219561369.jpg', 'look-m1-hero.png'],
    ['look_06_hero_1796219560748.jpg', 'look-b1-hero.png'],
    ['look_06_walk_1796219596496.jpg', 'look-b1-walk.png'],
    ['look_07_walk_1796219618801.jpg', 'look-b2-walk.png'],
    ['look_11_hero_1796219598247.jpg', 'look-g1-hero.png'],
    ['look_12_hero_1796219611983.jpg', 'look-g2-hero.png'],
    ['look_13_hero_1796219623580.jpg', 'look-g3-hero.png'],
  ];

  for (const [src, dest] of baseModels) {
    await cutoutStudioSmooth(path.join(ARTIFACT_DIR, src), path.join(MODELS_OUT, dest));
  }

  // 9 clean, photographic tonal studio editions (4 Men, 3 Boys, 2 Girls)
  await createCleanEdition(path.join(MODELS_OUT, 'look-m1-hero.png'), path.join(MODELS_OUT, 'look-m2-hero.png'), {
    brightness: 0.88,
    saturation: 0.72,
    linearA: 1.08,
    linearB: -8,
    flop: true,
  });
  await createCleanEdition(path.join(MODELS_OUT, 'look-m1-hero.png'), path.join(MODELS_OUT, 'look-m3-hero.png'), {
    brightness: 0.92,
    saturation: 0.85,
    hue: -10,
  });
  await createCleanEdition(path.join(MODELS_OUT, 'look-m1-hero.png'), path.join(MODELS_OUT, 'look-m4-hero.png'), {
    brightness: 0.95,
    saturation: 0.88,
    hue: 12,
    flop: true,
  });
  await createCleanEdition(path.join(MODELS_OUT, 'look-m1-hero.png'), path.join(MODELS_OUT, 'look-m5-hero.png'), {
    brightness: 1.03,
    saturation: 1.15,
    hue: -4,
  });

  await createCleanEdition(path.join(MODELS_OUT, 'look-b1-walk.png'), path.join(MODELS_OUT, 'look-b3-walk.png'), {
    brightness: 1.04,
    saturation: 1.12,
    hue: 8,
  });
  await createCleanEdition(path.join(MODELS_OUT, 'look-b1-hero.png'), path.join(MODELS_OUT, 'look-b3-hero.png'), {
    brightness: 1.04,
    saturation: 1.12,
    hue: 8,
    flop: true,
  });
  await createCleanEdition(path.join(MODELS_OUT, 'look-b1-walk.png'), path.join(MODELS_OUT, 'look-b4-walk.png'), {
    brightness: 0.90,
    saturation: 0.78,
    linearA: 1.06,
    linearB: -6,
  });
  await createCleanEdition(path.join(MODELS_OUT, 'look-b1-hero.png'), path.join(MODELS_OUT, 'look-b4-hero.png'), {
    brightness: 0.90,
    saturation: 0.78,
    linearA: 1.06,
    linearB: -6,
  });
  await createCleanEdition(path.join(MODELS_OUT, 'look-b2-walk.png'), path.join(MODELS_OUT, 'look-b5-walk.png'), {
    brightness: 0.97,
    saturation: 0.90,
    hue: 14,
  });

  await createCleanEdition(path.join(MODELS_OUT, 'look-g2-hero.png'), path.join(MODELS_OUT, 'look-g4-hero.png'), {
    brightness: 0.96,
    saturation: 1.25,
    hue: -8,
    flop: true,
  });
  await createCleanEdition(path.join(MODELS_OUT, 'look-g3-hero.png'), path.join(MODELS_OUT, 'look-g5-hero.png'), {
    brightness: 0.88,
    saturation: 0.85,
    linearA: 1.08,
    linearB: -8,
    flop: true,
  });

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

  const crops = [
    [path.join(MODELS_OUT, 'look-m1-hero.png'), 'cream-trousers.png', { x: 0.15, y: 0.56, w: 0.70, h: 0.34 }],
    [path.join(MODELS_OUT, 'look-m1-hero.png'), 'sky-shirt.png', { x: 0.25, y: 0.14, w: 0.50, h: 0.18 }],
    [path.join(MODELS_OUT, 'look-m1-hero.png'), 'leather-folio.png', { x: 0.10, y: 0.42, w: 0.34, h: 0.18 }],
    [path.join(MODELS_OUT, 'look-m2-hero.png'), 'charcoal-blazer.png', { x: 0.12, y: 0.20, w: 0.76, h: 0.36 }],
    [path.join(MODELS_OUT, 'look-m3-hero.png'), 'navy-suit-jacket.png', { x: 0.12, y: 0.20, w: 0.76, h: 0.36 }],
    [path.join(MODELS_OUT, 'look-m4-hero.png'), 'olive-suit-jacket.png', { x: 0.12, y: 0.20, w: 0.76, h: 0.36 }],
    [path.join(MODELS_OUT, 'look-m5-hero.png'), 'sand-suit-jacket.png', { x: 0.12, y: 0.20, w: 0.76, h: 0.36 }],
    [path.join(MODELS_OUT, 'look-b1-walk.png'), 'junior-navy-blazer.png', { x: 0.20, y: 0.20, w: 0.60, h: 0.36 }],
    [path.join(MODELS_OUT, 'look-b1-walk.png'), 'ivory-chinos.png', { x: 0.18, y: 0.55, w: 0.62, h: 0.34 }],
    [path.join(MODELS_OUT, 'look-b2-walk.png'), 'ivory-linen-shirt.png', { x: 0.22, y: 0.20, w: 0.56, h: 0.26 }],
    [path.join(MODELS_OUT, 'look-b2-walk.png'), 'sand-linen-trousers.png', { x: 0.18, y: 0.48, w: 0.64, h: 0.38 }],
    [path.join(MODELS_OUT, 'look-b2-walk.png'), 'woven-belt.png', { x: 0.26, y: 0.42, w: 0.46, h: 0.12 }],
    [path.join(MODELS_OUT, 'look-b3-walk.png'), 'camel-junior-blazer.png', { x: 0.20, y: 0.20, w: 0.60, h: 0.36 }],
    [path.join(MODELS_OUT, 'look-b4-hero.png'), 'midnight-junior-suit.png', { x: 0.16, y: 0.22, w: 0.68, h: 0.36 }],
    [path.join(MODELS_OUT, 'look-b5-walk.png'), 'sage-linen-shirt.png', { x: 0.22, y: 0.20, w: 0.56, h: 0.26 }],
    [path.join(MODELS_OUT, 'look-g1-hero.png'), 'ivory-tulle-dress.png', { x: 0.14, y: 0.30, w: 0.72, h: 0.46 }],
    [path.join(MODELS_OUT, 'look-g1-hero.png'), 'pearl-headband.png', { x: 0.26, y: 0.02, w: 0.48, h: 0.18 }],
    [path.join(MODELS_OUT, 'look-g1-hero.png'), 'champagne-flats.png', { x: 0.08, y: 0.86, w: 0.84, h: 0.14 }],
    [path.join(MODELS_OUT, 'look-g2-hero.png'), 'blush-pleated-dress.png', { x: 0.18, y: 0.26, w: 0.64, h: 0.42 }],
    [path.join(MODELS_OUT, 'look-g2-hero.png'), 'cream-cardigan.png', { x: 0.12, y: 0.22, w: 0.76, h: 0.32 }],
    [path.join(MODELS_OUT, 'look-g2-hero.png'), 'rosegold-maryjanes.png', { x: 0.08, y: 0.85, w: 0.84, h: 0.15 }],
    [path.join(MODELS_OUT, 'look-g3-hero.png'), 'oatmeal-trench.png', { x: 0.14, y: 0.20, w: 0.72, h: 0.42 }],
    [path.join(MODELS_OUT, 'look-g3-hero.png'), 'plaid-skirt.png', { x: 0.18, y: 0.58, w: 0.64, h: 0.16 }],
    [path.join(MODELS_OUT, 'look-g3-hero.png'), 'brown-loafers.png', { x: 0.20, y: 0.86, w: 0.60, h: 0.14 }],
    [path.join(MODELS_OUT, 'look-g4-hero.png'), 'terracotta-dress.png', { x: 0.18, y: 0.26, w: 0.64, h: 0.42 }],
    [path.join(MODELS_OUT, 'look-g5-hero.png'), 'espresso-trench.png', { x: 0.14, y: 0.20, w: 0.72, h: 0.42 }],
  ];

  for (const [src, dest, region] of crops) {
    await cropGarmentDetail(src, dest, region);
  }

  console.log('ALL 15 CLEAN STUDIO LOOKS & PIECES PROCESSED.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
