import { PART_NAMES, PDF_LABELS, PDF_LAYOUT } from '../config/constants.js';
import { FORMULA_LAYOUT, GLYPH_MATCH } from '../config/math-symbols.js';
import {
  formulaMarkup,
  MERGED_CELL,
  pendingMarkup,
  pictureMarkup,
  tableMarkup,
} from '../services/markup.js';
import { decodeFormula, hasLines, isRootLine } from './formula-decoder.js';
import {
  boxHeight, boxWidth, centerX, centerY, cluster, containsPoint, distanceTo, gapX, gapY, isNear,
  unionBox,
} from './geometry.js';
import { matchGlyph } from './glyph-matcher.js';
import { addFormulasToLines, findOptionOf, groupIntoLines, renderInline } from './layout.js';
import { SHAPE } from './shapes.js';

const wordBox = (word) => ({ x0: word.x, y0: word.top, x1: word.right, y1: word.bottom });
const isOptionLetter = ({ compact }) => PDF_LABELS.BARE_OPTION.test(compact);
const isOnLine = ({ baseline }, { y }) => Math.abs(baseline - y) <= PDF_LAYOUT.BASELINE_TOLERANCE;
const isHorizontal = ({ box }) => boxWidth(box) >= boxHeight(box);

const isStretchedLine = ({ tex, box, scale }) =>
  !tex &&
  boxHeight(box) * GLYPH_MATCH.UNITS_PER_EM < GLYPH_MATCH.LINE_HEIGHT * scale &&
  boxWidth(box) * GLYPH_MATCH.UNITS_PER_EM > GLYPH_MATCH.LINE_WIDTH * scale;

/**
 * Sorts a page into text lines (with formulas in place) and blocks (tables and pictures).
 * `addPart(type, box, source)` registers something that has to be cropped and returns its name.
 */
export async function analyzePage({ words, shapes }, addPart) {
  const textLines = groupIntoLines(words);
  const heading = textLines.find(({ compact }) => compact === PDF_LABELS.QUESTION);
  const contentTop = heading?.y ?? 0;
  const margin = Math.min(...textLines.map((line) => line.x));

  const content = shapes.filter(({ box }) => box.y0 >= contentTop);
  const ofKind = (kind) => content.filter((shape) => shape.kind === kind);
  const glyphs = await Promise.all(
    ofKind(SHAPE.GLYPH).map(async (shape) => (await matchGlyph(shape)) ?? shape),
  );
  const symbols = glyphs.filter((glyph) => !isStretchedLine(glyph));
  let rules = [
    ...ofKind(SHAPE.RULE),
    ...glyphs.filter(isStretchedLine).map(({ box }) => ({ kind: SHAPE.RULE, box })),
  ];

  // A line of body text can start with a formula, which isn't part of its words.
  const lineStart = (line) =>
    Math.min(line.x, ...symbols.filter((symbol) => isOnLine(symbol, line)).map(({ box }) => box.x0));
  const isBodyLine = (line) => lineStart(line) <= margin + PDF_LAYOUT.MARGIN_TOLERANCE;
  const bodyLines = textLines.filter((line) => line.y > contentTop && isBodyLine(line));
  // The line over the name of a segment belongs to its text, however close a picture is.
  const isOverline = (rule) =>
    isHorizontal(rule) &&
    symbols.some(
      (symbol) =>
        gapX(symbol.box, rule.box) < 0 &&
        symbol.box.y0 >= rule.box.y1 &&
        gapY(symbol.box, rule.box) <= PDF_LAYOUT.OVERLINE_GAP &&
        bodyLines.some((line) => isOnLine(symbol, line)),
    );
  const pictures = findPictures({
    bodyLines,
    drawings: ofKind(SHAPE.DRAWING),
    images: ofKind(SHAPE.IMAGE),
    rules: rules.filter((rule) => !isOverline(rule)),
    labels: symbols,
    words: textLines
      .filter((line) => line.y > contentTop && !isBodyLine(line))
      .flatMap((line) => line.words),
  });
  const inPicture = (box) =>
    pictures.some((picture) => containsPoint(picture, centerX(box), centerY(box)));
  rules = rules.filter(({ box }) => !inPicture(box));

  const tables = findTables(rules);
  rules = rules.filter((rule) => !tables.some((table) => table.rules.includes(rule)));

  const freeWords = words.filter((word) => word.y <= contentTop || !inPicture(wordBox(word)));
  const { underlines, bars } = splitUnderlines(rules, freeWords);
  const flowWords = freeWords.map((word) => ({
    ...word,
    isUnderlined: underlines.some(({ box }) => isUnderlineOf(box, word)),
  }));

  const formulas = findFormulas(
    [
      ...symbols.filter(({ box }) => !inPicture(box)),
      ...bars,
      ...ofKind(SHAPE.IMAGE).filter(({ box }) => !inPicture(box)),
    ],
    flowWords,
    textLines,
  ).map((formula) => toFormulaWord(formula, addPart));

  const inTable = (word) =>
    tables.some(({ box }) => containsPoint(box, (word.x + word.right) / 2, (word.top + word.bottom) / 2));
  const lines = addFormulasToLines(
    groupIntoLines(flowWords.filter((word) => !inTable(word))),
    formulas.filter((formula) => !inTable(formula)),
  );
  const toBlock = (box, markup) => ({ y: box.y1, top: box.y0, bottom: box.y1, markup });
  return {
    lines,
    blocks: [
      ...tables.map((table) =>
        toBlock(table.box, renderTable(table, [...flowWords, ...formulas].filter(inTable))),
      ),
      ...pictures.map((box) => toBlock(box, pictureMarkup(addPart(PART_NAMES.FIGURE, box)))),
    ],
  };
}

