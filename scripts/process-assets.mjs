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
async function cutoutStudioSmooth(srcPath, destPath, { preserveLightShoes = false } = {}) {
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

  // Precompute luminance & 3x3 local luminance range (texture/edge barrier)
  const lumArr = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    lumArr[i] = Math.round((data[o] + data[o + 1] + data[o + 2]) / 3);
  }
  const localRange = new Uint8Array(total);
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      let minL = 255;
      let maxL = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const rOff = (y + dy) * width + x;
        for (let dx = -1; dx <= 1; dx++) {
          const v = lumArr[rOff + dx];
          if (v < minL) minL = v;
          if (v > maxL) maxL = v;
        }
      }
      localRange[row + x] = maxL - minL;
    }
  }

  const floorStartY = Math.floor(height * 0.88);

  const isBgCandidate = (idx) => {
    const y = Math.floor(idx / width);
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const chroma = maxC - minC;
    const lum = lumArr[idx];
    const range = localRange[idx];

    if (lum >= 220 && chroma <= 8 && range <= 12) return true;
    if (!preserveLightShoes && y >= floorStartY && chroma <= 6 && lum >= 175 && range <= 10) return true;
    if (preserveLightShoes && y >= floorStartY && chroma <= 6 && lum >= 226 && range <= 10) return true;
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
      if (stepDiff <= 9) {
        visited[n] = 1;
        bgMask[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // 2px morphological closing on foreground (dilate fg 2x, erode fg 2x) to seal hairline edge leaks
  const morphPass = (mask, targetVal) => {
    const out = new Uint8Array(mask);
    for (let y = 1; y < height - 1; y++) {
      const row = y * width;
      for (let x = 1; x < width - 1; x++) {
        const i = row + x;
        if (mask[i] !== targetVal) {
          if (
            mask[i - 1] === targetVal ||
            mask[i + 1] === targetVal ||
            mask[i - width] === targetVal ||
            mask[i + width] === targetVal
          ) {
            out[i] = targetVal;
          }
        }
      }
    }
    return out;
  };
  let closedBg = morphPass(bgMask, 0);
  closedBg = morphPass(closedBg, 0);
  closedBg = morphPass(closedBg, 1);
  closedBg = morphPass(closedBg, 1);
  bgMask.set(closedBg);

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
 * Studio chroma-key green screen cutout with soft-alpha edge anti-aliasing and green despill.
 */
async function cutoutChromaKeyGreen(srcPath, destPath, opts = {}) {
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const total = width * height;
  const alphaArr = new Uint8Array(total);

  // 1. Soft-alpha chroma key
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const maxRB = Math.max(r, b);
    const greenExcess = g - maxRB;

    if (greenExcess >= 52 && g >= 70) {
      alphaArr[i] = 0;
    } else if (greenExcess > 18 && g >= 55) {
      alphaArr[i] = Math.round((255 * (52 - greenExcess)) / (52 - 18));
    } else {
      alphaArr[i] = 255;
    }
  }

  // Optional studio paper-roll floor seam & edge wall haze cleanup
  if (opts.cleanFloorSeam) {
    for (let y = 0; y < height; y++) {
      const inSeamBand = y >= height * 0.76 && y <= height * 0.82;
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        if (alphaArr[i] === 0) continue;
        const o = i * 4;
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        const greenExcess = g - Math.max(r, b);
        const outsideSubject = x < width * 0.25 || x > width * 0.78;
        const isSeamPixel = !(r > g + 10 && r > b + 20);
        if (outsideSubject) {
          if (greenExcess > 4 || (r > 195 && g > 195 && b > 195) || (inSeamBand && isSeamPixel)) {
            alphaArr[i] = 0;
          }
        } else if (inSeamBand && isSeamPixel) {
          alphaArr[i] = 0;
        }
      }
    }
  }

  // 2. Mark pixels within 3px of transparent background for stronger edge despill
  const nearBg = new Uint8Array(total);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (alphaArr[i] === 0) {
        const y0 = Math.max(0, y - 3);
        const y1 = Math.min(height - 1, y + 3);
        const x0 = Math.max(0, x - 3);
        const x1 = Math.min(width - 1, x + 3);
        for (let ny = y0; ny <= y1; ny++) {
          const row = ny * width;
          for (let nx = x0; nx <= x1; nx++) {
            nearBg[row + nx] = 1;
          }
        }
      }
    }
  }

  // 3. Connected-component speckle cleanup on foreground (alpha > 24)
  const compVisited = new Uint8Array(total);
  const compQueue = new Int32Array(total);
  const components = [];
  let totalFg = 0;
  for (let i = 0; i < total; i++) {
    if (alphaArr[i] > 24) totalFg++;
  }
  for (let i = 0; i < total; i++) {
    if (alphaArr[i] <= 24 || compVisited[i]) continue;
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
        if (n >= 0 && alphaArr[n] > 24 && !compVisited[n]) {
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
        alphaArr[comp.pixels[k]] = 0;
      }
    }
  }

  // 4. Apply alpha & green spill suppression (despill)
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    const a = alphaArr[i];
    data[o + 3] = a;
    if (a > 0) {
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const maxRB = Math.max(r, b);
      if (g > maxRB) {
        data[o + 1] = maxRB;
      }
    }
  }

  // 5. Tight crop with consistent shoe baseline alignment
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

  console.log(`Green-screen cutout saved: ${path.basename(destPath)} (${cropW}x${cropH})`);
}

