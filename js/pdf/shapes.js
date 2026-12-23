import { OPS, Util } from '../../vendor/pdfjs/pdf.min.mjs';
import { PDF, PDF_LAYOUT } from '../config/constants.js';
import { GLYPH_MATCH } from '../config/math-symbols.js';
import { boxHeight, boxWidth } from './geometry.js';

export const SHAPE = { GLYPH: 'glyph', RULE: 'rule', DRAWING: 'drawing', IMAGE: 'image' };

/** Path command codes used by PDF.js, with how many numbers follow each. */
const PATH_ARGUMENTS = [2, 2, 6, 4, 0];
const PATH_METHODS = ['moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'closePath'];
const SAME_BOX = 0.05;

const FILL_OPS = new Set([OPS.fill, OPS.eoFill]);
const STROKE_OPS = new Set([OPS.stroke, OPS.closeStroke]);
const FILL_STROKE_OPS = new Set([
  OPS.fillStroke, OPS.eoFillStroke, OPS.closeFillStroke, OPS.closeEOFillStroke,
]);
const IMAGE_OPS = new Set([
  OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintImageMaskXObject,
]);

/**
 * Lists everything drawn on the page that isn't text.
 * Formula characters are outlines that are filled and then stroked with a pen that is
 * one font unit wide, so the pen width reveals the exact font size.
 */
export function readShapes({ fnArray, argsArray }, baseTransform) {
  const shapes = [];
  const stack = [];
  let state = { matrix: baseTransform, lineWidth: 1, fill: '', clip: null };
  // A clip command applies to the path that follows it.
  let isClipPending = false;

  fnArray.forEach((op, index) => {
    const args = argsArray[index];
    if (op === OPS.save) stack.push(state);
    else if (op === OPS.restore) state = stack.pop() ?? state;
    else if (op === OPS.transform) {
      state = { ...state, matrix: Util.transform(state.matrix, args) };
    } else if (op === OPS.paintFormXObjectBegin) {
      stack.push(state);
      if (args[0]) state = { ...state, matrix: Util.transform(state.matrix, args[0]) };
    } else if (op === OPS.paintFormXObjectEnd) state = stack.pop() ?? state;
    else if (op === OPS.setLineWidth) state = { ...state, lineWidth: args[0] };
    else if (op === OPS.setFillRGBColor) state = { ...state, fill: args[0] };
    else if (IMAGE_OPS.has(op)) {
      const corners = [[0, 0], [1, 0], [0, 1], [1, 1]];
      shapes.push({
        kind: SHAPE.IMAGE,
        box: boxAround(corners.map((p) => apply(state.matrix, p))),
        source: args[0],
      });
    } else if (op === OPS.clip || op === OPS.eoClip) isClipPending = true;
    else if (op === OPS.constructPath) {
      addPath(shapes, args, state);
      if (isClipPending) state = { ...state, clip: readClip(args, state) };
      isClipPending = false;
    }
  });

  // An outline that was never stroked isn't a formula character.
  return shapes.map(({ isFilled, ...shape }) => shape);
}

function addPath(shapes, [paintOp, [data]], state) {
  const isFill = FILL_OPS.has(paintOp);
  const isStroke = STROKE_OPS.has(paintOp);
  const isBoth = FILL_STROKE_OPS.has(paintOp);
  if (!data || !(isFill || isStroke || isBoth)) return;

  const path = readPath(data, state.matrix);
  if (path.points.length === 0) return;
  const box = boxAround(path.points);
  const { matrix } = state;
  const lineWidth = state.lineWidth * Math.sqrt(Math.abs(matrix[0] * matrix[3] - matrix[1] * matrix[2]));
  const scale = lineWidth * GLYPH_MATCH.UNITS_PER_EM;

  // Curves often run past the edge of their graph; only the visible part counts.
  const visibleBox = intersect(box, state.clip);
  if (!visibleBox) return;

  const previous = shapes.at(-1);
  const isOutline = isStroke && previous?.isFilled && isSameBox(previous.box, visibleBox);
  // Stretching an overline to its width also stretches its pen, so its "font size" is too big.
  const isStretched = boxHeight(box) * GLYPH_MATCH.UNITS_PER_EM < GLYPH_MATCH.MIN_HEIGHT * scale;
  const isLetterSize = scale <= PDF_LAYOUT.MAX_FONT_SIZE && !isStretched;
  if (isOutline && isLetterSize) {
    // Letters at the page margin are slightly clipped, but their full shape is needed.
    Object.assign(previous, { kind: SHAPE.GLYPH, box, scale, isFilled: false });
    return;
  }
  if (isBoth && isLetterSize) {
    shapes.push({ kind: SHAPE.GLYPH, box, scale, commands: path.commands });
    return;
  }
  if (isFill && state.fill === PDF.WHITE) return;
  if ((isOutline || isBoth) && boxHeight(visibleBox) <= PDF_LAYOUT.RULE_THICKNESS) {
    if (isOutline) shapes.pop();
    shapes.push({ kind: SHAPE.RULE, box: visibleBox, isOverline: isStretched });
    return;
  }

  const isRule =
    path.commands.every(([method]) => method !== 'bezierCurveTo' && method !== 'quadraticCurveTo') &&
    Math.min(boxWidth(visibleBox), boxHeight(visibleBox)) <= PDF_LAYOUT.RULE_THICKNESS;
  shapes.push({
    kind: isRule ? SHAPE.RULE : SHAPE.DRAWING,
    box: visibleBox,
    commands: path.commands,
    isFilled: isFill,
  });
}

function readClip([, [data]], { matrix, clip }) {
  const { points } = data ? readPath(data, matrix) : { points: [] };
  return points.length > 0 ? intersect(boxAround(points), clip) : clip;
}

/** The visible part of a box; null when nothing of it shows. */
function intersect(box, clip) {
  if (!clip) return box;
  const visible = {
    x0: Math.max(box.x0, clip.x0),
    y0: Math.max(box.y0, clip.y0),
    x1: Math.min(box.x1, clip.x1),
    y1: Math.min(box.y1, clip.y1),
  };
  return visible.x0 <= visible.x1 && visible.y0 <= visible.y1 ? visible : null;
}

function readPath(data, matrix) {
  const commands = [];
  const points = [];
  for (let i = 0; i < data.length; ) {
    const code = data[i];
    const count = PATH_ARGUMENTS[code];
    if (count === undefined) break;
    const values = [];
    for (let j = i + 1; j <= i + count; j += 2) {
      const point = apply(matrix, [data[j], data[j + 1]]);
      points.push(point);
      values.push(...point);
    }
    commands.push([PATH_METHODS[code], ...values]);
    i += count + 1;
  }
  return { commands, points };
}

const apply = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

const boxAround = (points) => {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
};

const isSameBox = (a, b) => Object.keys(a).every((key) => Math.abs(a[key] - b[key]) < SAME_BOX);