/** Graphs and diagrams: free-form drawings and tall images, with the labels around them. */
function findPictures({ bodyLines, drawings, images, rules, labels, words }) {
  const isSeed = (shape) =>
    drawings.includes(shape) || boxHeight(shape.box) > PDF_LAYOUT.MAX_FORMULA_HEIGHT;
  const seeds = [...drawings, ...images.filter(isSeed)];
  if (seeds.length === 0) return [];
  const groups = cluster([...seeds, ...rules], (a, b) => isNear(a.box, b.box, PDF_LAYOUT.PICTURE_JOIN));
  // Formulas inside body text are not labels, however close the picture is.
  const isInBody = (box) =>
    bodyLines.some((line) => !isOptionLetter(line) && centerY(box) > line.top && centerY(box) < line.bottom);
  const labelBoxes = [
    ...labels.map(({ box }) => box).filter((box) => !isInBody(box)),
    ...words.map(wordBox),
  ];
  const pieces = groups
    .filter((group) => group.some((shape) => seeds.includes(shape)))
    .map((group) => unionBox(group.map(({ box }) => box)));
  const cores = joinPieces(pieces, bodyLines);
  // Graphs can be stacked so closely that the labels of one are within reach of the other.
  const closestCore = (box) =>
    cores.reduce((best, core) => (distanceTo(core, box) < distanceTo(best, box) ? core : best));
  return cores.map((core) =>
    addLabels(core, labelBoxes.filter((box) => closestCore(box) === core)),
  );
}

/** Labels can be stacked (numbers, then the axis title), so each one found extends the search. */
function addLabels(picture, labelBoxes) {
  const near = labelBoxes.filter((box) => isNear(box, picture, PDF_LAYOUT.PICTURE_LABEL_GAP));
  const extended = unionBox([picture, ...near]);
  const hasGrown = Object.keys(picture).some((key) => extended[key] !== picture[key]);
  return hasGrown ? addLabels(extended, labelBoxes) : picture;
}

/**
 * One chart can consist of distant pieces (box plots above a number line), so pieces with no
 * body text between them are joined. Bare option letters separate the graphs of the options.
 */
function joinPieces(pieces, bodyLines) {
  const optionLines = bodyLines.filter(isOptionLetter);
  const textLines = bodyLines.filter((line) => !isOptionLetter(line));
  const groups = new Map();
  pieces.forEach((piece, index) => {
    const isInText = textLines.some(({ y }) => y > piece.y0 && y < piece.y1);
    const linesAbove = textLines.filter(({ y }) => y < centerY(piece)).length;
    const option = findOptionOf(piece, optionLines, pieces);
    const key = isInText ? `alone ${index}` : `${linesAbove} ${optionLines.indexOf(option)}`;
    groups.set(key, [...(groups.get(key) ?? []), piece]);
  });
  return [...groups.values()].map(unionBox);
}

