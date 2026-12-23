/**
 * Every character the formula reader can recognize, by KaTeX font.
 * Each entry is [character in the font, LaTeX, role, size, maxDifference]. Add a row to teach it a new symbol.
 * `size` ([width, height] in font units) is only needed where New Computer Modern, the font
 * used in the PDFs, draws the symbol in different proportions than KaTeX; `maxDifference`
 * only where it also draws a noticeably different shape.
 */
export const ROLE = {
  ORD: 'ord',
  DIGIT: 'digit',
  WORD: 'word',
  BINARY: 'binary',
  RELATION: 'relation',
  OPEN: 'open',
  CLOSE: 'close',
  /** The same bar opens and closes an absolute value. */
  FENCE: 'fence',
  PUNCTUATION: 'punctuation',
  ROOT: 'root',
};

const spread = (characters, role) => [...characters].map((character) => [character, character, role]);

const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const UPPERCASE = LOWERCASE.toUpperCase();

const BRACKETS = [
  ['(', '(', ROLE.OPEN],
  [')', ')', ROLE.CLOSE],
  ['[', '[', ROLE.OPEN],
  [']', ']', ROLE.CLOSE],
  ['{', '\\{', ROLE.OPEN],
  ['}', '\\}', ROLE.CLOSE],
];
const ROOT = ['√', '\\sqrt', ROLE.ROOT];

export const MATH_FONTS = [
  {
    css: 'KaTeX_Main',
    symbols: [
      ...spread('0123456789', ROLE.DIGIT),
      ...spread(LOWERCASE + UPPERCASE, ROLE.WORD),
      ...BRACKETS,
      ROOT,
      ['.', '.', ROLE.PUNCTUATION],
      [',', ',', ROLE.PUNCTUATION],
      [';', ';', ROLE.PUNCTUATION],
      [':', ':', ROLE.RELATION],
      ['!', '!', ROLE.CLOSE],
      ['?', '?', ROLE.CLOSE],
      ['/', '/', ROLE.ORD],
      ['|', '\\vert', ROLE.ORD],
      ['%', '\\%', ROLE.ORD],
      ['$', '\\$', ROLE.ORD],
      ['+', '+', ROLE.BINARY],
      ['−', '-', ROLE.BINARY, [666, 40]],
      ['±', '\\pm', ROLE.BINARY],
      ['∓', '\\mp', ROLE.BINARY],
      ['×', '\\times', ROLE.BINARY],
      ['÷', '\\div', ROLE.BINARY, [666, 508]],
      ['∗', '*', ROLE.BINARY],
      ['=', '=', ROLE.RELATION],
      // KaTeX builds this from a slash (U+E020) drawn over an equals sign.
      ['\uE020=', '\\ne', ROLE.RELATION, [666, 960]],
      ['<', '<', ROLE.RELATION],
      ['>', '>', ROLE.RELATION],
      ['≤', '\\le', ROLE.RELATION],
      ['≥', '\\ge', ROLE.RELATION],
      ['≈', '\\approx', ROLE.RELATION],
      ['≅', '\\cong', ROLE.RELATION, [666, 516]],
      ['∼', '\\sim', ROLE.RELATION],
      ['≡', '\\equiv', ROLE.RELATION],
      ['∥', '\\parallel', ROLE.RELATION],
      ['⊥', '\\perp', ROLE.RELATION],
      ['→', '\\to', ROLE.RELATION],
      ['∠', '\\angle', ROLE.ORD, [666, 711]],
      ['△', '\\triangle', ROLE.ORD, [856, 746]],
      ['∞', '\\infty', ROLE.ORD],
      ['∘', '\\circ', ROLE.ORD, [300, 300]],
      ['°', '\\circ', ROLE.ORD, [277, 277]],
      ['′', '\\prime', ROLE.ORD, [275, 453]],
      ['ℓ', '\\ell', ROLE.ORD],
      // The slanted form looks different in the two fonts, but its size is unmistakable.
      ['ℓ', '\\ell', ROLE.ORD, [523, 698], 0.3],
      ['…', '\\ldots', ROLE.ORD, [664, 106]],
      ['Δ', '\\Delta', ROLE.ORD],
      ['Σ', '\\Sigma', ROLE.ORD],
      ['Ω', '\\Omega', ROLE.ORD],
    ],
  },
  {
    css: 'KaTeX_Math',
    style: 'italic',
    symbols: [
      ...spread(LOWERCASE + UPPERCASE, ROLE.ORD),
      ['α', '\\alpha', ROLE.ORD],
      ['β', '\\beta', ROLE.ORD],
      ['γ', '\\gamma', ROLE.ORD],
      ['δ', '\\delta', ROLE.ORD],
      ['θ', '\\theta', ROLE.ORD],
      ['λ', '\\lambda', ROLE.ORD],
      ['μ', '\\mu', ROLE.ORD],
      ['π', '\\pi', ROLE.ORD],
      ['ρ', '\\rho', ROLE.ORD],
      ['σ', '\\sigma', ROLE.ORD],
      ['τ', '\\tau', ROLE.ORD],
      ['ω', '\\omega', ROLE.ORD],
      ['ϕ', '\\phi', ROLE.ORD],
      ['φ', '\\varphi', ROLE.ORD],
    ],
  },
  {
    css: 'KaTeX_AMS',
    symbols: [
      ['⩽', '\\leqslant', ROLE.RELATION],
      ['⩾', '\\geqslant', ROLE.RELATION],
      ['∡', '\\measuredangle', ROLE.ORD],
    ],
  },
  { css: 'KaTeX_Main', isTall: true, symbols: [['|', '\\vert', ROLE.FENCE]] },
  ...['KaTeX_Size1', 'KaTeX_Size2', 'KaTeX_Size3', 'KaTeX_Size4'].map((css) => ({
    css,
    isTall: true,
    symbols: [...BRACKETS, ROOT],
  })),
];

