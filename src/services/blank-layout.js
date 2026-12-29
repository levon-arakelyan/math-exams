import {
  DIGIT,
  FRAME,
  FULL_LINE_Y,
  getColumnX,
  REAL_SHEET,
  STATEMENT_COLUMN,
  STRIP,
} from '../config/blank-layout.js';
import { BLANK, QUESTION_TYPE } from '../config/tests.js';
import { getCorrectionParts, getNumbers, REAL_BLANK } from './test-blank.js';

const { CHOICE, SHORT, STATEMENTS } = QUESTION_TYPE;
const MAX_STRIPS_BOTTOM = REAL_SHEET.height - FRAME.BOTTOM - STRIP.END;

function split(items, size) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, (i + 1) * size),
  );
}

const createSheet = (hasHeader) => ({
  hasHeader,
  choiceBlocks: [],
  shortBlocks: [],
  statementBlocks: [],
  corrections: {},
  levelTitles: [],
  titles: [],
  sideTitles: [],
  lines: [],
});

const addTitle = (sheet, text, y, x = STRIP.TITLE_X) =>
  sheet.titles.push({ text, x, y, width: STRIP.WIDTHS[text] });

const addSideTitle = (sheet, text, y) =>
  sheet.sideTitles.push({ text, x: STRIP.SIDE_X, y, width: STRIP.SIDE_WIDTHS[text] });

/** Up to 20 questions, in the middle of the sheet */
function drawChoices(sheet, numbers, top) {
  const { COLUMNS, NUMBER_Y, Y, SIDE_Y, LABEL_GAP, LINE_TOP, LINE_BOTTOM } = STRIP.CHOICE;
  const firstColumn = Math.floor((COLUMNS - numbers.length) / 2);
  const getX = (i) => getColumnX(firstColumn + i);
  sheet.choiceBlocks.push({
    from: numbers[0],
    to: numbers.at(-1),
    firstColumn,
    numberY: top + NUMBER_Y,
    y: top + Y,
    labelXs: [getX(0) - LABEL_GAP, getX(numbers.length - 1) + LABEL_GAP],
  });
  split(numbers, BLANK.CHOICES_IN_EXERCISE).forEach((_, exercise) => {
    if (exercise === 0) return;
    const i = exercise * BLANK.CHOICES_IN_EXERCISE;
    const x = (getX(i - 1) + getX(i)) / 2;
    sheet.lines.push([x, top + LINE_TOP, x, top + LINE_BOTTOM]);
  });
  addSideTitle(sheet, 'sideTitles.choice', top + SIDE_Y);
}

/** Columns of up to 4 questions */
function drawShorts(sheet, numbers, top) {
  const { ROWS, X, STEP, NUMBER_GAP, LINE_GAP, Y, SIDE_Y, LINE_TOP, LINE_BOTTOM } = STRIP.SHORT;
  split(numbers, ROWS).forEach((column, i) => {
    const x = X + i * STEP;
    sheet.shortBlocks.push({
      from: column[0],
      to: column.at(-1),
      numberX: x - NUMBER_GAP,
      x,
      y: top + Y,
    });
    if (i > 0) sheet.lines.push([x - LINE_GAP, top + LINE_TOP, x - LINE_GAP, top + LINE_BOTTOM]);
  });
  addSideTitle(sheet, 'sideTitles.short', top + SIDE_Y);
}

function drawStatements(sheet, numbers, top) {
  const strip = STRIP.STATEMENTS;
  numbers.forEach((number, i) => {
    const x = strip.X + i * strip.STEP;
    sheet.statementBlocks.push({
      number,
      numberX: x - strip.NUMBER_GAP,
      numberY: top + strip.NUMBER_Y,
      headerY: top + strip.HEADER_Y,
      labelX: x - strip.LABEL_GAP,
      x,
      y: top + strip.Y,
    });
    const lineX = x - strip.LINE_GAP;
    if (i > 0) sheet.lines.push([lineX, top + strip.LINE_TOP, lineX, top + strip.LINE_BOTTOM]);
  });
  addSideTitle(sheet, 'types.statements', top + strip.SIDE_Y);
}

/** Where the parts of a correction are, from the first digit of its number, and how wide it is. */
function measureCorrection(type, numberDigits) {
  const { VALUE_GAP, GAP } = STRIP.CORRECTIONS[type];
  const lastDigit = (count) => (count - 1) * DIGIT.STEP;
  if (type === SHORT) {
    const valueX = lastDigit(numberDigits) + VALUE_GAP;
    return { valueX, step: valueX + lastDigit(BLANK.ANSWER_DIGITS) + GAP };
  }
  const width = lastDigit(numberDigits + (type === STATEMENTS ? 1 : 0));
  return { valueX: width / 2, step: width + GAP };
}

/** How many corrections of a type are in one strip. */
function countInStrip(type, numberDigits) {
  const { step } = measureCorrection(type, numberDigits);
  return Math.floor((STRIP.RIGHT - STRIP.CORRECTIONS.X + STATEMENT_COLUMN) / step);
}

