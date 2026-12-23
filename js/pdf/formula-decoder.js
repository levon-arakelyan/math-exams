import {
  DEGREE_SIGN, FORMULA_LAYOUT as LAYOUT, FUNCTION_NAMES, LINES_ENVIRONMENT, ROLE,
} from '../config/math-symbols.js';
import { boxHeight, boxWidth, centerX, centerY, cluster, gapY, unionBox } from './geometry.js';

/**
 * Rebuilds LaTeX from recognized symbols and rules by their positions.
 * Symbols are { tex, role, isTall, box, scale, baseline }; rules are { box, isOverline }.
 * Returns { tex, box, scale, baseline }, or null when the layout isn't understood.
 */
export function decodeFormula(symbols, rules) {
  const items = foldRules(symbols, rules);
  // A root sign without its line can't be read reliably.
  if (!items || items.length === 0 || items.some(({ role }) => role === ROLE.ROOT)) return null;
  return decodeRow(items);
}

/** Formulas of several lines can be neighboring text lines that were read as one formula. */
export const hasLines = ({ tex }) =>
  Object.values(LINES_ENVIRONMENT).some((name) => tex.includes(`\\begin{${name}}`));

/** The line over a root starts where the root sign ends, at the same height. */
export const isRootLine = (root, bar) =>
  root.role === ROLE.ROOT &&
  near(root.box.x1, bar.box.x0, root.scale) &&
  near(root.box.y0, bar.box.y0, root.scale);

const near = (a, b, em) => Math.abs(a - b) <= LAYOUT.BAR_TOLERANCE * em;
const isWithin = (box, range, slack) =>
  centerX(box) >= range.x0 - slack && centerX(box) <= range.x1 + slack;

/** Replaces roots, fractions, and overlines with single items, outermost (widest) first. */
function foldRules(symbols, rules) {
  if (rules.length === 0) return symbols;
  const [bar, ...otherRules] = [...rules].sort((a, b) => boxWidth(b.box) - boxWidth(a.box));
  const rest = { symbols, rules: otherRules };
  const folded = bar.isOverline
    ? foldOverline(bar, rest)
    : (foldRoot(bar, rest) ?? foldFraction(bar, rest) ?? foldOverline(bar, rest));
  if (!folded) return null;
  return foldRules([...folded.outside.symbols, folded.item], folded.outside.rules);
}

/** Splits symbols and rules by a test on their boxes. */
function partition({ symbols, rules }, test) {
  const split = (items, wanted) => items.filter((item) => test(item.box) === wanted);
  return {
    inside: { symbols: split(symbols, true), rules: split(rules, true) },
    outside: { symbols: split(symbols, false), rules: split(rules, false) },
  };
}

const decodePart = ({ symbols, rules }) => decodeFormula(symbols, rules);

function foldRoot(bar, rest) {
  const root = rest.symbols.find((symbol) => isRootLine(symbol, bar));
  if (!root) return null;
  const others = { ...rest, symbols: rest.symbols.filter((symbol) => symbol !== root) };
  const content = partition(
    others,
    (box) => isWithin(box, bar.box, 0) && box.y0 >= bar.box.y0 && box.y0 <= root.box.y1,
  );
  const body = decodePart(content.inside);
  if (!body) return null;

  // A small number tucked into the root sign is its index, as in a cube root.
  const index = partition(
    content.outside,
    (box) =>
      centerX(box) < root.box.x1 &&
      box.x1 > root.box.x0 &&
      box.y1 < centerY(root.box) + LAYOUT.BAR_TOLERANCE * root.scale &&
      boxHeight(box) < root.scale * LAYOUT.SCRIPT_RATIO,
  );
  const degree = index.inside.symbols.length > 0 ? decodePart(index.inside) : null;
  return {
    outside: degree ? index.outside : content.outside,
    item: {
      tex: `\\sqrt${degree ? `[${degree.tex}]` : ''}{${body.tex}}`,
      role: ROLE.ORD,
      box: unionBox([root.box, bar.box, body.box]),
      scale: root.scale,
      baseline: body.baseline,
    },
  };
}