/** A table is a set of touching rules with at least two lines in each direction. */
function findTables(rules) {
  return cluster(rules, (a, b) => isNear(a.box, b.box, PDF_LAYOUT.RULE_JOIN))
    .map((group) => {
      const positions = (members, center) =>
        members
          .map(({ box }) => center(box))
          .sort((a, b) => a - b)
          .filter((value, i, all) => i === 0 || value - all[i - 1] > PDF_LAYOUT.RULE_THICKNESS);
      return {
        rules: group,
        box: unionBox(group.map(({ box }) => box)),
        columns: positions(group.filter((rule) => !isHorizontal(rule)), centerX),
        rows: positions(group.filter(isHorizontal), centerY),
      };
    })
    .filter(({ columns, rows }) => columns.length >= 2 && rows.length >= 2);
}

function renderTable({ rules, columns, rows }, words) {
  const vertical = rules.filter((rule) => !isHorizontal(rule));
  const hasBorder = (x, y) =>
    vertical.some(
      ({ box }) => Math.abs(centerX(box) - x) <= PDF_LAYOUT.RULE_THICKNESS && box.y0 <= y && box.y1 >= y,
    );
  const horizontal = rules.filter(isHorizontal);
  const hasLineAbove = (x, y) =>
    horizontal.some(
      ({ box }) => Math.abs(centerY(box) - y) <= PDF_LAYOUT.RULE_THICKNESS && box.x0 <= x && box.x1 >= x,
    );
  // A cell without a line above it continues the cell above, as in a header of two rows.
  const startRow = (x, rowIndex) => {
    let row = rowIndex;
    while (row > 0 && !hasLineAbove(x, rows[row])) row -= 1;
    return row;
  };
  const markupRows = rows.slice(1).map((bottom, rowIndex) => {
    const top = rows[rowIndex];
    const cells = [];
    let start = 0;
    for (let end = 1; end < columns.length; end += 1) {
      const isLast = end === columns.length - 1;
      if (!isLast && !hasBorder(columns[end], (top + bottom) / 2)) continue;
      const cell = { x0: columns[start], x1: columns[end], y0: top, y1: bottom };
      const rowOf = startRow(centerX(cell), rowIndex);
      let last = rowIndex;
      while (last + 2 < rows.length && startRow(centerX(cell), last + 1) === rowIndex) last += 1;
      const members = words.filter(
        (word) =>
          rowOf === rowIndex &&
          containsPoint(
            { ...cell, y1: rows[last + 1] },
            (word.x + word.right) / 2,
            (word.top + word.bottom) / 2,
          ),
      );
      cells.push(renderInline(members), ...new Array(end - start - 1).fill(MERGED_CELL));
      start = end;
    }
    return cells;
  });
  return tableMarkup(markupRows);
}

const isUnderlineOf = (rule, word) =>
  gapX(rule, wordBox(word)) < 0 &&
  rule.y0 >= word.y - PDF_LAYOUT.RULE_THICKNESS &&
  rule.y0 - word.y <= PDF_LAYOUT.UNDERLINE_DISTANCE;

function splitUnderlines(rules, words) {
  const isUnderline = (rule) =>
    isHorizontal(rule) && words.some((word) => isUnderlineOf(rule.box, word));
  return {
    underlines: rules.filter(isUnderline),
    bars: rules.filter((rule) => !isUnderline(rule)),
  };
}

