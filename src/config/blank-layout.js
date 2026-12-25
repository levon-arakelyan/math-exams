/**
 * Where everything is on the answer blank. The numbers are pixels of page 11 of test_guide.pdf,
 * drawn 3000 pixels wide, from the upper left corner of the blank. The name, the number of the test
 * and the sentence to copy are left out. Places of boxes, numbers and texts are their centers.
 */
export const SHEET = { WIDTH: 2375, HEIGHT: 2859 };

export const FRAME = { LEFT: 151, TOP: 28, RIGHT: 2224, BOTTOM: 2811 };

export const MARK_ROW = { CHOICE: 90, STATEMENT: 94, CORRECTED_CHOICE: 74 };

/** Columns of the choices: each four of them stand closer together. */
const COLUMN = { FIRST: 352, STEP: 90, GROUP_SIZE: 4, GROUP_STEP: 368 };
const getColumnX = (column) =>
  COLUMN.FIRST +
  Math.floor(column / COLUMN.GROUP_SIZE) * COLUMN.GROUP_STEP +
  (column % COLUMN.GROUP_SIZE) * COLUMN.STEP;

/** `y` is the first row of boxes, and `labelXs` are the numbers of the answers on both sides. */
export const CHOICE_BLOCKS = [
  { from: 1, to: 20, firstColumn: 0, numberY: 355, y: 419, labelXs: [286, 2168] },
  { from: 21, to: 36, firstColumn: 2, numberY: 777, y: 837, labelXs: [408, 2034] },
];
export const getChoiceX = ({ from, firstColumn }, number) => getColumnX(firstColumn + number - from);

/** `x` is the first digit, and `y` the first question. */
export const SHORT_BLOCKS = [
  { from: 37, to: 40, numberX: 417, x: 493, y: 1254 },
  { from: 41, to: 44, numberX: 876, x: 949, y: 1254 },
  { from: 46, to: 50, numberX: 247, x: 322, y: 1722 },
  { from: 51, to: 55, numberX: 559, x: 634, y: 1722 },
  { from: 56, to: 59, numberX: 871, x: 947, y: 1722 },
  { from: 60, to: 63, numberX: 1184, x: 1260, y: 1722 },
];
export const SHORT_ROW = 95;

/** `x` and `y` are the first box. */
export const STATEMENT_BLOCKS = [
  { number: 45, numberX: 1442, numberY: 1215, headerY: 1227, labelX: 1467, x: 1566, y: 1295 },
  { number: 64, numberX: 1593, numberY: 1712, headerY: 1757, labelX: 1592, x: 1690, y: 1811 },
  { number: 65, numberX: 317, numberY: 2337, headerY: 2352, labelX: 318, x: 417, y: 2405 },
];
export const STATEMENT_COLUMN = 93.6;

/** By the key of the mark. `targetX` is the first digit of the question's number. */
export const CORRECTION_BLOCKS = {
  'choice-1': { targetX: 1068, targetY: 2423, x: 1102, y: 2514, labelX: 1038 },
  'choice-2': { targetX: 1273, targetY: 2423, x: 1308, y: 2514 },
  'statements-1': { targetX: 1470, targetY: 2423, x: 1616, y: 2537, labelX: 1520 },
  'short-1': { targetX: 1827, targetY: 2482, x: 1975, y: 2492 },
  'short-2': { targetX: 1827, targetY: 2662, x: 1975, y: 2672 },
};

export const DIGIT = {
  WIDTH: 50,
  HEIGHT: 74,
  STEP: 71.5,
  /** Around the digits of a corrected question. The number of a statement doesn't have it. */
  FRAME: 5,
  FRAME_RADIUS: 10,
  FRAMED_COUNT: 2,
};

/** The lines of a digit box that are drawn over for each digit, as on the blank. */
const TOP = 'M0 0H50';
const MIDDLE = 'M0 37H50';
const BOTTOM = 'M0 74H50';
const LEFT_TOP = 'M0 0V37';
const LEFT_BOTTOM = 'M0 37V74';
const RIGHT_TOP = 'M50 0V37';
const RIGHT_BOTTOM = 'M50 37V74';
export const DIGIT_LINES = [
  [TOP, BOTTOM, LEFT_TOP, LEFT_BOTTOM, RIGHT_TOP, RIGHT_BOTTOM],
  [LEFT_TOP, LEFT_BOTTOM],
  [TOP, RIGHT_TOP, MIDDLE, LEFT_BOTTOM, BOTTOM],
  [TOP, RIGHT_TOP, MIDDLE, RIGHT_BOTTOM, BOTTOM],
  [LEFT_TOP, MIDDLE, RIGHT_TOP, RIGHT_BOTTOM],
  [TOP, LEFT_TOP, MIDDLE, RIGHT_BOTTOM, BOTTOM],
  [TOP, LEFT_TOP, LEFT_BOTTOM, MIDDLE, RIGHT_BOTTOM, BOTTOM],
  [TOP, RIGHT_TOP, RIGHT_BOTTOM],
  [TOP, MIDDLE, BOTTOM, LEFT_TOP, LEFT_BOTTOM, RIGHT_TOP, RIGHT_BOTTOM],
  [TOP, LEFT_TOP, RIGHT_TOP, MIDDLE, RIGHT_BOTTOM, BOTTOM],
];