function foldFraction(bar, rest) {
  const scale = boxHeight(bar.box) / LAYOUT.BAR_THICKNESS;
  const slack = LAYOUT.BAR_TOLERANCE * scale;
  const middle = centerY(bar.box);
  const top = partition(rest, (box) => isWithin(box, bar.box, 0) && box.y1 <= middle + slack);
  const bottom = partition(
    top.outside,
    (box) => isWithin(box, bar.box, 0) && box.y0 >= middle - slack,
  );
  if (top.inside.symbols.length === 0 || bottom.inside.symbols.length === 0) return null;
  const numerator = decodePart(top.inside);
  const denominator = decodePart(bottom.inside);
  if (!numerator || !denominator) return null;
  const isFullSize = numerator.scale >= scale * LAYOUT.SCRIPT_RATIO;
  return {
    outside: bottom.outside,
    item: {
      tex: `\\${isFullSize ? 'dfrac' : 'frac'}{${numerator.tex}}{${denominator.tex}}`,
      role: ROLE.ORD,
      box: unionBox([bar.box, numerator.box, denominator.box]),
      scale,
      baseline: middle + LAYOUT.AXIS_HEIGHT * scale,
    },
  };
}

function foldOverline(bar, rest) {
  const below = partition(
    rest,
    (box) => isWithin(box, bar.box, 0) && box.y0 >= bar.box.y0 && gapY(box, bar.box) < boxHeight(box),
  );
  if (below.inside.symbols.length === 0) return null;
  const body = decodePart(below.inside);
  if (!body) return null;
  return {
    outside: below.outside,
    item: {
      ...body,
      tex: `\\overline{${body.tex}}`,
      role: ROLE.ORD,
      box: unionBox([bar.box, body.box]),
    },
  };
}

function decodeRow(items) {
  const scale = Math.max(...items.map((item) => item.scale));
  // A degree sign can be a full-size character ("in °C") as well as a superscript.
  const isFullDegree = (item) => item.tex === '\\circ' && item.scale === scale && items.length > 1;
  const sorted = items
    .map((item) => (isFullDegree(item) ? { ...item, tex: DEGREE_SIGN } : item))
    .sort((a, b) => a.box.x0 - b.box.x0);
  const isMainSize = (item) => item.scale >= scale * LAYOUT.SCRIPT_RATIO;
  // Operators and degree signs sit at different heights in different fonts, and a dot may be a
  // period or a multiplication dot, so none of them can define the baseline.
  const isAnchor = ({ role, tex }) =>
    role !== ROLE.BINARY && role !== ROLE.RELATION && tex !== '.' && tex !== DEGREE_SIGN;
  const full = sorted.filter((item) => isMainSize(item) && !item.isTall);
  if (full.length === 0) return null;
  const anchors = full.some(isAnchor) ? full.filter(isAnchor) : full.slice(0, 1);

  const { baseline } = anchors[0];
  const isShifted = (item, distance) => Math.abs(item.baseline - baseline) > distance * scale;
  if (anchors.some((item) => isShifted(item, LAYOUT.ROW_DISTANCE))) return decodeRows(sorted, scale);
  if (anchors.some((item) => isShifted(item, LAYOUT.BASELINE_TOLERANCE))) return null;

  const main = [];
  for (const item of sorted) {
    if (isMainSize(item)) main.push({ ...item, scripts: [] });
    else if (main.length === 0) return null;
    else main.at(-1).scripts.push(item);
  }

  const tokens = [];
  for (const { scripts, ...item } of main) {
    const token = { ...item, tex: isRaisedDot(item, baseline) ? '\\cdot' : item.tex, suffix: '' };
    if (token.tex === '\\cdot') token.role = ROLE.BINARY;
    if (scripts.length > 0) {
      const suffix = decodeScripts(scripts, baseline);
      if (suffix === null) return null;
      token.suffix = suffix;
      token.box = unionBox([item.box, ...scripts.map((script) => script.box)]);
    }
    tokens.push(token);
  }
  return { tex: joinTokens(tokens, scale), box: unionBox(items.map(({ box }) => box)), scale, baseline };
}

const isRaisedDot = (item, baseline) =>
  item.tex === '.' && baseline - item.box.y1 > LAYOUT.RAISED_DOT * item.scale;

function decodeScripts(scripts, baseline) {
  const raised = scripts.filter((item) => item.baseline < baseline);
  const lowered = scripts.filter((item) => item.baseline >= baseline);
  let tex = '';
  for (const [mark, group] of [['_', lowered], ['^', raised]]) {
    if (group.length === 0) continue;
    const decoded = decodeRow(group);
    if (!decoded) return null;
    tex += `${mark}{${decoded.tex}}`;
  }
  return tex;
}

