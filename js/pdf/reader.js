import * as pdfjs from '../../vendor/pdfjs/pdf.min.mjs';
import { IMAGE, LOST_MINUS, PDF, PDF_LAYOUT } from '../config/constants.js';
import { boxHeight, boxWidth } from './geometry.js';
import { formulaMarkup } from '../services/markup.js';
import { readShapes } from './shapes.js';

pdfjs.GlobalWorkerOptions.workerSrc = PDF.WORKER_URL;

const RGBA_CHANNELS = 4;
const FINGERPRINT_SHADES = 64;
const FINGERPRINT_LENGTH = 24;
const HEX = 16;
const BYTE = 256;
/** PDF.js names objects used on several pages with this prefix. */
const SHARED_OBJECT_PREFIX = 'g_';

/** Returns the PDF.js loading task; destroy() it to free the worker. */
export function openPdf(data) {
  return pdfjs.getDocument({
    data,
    cMapUrl: PDF.CMAP_URL,
    cMapPacked: true,
    standardFontDataUrl: PDF.FONTS_URL,
    wasmUrl: PDF.WASM_URL,
    iccUrl: PDF.ICC_URL,
  });
}

/** Reads a page as positioned words and shapes, in points measured from the top left. */
export async function readPage(page) {
  const viewport = page.getViewport({ scale: 1 });
  const [{ items }, operators] = await Promise.all([page.getTextContent(), page.getOperatorList()]);
  const shapes = readShapes(operators, viewport.transform);
  const images = await copyEmbeddedImages(page, shapes);
  const minuses = findLostMinuses(items, viewport);
  return {
    height: viewport.height,
    words: readWords(items, viewport),
    shapes,
    crop: (box, source) => cropPage(page, box, images.get(source), minuses),
  };
}

function readWords(items, viewport) {
  const filled = items.filter((item) => item.str?.trim());
  const spaced = filled.filter((item) => /\S\s+\S/.test(item.str)).length;
  const hasOneWordPerItem = spaced <= filled.length * PDF_LAYOUT.MAX_SPACED_FRAGMENTS;
  const words = filled.map((item) => {
    const text = item.str.trim();
    return {
      text: hasOneWordPerItem ? text.replace(/\s/g, '') : text,
      ...placeWord(item, viewport),
      size: item.height,
    };
  });
  return words.map((word) => {
    const base = words.find((other) => isExponentOf(word, other));
    if (!base) return word;
    const { y, top, bottom } = base;
    return { ...word, y, top, bottom, markup: formulaMarkup(`^{${word.text}}`) };
  });
}

/** Exponents in plain text, such as "cm" followed by a small raised "3". */
function isExponentOf(word, base) {
  const rise = base.y - word.y;
  return (
    word.size < base.size &&
    /^\d+$/.test(word.text) &&
    rise > PDF_LAYOUT.EXPONENT_RISE.MIN &&
    rise < PDF_LAYOUT.EXPONENT_RISE.MAX &&
    Math.abs(word.x - base.right) <= PDF_LAYOUT.EXPONENT_GAP
  );
}

/** Axis labels can be vertical or slanted; those get the box around the turned text. */
function placeWord({ transform, width }, viewport) {
  const [x, y] = viewport.convertToViewportPoint(transform[4], transform[5]);
  const { TEXT_ASCENT, TEXT_DESCENT } = PDF_LAYOUT;
  const angle = Math.atan2(transform[1], transform[0]);
  if (Math.abs(angle) < PDF_LAYOUT.MIN_TEXT_ANGLE) {
    return { x, y, right: x + width, top: y - TEXT_ASCENT, bottom: y + TEXT_DESCENT };
  }
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const corners = [0, width].flatMap((along) =>
    [TEXT_ASCENT, -TEXT_DESCENT].map((up) => ({
      x: x + along * cos - up * sin,
      y: y - along * sin - up * cos,
    })),
  );
  const xs = corners.map((corner) => corner.x);
  const ys = corners.map((corner) => corner.y);
  const bottom = Math.max(...ys);
  return { x: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom, y: bottom };
}

/** Boxes of the minus signs that are in the text but that the PDF's font can't draw. */
function findLostMinuses(items, viewport) {
  return items
    .filter((item) => LOST_MINUS.PATTERN.test(item.str))
    .map(({ transform, height }) => {
      const [x, y] = viewport.convertToViewportPoint(transform[4], transform[5]);
      return {
        x0: x + LOST_MINUS.LEFT * height,
        x1: x + LOST_MINUS.RIGHT * height,
        y0: y - LOST_MINUS.TOP * height,
        y1: y - LOST_MINUS.BOTTOM * height,
      };
    });
}

async function cropPage(page, box, original, minuses) {
  const padding = PDF_LAYOUT.CROP_PADDING;
  const scale = PDF.RENDER_SCALE;
  const width = boxWidth(box) + padding * 2;
  const height = boxHeight(box) + padding * 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const viewport = page.getViewport({
    scale,
    offsetX: (padding - box.x0) * scale,
    offsetY: (padding - box.y0) * scale,
  });
  await page.render({ canvas, viewport }).promise;
  const context = canvas.getContext('2d');
  context.fillStyle = LOST_MINUS.COLOR;
  for (const minus of minuses) {
    const x = (minus.x0 - box.x0 + padding) * scale;
    const y = (minus.y0 - box.y0 + padding) * scale;
    context.fillRect(x, y, boxWidth(minus) * scale, boxHeight(minus) * scale);
  }

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, IMAGE.MIME, IMAGE.QUALITY);
  });
  if (!blob) throw new Error('The browser could not create an image.');
  return {
    blob,
    width: Math.round(width * PDF.CSS_PX_PER_POINT),
    height: Math.round(height * PDF.CSS_PX_PER_POINT),
    fingerprint: await fingerprint(original ?? canvas),
  };
}

/**
 * Copies the page's original bitmaps, which are identical wherever they are placed.
 * Must run before any rendering: PDF.js frees large bitmaps once it has drawn them.
 */
async function copyEmbeddedImages(page, shapes) {
  const copies = new Map();
  for (const { source } of shapes) {
    if (typeof source !== 'string' || copies.has(source)) continue;
    const copy = await drawEmbeddedImage(page, source);
    if (copy) copies.set(source, copy);
  }
  return copies;
}

async function drawEmbeddedImage(page, source) {
  const store = source.startsWith(SHARED_OBJECT_PREFIX) ? page.commonObjs : page.objs;
  const image = await new Promise((resolve) => {
    store.get(source, resolve);
  });
  const bitmap = image?.bitmap;
  if (!bitmap?.width || !bitmap.height) return null;
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext('2d').drawImage(bitmap, 0, 0);
  return canvas;
}

/** Identifies an image by its look, so the same formula is recognized in another PDF. */
async function fingerprint(canvas) {
  const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  const size = [canvas.width % BYTE, canvas.height % BYTE];
  const shades = new Uint8Array(data.length / RGBA_CHANNELS + size.length);
  shades.set(size);
  for (let i = 0; i < data.length; i += RGBA_CHANNELS) {
    // Opacity matters as much as color: many formula images are black on transparent.
    const darkness = (BYTE - 1 - data[i + 1]) * (data[i + RGBA_CHANNELS - 1] / (BYTE - 1));
    shades[i / RGBA_CHANNELS + size.length] = Math.round(darkness / FINGERPRINT_SHADES);
  }
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', shades));
  const hex = Array.from(digest, (byte) => byte.toString(HEX).padStart(2, '0')).join('');
  return hex.slice(0, FINGERPRINT_LENGTH);
}
