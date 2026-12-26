import { TOOL } from './blackboard.js';
import { LANGUAGE } from './constants.js';

/**
 * Real tests of past exams. `id` is also the address (/tests/2026-june-1). `month` is null in years
 * with only one exam, and a key of `tests.months` in common.json otherwise.
 */
export const TESTS = [
  { id: '2026-june-1', year: 2026, month: 'june', variant: 1, file: 'data/tests/2026-june-1.json' },
];

export const findTest = (id) => TESTS.find((test) => test.id === id) ?? null;

export const TEST_LANGUAGE = LANGUAGE.ARMENIAN;

export const QUESTION_TYPE = { CHOICE: 'choice', SHORT: 'short', STATEMENTS: 'statements' };

/** The parts of the answer blank, in its order. `from` and `to` are numbers of questions. */
export const BLANK_SECTIONS = [
  { id: 'choiceA', level: 'a', type: QUESTION_TYPE.CHOICE, from: 1, to: 36 },
  { id: 'shortA', level: 'a', type: QUESTION_TYPE.SHORT, from: 37, to: 44 },
  { id: 'statementsA', level: 'a', type: QUESTION_TYPE.STATEMENTS, from: 45, to: 45 },
  { id: 'shortB', level: 'b', type: QUESTION_TYPE.SHORT, from: 46, to: 63 },
  { id: 'statementsB', level: 'b', type: QUESTION_TYPE.STATEMENTS, from: 64, to: 65 },
];

export const CHOICES = ['1', '2', '3', '4'];
export const STATEMENT_NUMBERS = ['1', '2', '3', '4', '5', '6'];
export const STATEMENT_ANSWER = { TRUE: 'true', FALSE: 'false', UNKNOWN: 'unknown' };

/** How many answers can be changed after they were marked, by the type of the question. */
export const CORRECTIONS = {
  [QUESTION_TYPE.CHOICE]: 2,
  [QUESTION_TYPE.STATEMENTS]: 1,
  [QUESTION_TYPE.SHORT]: 2,
};

export const BLANK = {
  /** Short answers are whole numbers from 0 to 999. */
  ANSWER_DIGITS: 3,
  /** Boxes for the number of a corrected question. A statement also has its own number: 451 is 45.1. */
  TARGET_DIGITS: {
    [QUESTION_TYPE.CHOICE]: 2,
    [QUESTION_TYPE.STATEMENTS]: 3,
    [QUESTION_TYPE.SHORT]: 2,
  },
};

/** The booklet and the answer blank side by side. The smallest widths are in pixels. */
export const TEST_SHEETS = {
  BOOKLET_MIN: 350,
  /** When it is made much narrower than this, it is hidden. */
  BLANK_MIN: 240,
  /** In percent. It needs more space than the booklet. */
  BLANK_DEFAULT: 57,
  STORAGE_KEY: 'test-blank-width',
};

const MINUTE = 60 * 1000;
const MINUTES = 180;
export const TEST_TIME = {
  MINUTE,
  MINUTES,
  DURATION: MINUTES * MINUTE,
  /** The timer changes its color when only so much is left. */
  WARNING: 10 * MINUTE,
  /** How often the timer looks at the clock */
  TICK: 250,
};

export const SCORE = {
  RIGHT: 1,
  /** Only for statements, and all six together never give less than 0. */
  WRONG_STATEMENT: -1,
  /** 80 points are 20 on the scale of the universities. */
  PER_SCALE_POINT: 4,
  DECIMAL_SEPARATOR: ',',
};

/**
 * On the exam only a ruler and a compass are allowed. The pencil, the eraser, text and moving are
 * always there.
 */
export const TEST_TOOLS = [
  TOOL.POINT,
  TOOL.INTERSECTION,
  TOOL.SEGMENT,
  TOOL.LINE,
  TOOL.CIRCLE,
  TOOL.ARC,
];