/** Several lines, optionally behind one large brace, as in a system of equations. */
function decodeRows(items, scale) {
  const [first] = items;
  const hasBrace = first.isTall && first.role === ROLE.OPEN;
  const content = hasBrace ? items.slice(1) : items;
  const lines = cluster(content, (a, b) => gapY(a.box, b.box) < 0).sort(
    (a, b) => unionBox(a.map(({ box }) => box)).y0 - unionBox(b.map(({ box }) => box)).y0,
  );
  if (lines.length < 2) return null;
  const rows = lines.map(decodeRow);
  if (rows.some((row) => !row)) return null;
  const environment = hasBrace ? LINES_ENVIRONMENT.BRACED : LINES_ENVIRONMENT.PLAIN;
  const body = rows.map(({ tex }) => tex).join(' \\\\ ');
  return {
    tex: `\\begin{${environment}} ${body} \\end{${environment}}`,
    box: unionBox(items.map(({ box }) => box)),
    scale,
    baseline: rows[0].baseline,
  };
}

function joinTokens(tokens, scale) {
  const stretched = findStretchedPairs(tokens);
  const pieces = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    const previous = tokens[i - 1];
    const gap = previous ? (token.box.x0 - previous.box.x1) / scale : 0;

    if (token.role === ROLE.WORD) {
      let last = i;
      while (
        !tokens[last].suffix &&
        tokens[last + 1]?.role === ROLE.WORD &&
        (tokens[last + 1].box.x0 - tokens[last].box.x1) / scale < LAYOUT.LETTER_GAP
      ) {
        last += 1;
      }
      const word = tokens.slice(i, last + 1).map(({ tex }) => tex).join('');
      const isFunction = FUNCTION_NAMES.has(word);
      if (!isFunction && gap > LAYOUT.WORD_GAP) pieces.push('\\ ');
      pieces.push((isFunction ? `\\${word}` : `\\text{${word}}`) + tokens[last].suffix);
      const next = tokens[last + 1];
      const nextGap = next ? (next.box.x0 - tokens[last].box.x1) / scale : 0;
      const isSpaced = next && [ROLE.DIGIT, ROLE.ORD, ROLE.OPEN].includes(next.role);
      if (!isFunction && isSpaced && nextGap > LAYOUT.WORD_GAP) pieces.push('\\ ');
      i = last;
      continue;
    }

    if (gap > LAYOUT.QUAD_GAP) pieces.push('\\quad');
    else if (gap > LAYOUT.WORD_GAP && areSeparateNumbers(previous, token)) pieces.push('\\ ');
    const next = tokens[i + 1];
    const isThousandsComma =
      token.tex === ',' &&
      previous?.role === ROLE.DIGIT &&
      next?.role === ROLE.DIGIT &&
      (next.box.x0 - token.box.x1) / scale < LAYOUT.DIGIT_GAP;
    const tex = isThousandsComma ? '{,}' : (stretched.get(token) ?? token.tex);
    pieces.push(tex + token.suffix);
  }
  return joinPieces(pieces);
}

/** Two numbers with a space between them are separate: "6 1996 pennies" is not 61996. */
const areSeparateNumbers = (previous, token) =>
  previous.role === ROLE.DIGIT && token.role === ROLE.DIGIT;

/** Tall brackets become \left...\right when they pair up, so KaTeX sizes them itself. */
function findStretchedPairs(tokens) {
  const result = new Map();
  const open = [];
  for (const token of tokens.filter(({ isTall }) => isTall)) {
    const isClosing =
      token.role === ROLE.CLOSE || (token.role === ROLE.FENCE && open.at(-1)?.role === ROLE.FENCE);
    if (!isClosing) open.push(token);
    else if (open.length > 0) {
      const opening = open.pop();
      result.set(opening, `\\left${opening.tex}`);
      result.set(token, `\\right${token.tex}`);
    } else result.set(token, `\\big${token.tex}`);
  }
  open.forEach((token) => result.set(token, `\\big${token.tex}`));
  return result;
}

/** Adds spaces only where a command would otherwise run into the next letter. */
function joinPieces(pieces) {
  return pieces.reduce((tex, piece) => {
    const needsSpace = /\\[a-zA-Z]+$/.test(tex) && /^[a-zA-Z]/.test(piece);
    return tex + (needsSpace ? ' ' : '') + piece;
  }, '');
}