/** The digits 0 to 9 that show how to write */
export const SAMPLE = {
  AREA: { x: 1170, y: 33, width: 1051, height: 93 },
  X: 1214,
  Y: 77,
  STEP: 108,
};

/** The red label */
export const ATTENTION = { x: 171, y: 9, width: 361, height: 84 };
export const ATTENTION_TEXT = { x: 175, y: 52, width: 296 };
/** The lines of the instructions. `width` fits any font to the place of the original one. */
export const NOTE_LINES = [
  { x: 532, y: 60, width: 638 },
  { x: 532, y: 107, width: 553 },
  { x: 532, y: 152, width: 1467 },
  { x: 532, y: 198, width: 1237 },
  { x: 532, y: 244, width: 1468 },
];

/** `text` is a key of `tests` in common.json. */
export const LEVEL_TITLES = [
  { text: 'levels.a', x: 310, y: 305, width: 244 },
  { text: 'levels.b', x: 300, y: 1638, width: 225 },
];
/** Small titles are printed in a smaller font. */
export const TITLES = [
  { text: 'types.choice', x: 1154, y: 302, width: 810 },
  { text: 'types.short', x: 790, y: 1180, width: 659, isSmall: true },
  { text: 'types.statements', x: 1734, y: 1180, width: 310, isSmall: true },
  { text: 'types.short', x: 973, y: 1632, width: 742 },
  { text: 'types.statements', x: 587, y: 2257, width: 310, isSmall: true },
  { text: 'corrections', x: 1587, y: 2228, width: 1234 },
  { text: 'correctionTypes.choice', x: 1190, y: 2317, width: 171 },
  { text: 'correctionTypes.statements', x: 1552, y: 2317, width: 213 },
  { text: 'correctionTypes.short', x: 1957, y: 2317, width: 103 },
];
/** Written from the bottom to the top */
export const SIDE_TITLES = [
  { text: 'sideTitles.choice', x: 200, y: 550, width: 304 },
  { text: 'sideTitles.choice', x: 200, y: 957, width: 304 },
  { text: 'sideTitles.short', x: 200, y: 1363, width: 238 },
  { text: 'types.statements', x: 1263, y: 1375, width: 248 },
  { text: 'sideTitles.short', x: 195, y: 1842, width: 238 },
  { text: 'types.statements', x: 1489, y: 1890, width: 248 },
  { text: 'types.statements', x: 200, y: 2453, width: 248 },
];

export const FULL_LINE_Y = 270;
/** Each is x1, y1, x2, y2. */
export const DOTTED_LINES = [
  [671, 413, 671, 695],
  [1039, 413, 1039, 695],
  [1407, 413, 1407, 695],
  [1775, 413, 1775, 695],
  [190, 742, 2209, 742],
  [856, 833, 856, 1115],
  [1225, 833, 1225, 1115],
  [1593, 833, 1593, 1115],
  [190, 1154, 2209, 1154],
  [1225, 1208, 1225, 1530],
  [190, 1601, 2209, 1601],
  [517, 1684, 517, 2145],
  [829, 1684, 829, 2145],
  [1143, 1684, 1143, 2052],
  [1453, 1601, 1453, 2172],
  [190, 2172, 2209, 2172],
  [959, 2172, 959, 2806],
  [959, 2289, 2209, 2289],
  [959, 2348, 2209, 2348],
  [1210, 2378, 1210, 2758],
  [1409, 2289, 1409, 2806],
  [1695, 2289, 1695, 2806],
];

/** The little bar between the numbers of two answers */
export const LABEL_BAR = { WIDTH: 66, CORRECTION_WIDTH: 50, HEIGHT: 7 };

/** The black squares for the scanner. `x` and `y` are the corner of the white one around it. */
export const SCANNER_SQUARES = [
  { x: 0, y: 48 },
  { x: 2257, y: 48 },
  { x: 2257, y: 560 },
  { x: 0, y: 2259 },
  { x: 2257, y: 2259 },
];
export const SCANNER_SQUARE = { SIZE: 118, INNER: 60 };

/** The hatched letters on both sides */
export const SIDE_LETTERS = {
  TEXT: 'ԳԹԿ',
  XS: [72, 2303],
  YS: [398, 826, 1251, 1676, 2101, 2563],
  WIDTH: 262,
  HATCH: 9,
};