/** Upright words that LaTeX has a command for; any other word becomes \text{...}. */
export const FUNCTION_NAMES = new Set([
  'sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'log', 'ln', 'max', 'min',
]);

/** LaTeX for a degree sign that doesn't follow anything it could be a superscript of. */
export const DEGREE_SIGN = '{}^{\\circ}';

/** How glyph shapes are compared. Sizes are in font units (1000 per em). */
export const GLYPH_MATCH = {
  UNITS_PER_EM: 1000,
  /** Font size in pixels at which reference glyphs are measured. */
  MEASURE_SIZE: 500,
  /** The PDFs use New Computer Modern, whose sizes differ slightly from KaTeX's fonts. */
  SIZE_TOLERANCE: 30,
  /** How strongly a size mismatch counts against a candidate, per font unit. */
  SIZE_PENALTY: 0.001,
  /** Brackets and roots taller than this come in many heights, so only their shape counts. */
  TALL_HEIGHT: 1020,
  RASTER_SIZE: 24,
  /** Even a minus sign is 40 units high. Flatter shapes are lines stretched over letters. */
  MIN_HEIGHT: 25,
  /** Unknown shapes thinner and wider than this are stretched lines, such as overlines. */
  LINE_HEIGHT: 80,
  LINE_WIDTH: 700,
  /** Highest average pixel difference (0-1) that still counts as the same shape. */
  MAX_DIFFERENCE: 0.2,
};

/** Formula layout rules. Distances are in em of the surrounding formula. */
/** LaTeX environments for several lines: plain, and behind one large brace. */
export const LINES_ENVIRONMENT = { PLAIN: 'gathered', BRACED: 'cases' };

export const FORMULA_LAYOUT = {
  /** Smaller than this share of the main size means superscript or subscript. */
  SCRIPT_RATIO: 0.85,
  BASELINE_TOLERANCE: 0.08,
  ROW_DISTANCE: 0.9,
  BAR_TOLERANCE: 0.16,
  /** TeX draws fraction bars 0.06 em thick, centered 0.25 em above the baseline. */
  BAR_THICKNESS: 0.06,
  AXIS_HEIGHT: 0.25,
  RAISED_DOT: 0.12,
  DIGIT_GAP: 0.2,
  LETTER_GAP: 0.16,
  WORD_GAP: 0.22,
  QUAD_GAP: 0.95,
};
