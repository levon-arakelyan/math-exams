import { GLYPH_MATCH, MATH_FONTS } from '../config/math-symbols.js';
import { boxHeight, boxWidth } from './geometry.js';

const {
  UNITS_PER_EM, MEASURE_SIZE, SIZE_TOLERANCE, SIZE_PENALTY, TALL_HEIGHT, RASTER_SIZE, MAX_DIFFERENCE,
} = GLYPH_MATCH;
const CHANNELS = 4;
const MAX_ALPHA = 255;

const canvas = new OffscreenCanvas(RASTER_SIZE, RASTER_SIZE);
const context = canvas.getContext('2d', { willReadFrequently: true });
const measureCanvas = new OffscreenCanvas(1, 1);
const measureContext = measureCanvas.getContext('2d', { willReadFrequently: true });

/** Draws a shape stretched over the whole canvas and returns its coverage per pixel. */
function rasterize(left, top, width, height, draw) {
  context.resetTransform();
  context.clearRect(0, 0, RASTER_SIZE, RASTER_SIZE);
  context.scale(RASTER_SIZE / width, RASTER_SIZE / height);
  context.translate(-left, -top);
  draw();
  const { data } = context.getImageData(0, 0, RASTER_SIZE, RASTER_SIZE);
  return Float32Array.from({ length: data.length / CHANNELS }, (_, i) =>
    data[i * CHANNELS + CHANNELS - 1] / MAX_ALPHA,
  );
}

let references = null;

/** Loads KaTeX's fonts and draws every known symbol once, as the shapes to compare with. */
export function prepareGlyphMatcher() {
  references ??= Promise.all(MATH_FONTS.map(loadFont)).then((fonts) => fonts.flat());
  return references;
}

async function loadFont({ css, style = 'normal', isTall = false, symbols }) {
  const font = `${style} ${UNITS_PER_EM}px ${css}`;
  const faces = await document.fonts.load(font);
  if (faces.length === 0) throw new Error(`Font ${css} is missing.`);
  return symbols.map(([character, tex, role, size, maxDifference = MAX_DIFFERENCE]) => {
    const { left, top, width, height } = measureInk(character, `${style} ${MEASURE_SIZE}px ${css}`);
    const raster = rasterize(left, top, width, height, () => {
      context.font = font;
      context.fillText(character, 0, 0);
    });
    return {
      tex,
      role,
      isTall,
      raster,
      maxDifference,
      width: size?.[0] ?? width,
      height: size?.[1] ?? height,
      descent: top + height,
    };
  });
}

/**
 * Exact glyph bounds in font units, relative to the baseline start.
 * Counts pixels because measureText() rounds to 1/64 em, which is too coarse here.
 */
function measureInk(character, font) {
  measureContext.font = font;
  const metrics = measureContext.measureText(character);
  const originX = Math.ceil(metrics.actualBoundingBoxLeft) + 1;
  const originY = Math.ceil(metrics.actualBoundingBoxAscent) + 1;
  measureCanvas.width = originX + Math.ceil(metrics.actualBoundingBoxRight) + 1;
  measureCanvas.height = originY + Math.ceil(metrics.actualBoundingBoxDescent) + 1;
  measureContext.font = font; // Resizing a canvas resets its state.
  measureContext.fillText(character, originX, originY);

  const { width, height } = measureCanvas;
  const { data } = measureContext.getImageData(0, 0, width, height);
  const ink = { x0: width, y0: height, x1: 0, y1: 0 };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * CHANNELS + CHANNELS - 1] * 2 < MAX_ALPHA) continue;
      ink.x0 = Math.min(ink.x0, x);
      ink.x1 = Math.max(ink.x1, x + 1);
      ink.y0 = Math.min(ink.y0, y);
      ink.y1 = y + 1;
    }
  }
  const unit = UNITS_PER_EM / MEASURE_SIZE;
  return {
    left: (ink.x0 - originX) * unit,
    top: (ink.y0 - originY) * unit,
    width: boxWidth(ink) * unit,
    height: boxHeight(ink) * unit,
  };
}

/** Finds the symbol a glyph outline stands for, or null if none is close enough. */
export async function matchGlyph({ box, scale, commands }) {
  const width = (boxWidth(box) / scale) * UNITS_PER_EM;
  const height = (boxHeight(box) / scale) * UNITS_PER_EM;
  const sizeError = (reference) =>
    reference.isTall
      ? 0
      : Math.max(Math.abs(reference.width - width), Math.abs(reference.height - height));
  const candidates = (await prepareGlyphMatcher()).filter((reference) =>
    height > TALL_HEIGHT ? reference.isTall : !reference.isTall && sizeError(reference) <= SIZE_TOLERANCE,
  );
  if (candidates.length === 0) return null;

  const raster = rasterize(box.x0, box.y0, boxWidth(box), boxHeight(box), () => {
    context.beginPath();
    commands.forEach(([method, ...values]) => context[method](...values));
    context.fill();
  });
  let best = null;
  for (const reference of candidates) {
    const total = raster.reduce((sum, value, i) => sum + Math.abs(value - reference.raster[i]), 0);
    const difference = total / raster.length;
    const score = difference + sizeError(reference) * SIZE_PENALTY;
    if (!best || score < best.score) best = { reference, difference, score };
  }
  if (best.difference > best.reference.maxDifference) return null;

  const { tex, role, isTall, descent } = best.reference;
  return { tex, role, isTall, box, scale, difference: best.difference, baseline: box.y1 - (descent / UNITS_PER_EM) * scale };
}