/** Groups neighboring symbols, bars, and small images into whole formulas. */
function findFormulas(shapes, words, textLines) {
  const hasWordBetween = (a, b) =>
    words.some((word) => {
      const box = wordBox(word);
      return (
        centerX(box) > Math.min(a.x1, b.x1) &&
        centerX(box) < Math.max(a.x0, b.x0) &&
        gapY(box, a) < 0 &&
        gapY(box, b) < 0
      );
    });
  const isConnected = (a, b) => {
    if (a.kind === SHAPE.IMAGE || b.kind === SHAPE.IMAGE) return false;
    // Bars and unknown marks (such as an arc over letters) belong to what is above or below them.
    // Without this, an unknown mark would be split off and the rest would look complete.
    const isLoose = (shape) => shape.kind === SHAPE.RULE || !shape.tex;
    const isAbove = (shape, other) => centerY(shape.box) < centerY(other.box);
    if ((isLoose(a) || isLoose(b)) && gapX(a.box, b.box) < 0) {
      // What stands above an overline is the previous line of text.
      if ((a.isOverline && !isAbove(a, b)) || (b.isOverline && !isAbove(b, a))) return false;
      return gapY(a.box, b.box) <= PDF_LAYOUT.BAR_REACH;
    }
    const em = Math.max(a.scale ?? 0, b.scale ?? 0);
    return (
      gapX(a.box, b.box) <= em * PDF_LAYOUT.FORMULA_GAP_X &&
      gapY(a.box, b.box) <= PDF_LAYOUT.FORMULA_GAP_Y &&
      !hasWordBetween(a.box, b.box)
    );
  };
  return cluster(shapes, isConnected)
    .flatMap((group) => splitByTextLine(group, textLines))
    .flatMap((group) => cluster(group, isConnected))
    .flatMap((group) => {
      const parts = splitByBaseline(group, textLines);
      return parts.length < 2 ? [group] : parts.flatMap((part) => cluster(part, isConnected));
    });
}

/**
 * Roots and tall brackets also touch the line above or below. Such formulas get split at the
 * text lines their symbols stand on. One that can be read as a whole is only split when each
 * part can be read too: the next line may have been taken for a part of a fraction.
 */
function splitByBaseline(group, textLines) {
  const symbols = group.filter(({ kind }) => kind !== SHAPE.RULE);
  const em = Math.max(...symbols.map(({ scale }) => scale ?? 0));
  const lines = textLines.filter((line) =>
    symbols.some(
      (symbol) => symbol.scale >= em * FORMULA_LAYOUT.SCRIPT_RATIO && isOnLine(symbol, line),
    ),
  );
  if (lines.length < 2) return [group];
  const lineOf = ({ box }) => {
    const distance = ({ y }) => Math.abs(y - PDF_LAYOUT.BAR_ABOVE_BASELINE - centerY(box));
    return lines.reduce((best, line) => (distance(line) < distance(best) ? line : best));
  };
  // The line over a root is far above its text line, so it goes wherever the root sign goes.
  const owner = (shape) =>
    (shape.kind === SHAPE.RULE && symbols.find((symbol) => isRootLine(symbol, shape))) || shape;
  const parts = lines
    .map((line) => group.filter((shape) => lineOf(owner(shape)) === line))
    .filter((part) => part.length > 0);
  const decoded = decodeShapes(group);
  const isReadable = decoded && !hasLines(decoded);
  return isReadable && !parts.every(decodeShapes) ? [group] : parts;
}

/** Returns null when a symbol is unknown or the layout isn't understood. */
function decodeShapes(shapes) {
  const symbols = shapes.filter((shape) => shape.kind !== SHAPE.RULE);
  if (!symbols.every((symbol) => symbol.tex)) return null;
  return decodeFormula(symbols, shapes.filter((shape) => shape.kind === SHAPE.RULE));
}

/** In dense text, fractions on neighboring lines touch each other; this takes them apart. */
function splitByTextLine(group, textLines) {
  const distance = ({ box }, line) =>
    Math.abs(line.y - PDF_LAYOUT.BAR_ABOVE_BASELINE - centerY(box));
  const lines = textLines.filter((line) =>
    group.some(
      (shape) =>
        shape.kind === SHAPE.RULE && distance(shape, line) <= PDF_LAYOUT.BAR_ON_LINE_TOLERANCE,
    ),
  );
  if (lines.length < 2) return [group];
  const closestLine = (shape) =>
    lines.reduce((best, line) => (distance(shape, line) < distance(shape, best) ? line : best));
  return lines
    .map((line) => group.filter((shape) => closestLine(shape) === line))
    .filter((part) => part.length > 0);
}

function toFormulaWord(shapes, addPart) {
  const box = unionBox(shapes.map((shape) => shape.box));
  const decoded = decodeShapes(shapes);
  return {
    x: box.x0,
    right: box.x1,
    top: box.y0,
    bottom: box.y1,
    y: decoded?.baseline ?? centerY(box),
    markup: decoded
      ? formulaMarkup(decoded.tex)
      : pendingMarkup(addPart(PART_NAMES.FORMULA, box, shapes[0].source)),
  };
}