/**
 * Studio chroma-key blue screen cutout with soft-alpha edge anti-aliasing and blue despill.
 * Used for green-garment looks (olive, sage, emerald) so green fabric stays 100% intact.
 */
async function cutoutChromaKeyBlue(srcPath, destPath) {
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const total = width * height;
  const alphaArr = new Uint8Array(total);

  // 1. Soft-alpha blue chroma key
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const maxRG = Math.max(r, g);
    const blueExcess = b - maxRG;

    if (blueExcess >= 52 && b >= 70) {
      alphaArr[i] = 0;
    } else if (blueExcess > 18 && b >= 55) {
      alphaArr[i] = Math.round((255 * (52 - blueExcess)) / (52 - 18));
    } else {
      alphaArr[i] = 255;
    }
  }

  // 2. Connected-component speckle cleanup on foreground (alpha > 24)
  const compVisited = new Uint8Array(total);
  const compQueue = new Int32Array(total);
  const components = [];
  let totalFg = 0;
  for (let i = 0; i < total; i++) {
    if (alphaArr[i] > 24) totalFg++;
  }
  for (let i = 0; i < total; i++) {
    if (alphaArr[i] <= 24 || compVisited[i]) continue;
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
        if (n >= 0 && alphaArr[n] > 24 && !compVisited[n]) {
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
        alphaArr[comp.pixels[k]] = 0;
      }
    }
  }

  // 3. Apply alpha & blue spill suppression (despill)
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    const a = alphaArr[i];
    data[o + 3] = a;
    if (a > 0) {
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const maxRG = Math.max(r, g);
      if (b > maxRG) {
        data[o + 2] = maxRG;
      }
    }
  }

  // 4. Tight crop with consistent shoe baseline alignment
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

  console.log(`Blue-screen cutout saved: ${path.basename(destPath)} (${cropW}x${cropH})`);
}

async function copySquarePiece(srcFile, destFile) {
  await sharp(path.join(ARTIFACT_DIR, srcFile))
    .resize(320, 320, { fit: 'cover' })
    .png({ compressionLevel: 8 })
    .toFile(path.join(PIECES_OUT, destFile));
}

/**
 * Slices a 2x2 chroma-key product packshot sheet into 4 standalone transparent 320x320 PNGs.
 * Trims 2.5% from each quadrant edge to eliminate any thin dividing lines.
 */