function drawCorrections(sheet, { type, keys, numberDigits }, top) {
  const { NAME_X, LINE_X, LINE_SPACE, X, LABEL_GAP, [type]: strip } = STRIP.CORRECTIONS;
  const { valueX, step } = measureCorrection(type, numberDigits);
  keys.forEach((key, i) => {
    const targetX = X + i * step;
    const x = targetX + valueX;
    sheet.corrections[key] = {
      targetX,
      targetY: top + strip.Y,
      x,
      y: top + strip.VALUE_Y,
      // The answers are named only before the first one.
      labelX: i === 0 && type !== SHORT ? X - LABEL_GAP : undefined,
    };
  });
  addTitle(sheet, `correctionTypes.${type}`, top + strip.HEIGHT / 2, NAME_X);
  sheet.lines.push([LINE_X, top + LINE_SPACE, LINE_X, top + strip.HEIGHT - LINE_SPACE]);
}

const ANSWER_STRIPS = {
  [CHOICE]: { ...STRIP.CHOICE, size: STRIP.CHOICE.COLUMNS, draw: drawChoices },
  [SHORT]: { ...STRIP.SHORT, size: STRIP.SHORT.COLUMNS * STRIP.SHORT.ROWS, draw: drawShorts },
  [STATEMENTS]: { ...STRIP.STATEMENTS, size: STRIP.STATEMENTS.COLUMNS, draw: drawStatements },
};

/** All strips of a blank in order: { height, draw(sheet, top) }. */
function createStrips({ sections, corrections, correctionKeys, numberDigits }) {
  const create = ({ title, TITLE, HEIGHT, draw }) => ({
    height: HEIGHT + (title ? TITLE : 0),
    draw: (sheet, top) => {
      if (title) addTitle(sheet, title, top + STRIP.TITLE_Y);
      draw(sheet, top + (title ? TITLE : 0));
    },
  });

  const answers = sections.flatMap((section) => {
    const { size, draw, ...strip } = ANSWER_STRIPS[section.type];
    return split(getNumbers(section), size).map((numbers, i) =>
      create({
        ...strip,
        title: i === 0 && `types.${section.type}`,
        draw: (sheet, top) => draw(sheet, numbers, top),
      }),
    );
  });

  const correctionStrips = Object.keys(corrections).flatMap((type) => {
    const keys = correctionKeys.filter((key) => getCorrectionParts(key).type === type);
    return split(keys, countInStrip(type, numberDigits)).map((own) => ({ type, keys: own }));
  });
  return [
    ...answers,
    ...correctionStrips.map(({ type, keys }, i) =>
      create({
        TITLE: STRIP.CORRECTIONS.TITLE,
        HEIGHT: STRIP.CORRECTIONS[type].HEIGHT,
        title: i === 0 && 'corrections',
        draw: (sheet, top) => drawCorrections(sheet, { type, keys, numberDigits }, top),
      }),
    ),
  ];
}

/** Adds the height of the sheet and what is around its frame. */
function finishSheet(sheet, stripsBottom) {
  const height = Math.round(stripsBottom + STRIP.END + FRAME.BOTTOM);
  const [topLeft, topRight, middle, ...bottom] = REAL_SHEET.squares;
  const squaresY = height - STRIP.SQUARES_BOTTOM;
  const hasLowSquares = height >= STRIP.MIN_HEIGHT_FOR_LOW_SQUARES;
  const letterYs = [];
  for (let y = STRIP.LETTERS_TOP; y <= squaresY - STRIP.LETTERS_SPACE; y += STRIP.LETTERS_STEP) {
    letterYs.push(y);
  }
  return {
    ...sheet,
    height,
    squares: [
      topLeft,
      topRight,
      ...(height >= STRIP.MIN_HEIGHT_FOR_SQUARE ? [middle] : []),
      ...(hasLowSquares ? bottom.map(({ x }) => ({ x, y: squaresY })) : []),
    ],
    sideLetterYs:
      height >= STRIP.MIN_HEIGHT_FOR_LETTERS ? [...letterYs, height - STRIP.LETTERS_BOTTOM] : [],
  };
}

function createSheets(blank) {
  const sheets = [];
  let sheet = createSheet(true);
  let top = FULL_LINE_Y;
  let isFirst = true;
  createStrips(blank).forEach(({ height, draw }) => {
    if (!isFirst && top + height > MAX_STRIPS_BOTTOM) {
      sheets.push(finishSheet(sheet, top));
      // The instructions are only on the first sheet.
      sheet = createSheet(false);
      top = FRAME.TOP;
    } else if (!isFirst) sheet.lines.push([STRIP.LEFT, top, STRIP.RIGHT, top]);
    draw(sheet, top);
    top += height;
    isFirst = false;
  });
  return [...sheets, finishSheet(sheet, top)];
}

const saved = new WeakMap([[REAL_BLANK, [REAL_SHEET]]]);

/** The sheets of a blank from createBlank: where everything is on them, as in REAL_SHEET. */
export function getBlankSheets(blank) {
  if (!saved.has(blank)) saved.set(blank, createSheets(blank));
  return saved.get(blank);
}