async function sliceChromaPackshotGrid(srcFile, mode, quadrantMap) {
  const srcPath = path.join(ARTIFACT_DIR, srcFile);
  const meta = await sharp(srcPath).metadata();
  const halfW = Math.floor(meta.width / 2);
  const halfH = Math.floor(meta.height / 2);
  const insetX = Math.round(halfW * 0.025);
  const insetY = Math.round(halfH * 0.025);
  const qW = halfW - insetX * 2;
  const qH = halfH - insetY * 2;

  const offsets = {
    TL: { left: insetX, top: insetY },
    TR: { left: halfW + insetX, top: insetY },
    BL: { left: insetX, top: halfH + insetY },
    BR: { left: halfW + insetX, top: halfH + insetY },
  };

  for (const [quad, destFile] of Object.entries(quadrantMap)) {
    if (!destFile) continue;
    const { left, top } = offsets[quad];
    const { data, info } = await sharp(srcPath)
      .extract({ left, top, width: qW, height: qH })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const { width, height } = info;
    const total = width * height;
    const alphaArr = new Uint8Array(total);

    for (let i = 0; i < total; i++) {
      const o = i * 4;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const excess = mode === 'blue' ? b - Math.max(r, g) : g - Math.max(r, b);
      const primary = mode === 'blue' ? b : g;

      if (excess >= 48 && primary >= 65) {
        alphaArr[i] = 0;
      } else if (excess > 16 && primary >= 50) {
        alphaArr[i] = Math.round((255 * (48 - excess)) / (48 - 16));
      } else {
        alphaArr[i] = 255;
      }
    }

    // Apply alpha & despill
    for (let i = 0; i < total; i++) {
      const o = i * 4;
      const a = alphaArr[i];
      data[o + 3] = a;
      if (a > 0) {
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        if (mode === 'blue') {
          const maxRG = Math.max(r, g);
          if (b > maxRG) data[o + 2] = maxRG;
        } else {
          const maxRB = Math.max(r, b);
          if (g > maxRB) data[o + 1] = maxRB;
        }
      }
    }

    // Tight crop of transparent product
    let minX = width, maxX = 0, minY = height, maxY = 0;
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

    const cW = Math.max(1, maxX - minX + 1);
    const cH = Math.max(1, maxY - minY + 1);
    const croppedBuf = await sharp(data, { raw: { width, height, channels: 4 } })
      .extract({ left: minX, top: minY, width: cW, height: cH })
      .resize(272, 272, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();

    await sharp({
      create: { width: 320, height: 320, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([{ input: croppedBuf, gravity: 'center' }])
      .png({ compressionLevel: 8 })
      .toFile(path.join(PIECES_OUT, destFile));

    console.log(`Chroma packshot saved (${mode}): ${destFile}`);
  }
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
  // Remove obsolete cloned walk files and clear stale pieces before regenerating
  for (const oldModel of ['look-b1-walk.png', 'look-b3-walk.png', 'look-b4-walk.png', 'look-b5-walk.png']) {
    const p = path.join(MODELS_OUT, oldModel);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  for (const f of fs.readdirSync(PIECES_OUT)) {
    fs.unlinkSync(path.join(PIECES_OUT, f));
  }

  const baseModels = [
    ['look_m1_green_1796247374099.jpg', 'look-m1-hero.png', { mode: 'green' }],
    ['look_m2_green_1796273227510.jpg', 'look-m2-hero.png', { mode: 'green' }],
    ['look_m3_green_1796273255025.jpg', 'look-m3-hero.png', { mode: 'green' }],
    ['look_m4_blue_1796273345265.jpg', 'look-m4-hero.png', { mode: 'blue' }],
    ['look_m5_green_1796273199060.jpg', 'look-m5-hero.png', { mode: 'green' }],
    ['look_b1_green_1796273144452.jpg', 'look-b1-hero.png', { mode: 'green' }],
    ['look_b2_green_jpg_1796273082793.jpg', 'look-b2-walk.png', { mode: 'green' }],
    ['look_b3_blue_1796273371530.jpg', 'look-b3-hero.png', { mode: 'blue' }],
    ['look_b4_green_1796273282701.jpg', 'look-b4-hero.png', { mode: 'green' }],
    ['look_b5_green_1796273309067.jpg', 'look-b5-hero.png', { mode: 'green' }],
    ['look_g1_green_1796247333034.jpg', 'look-g1-hero.png', { mode: 'green' }],
    ['look_g2_green_1796273116458.jpg', 'look-g2-hero.png', { mode: 'green' }],
    ['look_g3_green_1796273172055.jpg', 'look-g3-hero.png', { mode: 'green', cleanFloorSeam: true }],
    ['look_g4_blue_1796273398869.jpg', 'look-g4-hero.png', { mode: 'blue' }],
    ['look_g5_green_1796247410892.jpg', 'look-g5-hero.png', { mode: 'green' }],
  ];

  for (const [src, dest, opts] of baseModels) {
    if (opts.mode === 'green') {
      await cutoutChromaKeyGreen(path.join(ARTIFACT_DIR, src), path.join(MODELS_OUT, dest), opts);
    } else if (opts.mode === 'blue') {
      await cutoutChromaKeyBlue(path.join(ARTIFACT_DIR, src), path.join(MODELS_OUT, dest));
    } else {
      await cutoutStudioSmooth(path.join(ARTIFACT_DIR, src), path.join(MODELS_OUT, dest), opts);
    }
  }

  // 5 dedicated product flat-lays (1 look each, zero sharing)
  const pieces = [
    ['cream_blazer_1796219559668.jpg', 'm1-blazer.png'],
    ['suede_loafers_1796219600019.jpg', 'm1-shoes.png'],
    ['bow_tie_1796219573702.jpg', 'm2-bowtie.png'],
    ['patent_oxfords_1796219610169.jpg', 'm2-shoes.png'],
    ['white_sneakers_1796219629954.jpg', 'm4-sneakers.png'],
  ];
  for (const [src, dest] of pieces) {
    await copySquarePiece(src, dest);
  }

  // Standalone chroma-key 2x2 product packshot sheets -> transparent 320x320 PNGs
  const packshotSheets = [
    ['packshots_green_01_1796276437552.jpg', 'green', {
      TL: 'm1-trousers.png',
      TR: 'm1-shirt.png',
      BL: 'm1-folio.png',
      BR: 'g4-shoes.png',
    }],
    ['packshots_blue_01_1796276536058.jpg', 'blue', {
      TL: 'g4-dress.png',
      TR: 'g4-bow.png',
      BL: 'm4-overshirt.png',
      BR: 'b3-cardigan.png',
    }],
    ['packshots_green_02_1796276648623.jpg', 'green', {
      TL: 'm2-jacket.png',
      TR: 'm2-trousers.png',
      BL: 'm2-shirt.png',
      BR: 'm4-tee.png',
    }],
  ];
  for (const [src, mode, map] of packshotSheets) {
    await sliceChromaPackshotGrid(src, mode, map);
  }

  const crops = [
    // Men 3 (Camel cashmere overcoat & charcoal knit)
    [path.join(MODELS_OUT, 'look-m3-hero.png'), 'm3-coat.png', { x: 0.12, y: 0.24, w: 0.76, h: 0.42 }],
    [path.join(MODELS_OUT, 'look-m3-hero.png'), 'm3-knit.png', { x: 0.34, y: 0.15, w: 0.32, h: 0.16 }],
    [path.join(MODELS_OUT, 'look-m3-hero.png'), 'm3-trousers.png', { x: 0.20, y: 0.58, w: 0.60, h: 0.30 }],
    [path.join(MODELS_OUT, 'look-m3-hero.png'), 'm3-boots.png', { x: 0.22, y: 0.80, w: 0.56, h: 0.19 }],
    // Men 4 (Olive suede safari overshirt & stone trousers)
    [path.join(MODELS_OUT, 'look-m4-hero.png'), 'm4-trousers.png', { x: 0.18, y: 0.54, w: 0.64, h: 0.34 }],
    // Men 5 (Sand mandarin-collar linen tunic & espresso trousers)
    [path.join(MODELS_OUT, 'look-m5-hero.png'), 'm5-tunic.png', { x: 0.14, y: 0.18, w: 0.72, h: 0.34 }],
    [path.join(MODELS_OUT, 'look-m5-hero.png'), 'm5-trousers.png', { x: 0.18, y: 0.50, w: 0.64, h: 0.36 }],
    [path.join(MODELS_OUT, 'look-m5-hero.png'), 'm5-shoes.png', { x: 0.16, y: 0.82, w: 0.68, h: 0.17 }],
    // Boys 1 (Navy crested blazer & ivory chinos)
    [path.join(MODELS_OUT, 'look-b1-hero.png'), 'junior-navy-blazer.png', { x: 0.20, y: 0.20, w: 0.60, h: 0.36 }],
    [path.join(MODELS_OUT, 'look-b1-hero.png'), 'b1-shirt.png', { x: 0.32, y: 0.22, w: 0.36, h: 0.20 }],
    [path.join(MODELS_OUT, 'look-b1-hero.png'), 'ivory-chinos.png', { x: 0.18, y: 0.55, w: 0.62, h: 0.34 }],
    [path.join(MODELS_OUT, 'look-b1-hero.png'), 'b1-shoes.png', { x: 0.18, y: 0.82, w: 0.64, h: 0.17 }],
    // Boys 2 (Ivory linen celebration set)
    [path.join(MODELS_OUT, 'look-b2-walk.png'), 'ivory-linen-shirt.png', { x: 0.22, y: 0.20, w: 0.56, h: 0.26 }],
    [path.join(MODELS_OUT, 'look-b2-walk.png'), 'sand-linen-trousers.png', { x: 0.18, y: 0.48, w: 0.64, h: 0.38 }],
    [path.join(MODELS_OUT, 'look-b2-walk.png'), 'woven-belt.png', { x: 0.26, y: 0.42, w: 0.46, h: 0.12 }],
    [path.join(MODELS_OUT, 'look-b2-walk.png'), 'b2-shoes.png', { x: 0.18, y: 0.82, w: 0.64, h: 0.17 }],
    // Boys 3 (Sage cable-knit cardigan & biscuit chinos)
    [path.join(MODELS_OUT, 'look-b3-hero.png'), 'b3-shirt.png', { x: 0.32, y: 0.18, w: 0.36, h: 0.20 }],
    [path.join(MODELS_OUT, 'look-b3-hero.png'), 'b3-chinos.png', { x: 0.18, y: 0.54, w: 0.64, h: 0.32 }],
    [path.join(MODELS_OUT, 'look-b3-hero.png'), 'b3-shoes.png', { x: 0.16, y: 0.82, w: 0.68, h: 0.17 }],
    // Boys 4 (Burgundy velvet junior dinner tuxedo)
    [path.join(MODELS_OUT, 'look-b4-hero.png'), 'b4-jacket.png', { x: 0.14, y: 0.22, w: 0.72, h: 0.34 }],
    [path.join(MODELS_OUT, 'look-b4-hero.png'), 'b4-trousers.png', { x: 0.18, y: 0.54, w: 0.64, h: 0.32 }],
    [path.join(MODELS_OUT, 'look-b4-hero.png'), 'b4-bowtie.png', { x: 0.34, y: 0.18, w: 0.32, h: 0.14 }],
    [path.join(MODELS_OUT, 'look-b4-hero.png'), 'b4-shoes.png', { x: 0.16, y: 0.82, w: 0.68, h: 0.17 }],
    // Boys 5 (Camel suede bomber & charcoal twill set)
    [path.join(MODELS_OUT, 'look-b5-hero.png'), 'b5-bomber.png', { x: 0.14, y: 0.22, w: 0.72, h: 0.34 }],
    [path.join(MODELS_OUT, 'look-b5-hero.png'), 'b5-henley.png', { x: 0.32, y: 0.20, w: 0.36, h: 0.22 }],
    [path.join(MODELS_OUT, 'look-b5-hero.png'), 'b5-trousers.png', { x: 0.18, y: 0.54, w: 0.64, h: 0.32 }],
    [path.join(MODELS_OUT, 'look-b5-hero.png'), 'b5-shoes.png', { x: 0.16, y: 0.82, w: 0.68, h: 0.17 }],
    // Girls 1 (Ivory embroidered tulle occasion dress)
    [path.join(MODELS_OUT, 'look-g1-hero.png'), 'ivory-tulle-dress.png', { x: 0.14, y: 0.30, w: 0.72, h: 0.46 }],
    [path.join(MODELS_OUT, 'look-g1-hero.png'), 'pearl-headband.png', { x: 0.26, y: 0.02, w: 0.48, h: 0.18 }],
    [path.join(MODELS_OUT, 'look-g1-hero.png'), 'g1-sash.png', { x: 0.26, y: 0.38, w: 0.48, h: 0.14 }],
    [path.join(MODELS_OUT, 'look-g1-hero.png'), 'champagne-flats.png', { x: 0.08, y: 0.82, w: 0.84, h: 0.17 }],
    // Girls 2 (Blush pleated party dress)
    [path.join(MODELS_OUT, 'look-g2-hero.png'), 'blush-pleated-dress.png', { x: 0.18, y: 0.26, w: 0.64, h: 0.42 }],
    [path.join(MODELS_OUT, 'look-g2-hero.png'), 'cream-cardigan.png', { x: 0.12, y: 0.22, w: 0.76, h: 0.32 }],
    [path.join(MODELS_OUT, 'look-g2-hero.png'), 'rosegold-maryjanes.png', { x: 0.08, y: 0.82, w: 0.84, h: 0.17 }],
    // Girls 3 (Oatmeal classic trench & plaid skirt)
    [path.join(MODELS_OUT, 'look-g3-hero.png'), 'oatmeal-trench.png', { x: 0.14, y: 0.20, w: 0.72, h: 0.42 }],
    [path.join(MODELS_OUT, 'look-g3-hero.png'), 'g3-knit.png', { x: 0.32, y: 0.18, w: 0.36, h: 0.18 }],
    [path.join(MODELS_OUT, 'look-g3-hero.png'), 'plaid-skirt.png', { x: 0.18, y: 0.58, w: 0.64, h: 0.16 }],
    [path.join(MODELS_OUT, 'look-g3-hero.png'), 'brown-loafers.png', { x: 0.20, y: 0.82, w: 0.60, h: 0.17 }],
    // Girls 5 (Powder-blue bouclé tweed jacket & ivory culottes)
    [path.join(MODELS_OUT, 'look-g5-hero.png'), 'g5-jacket.png', { x: 0.14, y: 0.20, w: 0.72, h: 0.30 }],
    [path.join(MODELS_OUT, 'look-g5-hero.png'), 'g5-blouse.png', { x: 0.32, y: 0.18, w: 0.36, h: 0.16 }],
    [path.join(MODELS_OUT, 'look-g5-hero.png'), 'g5-culottes.png', { x: 0.16, y: 0.50, w: 0.68, h: 0.34 }],
    [path.join(MODELS_OUT, 'look-g5-hero.png'), 'g5-bag.png', { x: 0.12, y: 0.44, w: 0.42, h: 0.22 }],
    [path.join(MODELS_OUT, 'look-g5-hero.png'), 'g5-shoes.png', { x: 0.16, y: 0.82, w: 0.68, h: 0.17 }],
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
