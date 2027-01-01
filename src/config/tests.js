import { TOOL } from './blackboard.js';
import { DECIMAL_SEPARATOR, EXERCISE_STATUS, LANGUAGE } from './constants.js';

const TESTS_DIR = 'data/miasnakan/tests';
/** The original booklets, as 2026/june/1_2026.pdf, or 2023/1_2023.pdf in years with one exam */
const PDF_DIR = `${TESTS_DIR}/original-pdf`;
/** The answer blank from the guide of the exam */
export const BLANK_PDF = `${PDF_DIR}/blank.pdf`;

/** Numbers of the questions in the booklets of 2013, and the numbers that they have on the blank */
const OLD_NUMBERS = [
  { printed: '1–44', blank: '1–44' },
  { printed: '45–50', blank: '45.1–45.6' },
  { printed: '51–68', blank: '46–63' },
  { printed: '69–74', blank: '64.1–64.6' },
  { printed: '75–80', blank: '65.1–65.6' },
];

/**
 * Real exams of the past, the newest first. `month` is null in years with only one exam, and a key
 * of `tests.months` in common.json otherwise. `variants` are the numbers of the tests.
 * `oldNumbers` is only for booklets that were numbered differently from the blank.
 */
const PAST_EXAMS = [
  { year: 2026, month: 'july', variants: [1, 2] },
  { year: 2026, month: 'june', variants: [1, 2] },
  { year: 2026, month: 'january', variants: [1, 2] },
  { year: 2025, month: 'july', variants: [1, 2] },
  { year: 2025, month: 'june', variants: [1, 2] },
  { year: 2025, month: 'january', variants: [1, 2] },
  { year: 2024, month: 'july', variants: [5, 6] },
  { year: 2024, month: 'june', variants: [1, 2] },
  { year: 2024, month: 'january', variants: [1, 2] },
  { year: 2023, month: null, variants: [1, 2] },
  { year: 2022, month: null, variants: [1, 2] },
  { year: 2021, month: null, variants: [1, 2] },
  { year: 2020, month: null, variants: [1, 2] },
  { year: 2019, month: null, variants: [1, 2] },
  { year: 2018, month: null, variants: [1, 2] },
  { year: 2017, month: null, variants: [1, 2] },
  { year: 2016, month: null, variants: [1, 2] },
  { year: 2015, month: null, variants: [1, 2] },
  { year: 2014, month: null, variants: [1, 2] },
  { year: 2013, month: null, variants: [1, 2], oldNumbers: OLD_NUMBERS },
];

const joinId = (...parts) => parts.filter(Boolean).join('-');

/** The exams with their tests. The `id` of a test is also its address (/miasnakan/tests/2026-june-1). */
const TEST_DATES = PAST_EXAMS.map(({ year, month, variants, oldNumbers }) => ({
  id: joinId(year, month),
  year,
  month,
  tests: variants.map((variant) => {
    const id = joinId(year, month, variant);
    return {
      id,
      year,
      month,
      variant,
      oldNumbers,
      file: `${TESTS_DIR}/${id}.json`,
      pdf: [PDF_DIR, year, month, `${variant}_${year}.pdf`].filter(Boolean).join('/'),
    };
  }),
}));

/** The same exams by their years: [{ year, dates }]. In a year, the first exam is first. */
export const TEST_YEARS = [...new Set(TEST_DATES.map(({ year }) => year))].map((year) => ({
  year,
  dates: TEST_DATES.filter((date) => date.year === year).toReversed(),
}));

export const TESTS = TEST_DATES.flatMap(({ tests }) => tests);

/**
 * Practice tests like the real ones, with new questions that are not in the books. To add the next one,
 * put its file in the folder (mock-11.json), and change `COUNT`.
 */
const MOCK = { COUNT: 10, ID_PREFIX: 'mock' };
export const MOCK_TESTS = Array.from({ length: MOCK.COUNT }, (_, i) => {
  const number = i + 1;
  const id = joinId(MOCK.ID_PREFIX, number);
  return { id, number, isMock: true, file: `${TESTS_DIR}/${id}.json` };
});

/** All tests that have a file: the real ones and the practice tests */
export const FILE_TESTS = [...TESTS, ...MOCK_TESTS];

export const findTest = (id) => FILE_TESTS.find((test) => test.id === id) ?? null;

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

/**
 * For how many answers of a type one of them can be changed after it was marked, rounded up. In the
 * real tests it makes 2, 1 and 2. They are in the order of the blank.
 */
export const ANSWERS_PER_CORRECTION = {
  [QUESTION_TYPE.CHOICE]: 18,
  [QUESTION_TYPE.STATEMENTS]: 18,
  [QUESTION_TYPE.SHORT]: 13,
};

/** What a test page shows where only one of them fits */
export const TEST_VIEW = { BOOKLET: 'booklet', BLANK: 'blank' };

/**
 * What the number of a question tells during the test. `COPIED`: all its answers are on the blank, even
 * if those in the booklet are different. `NOTED`: not all are, but the booklet has at least one.
 */
export const NUMBER_STATE = { EMPTY: 'empty', COPIED: 'copied', NOTED: 'noted' };

/**
 * How many numbers of questions can be in a row: the first that fits, or else the last. All 65 are in
 * 2, 3, 4 or 5 rows. The smallest width of a number is in pixels.
 */
export const BOOKLET_NUMBERS = { COLUMNS: [33, 22, 17, 13], MIN_WIDTH: 24 };

/** Which questions the result shows, in the order of the buttons */
export const RESULT_FILTERS = {
  ALL: 'all',
  CORRECT: EXERCISE_STATUS.CORRECT,
  INCORRECT: EXERCISE_STATUS.INCORRECT,
  UNANSWERED: EXERCISE_STATUS.UNANSWERED,
};

/** The statuses that each filter finds. Statements that are only partly answered are unanswered. */
export const FILTER_STATUSES = {
  [RESULT_FILTERS.ALL]: Object.values(EXERCISE_STATUS),
  [RESULT_FILTERS.CORRECT]: [EXERCISE_STATUS.CORRECT],
  [RESULT_FILTERS.INCORRECT]: [EXERCISE_STATUS.INCORRECT],
  [RESULT_FILTERS.UNANSWERED]: [EXERCISE_STATUS.UNANSWERED, EXERCISE_STATUS.PARTIAL],
};

/** What can't be in a short answer */
export const NOT_DIGITS = /\D/g;

export const BLANK = {
  /** A line separates the exercises with choices, and each of them has so many questions. */
  CHOICES_IN_EXERCISE: 4,
  /** Short answers are whole numbers from 0 to 999. */
  ANSWER_DIGITS: 3,
  /** How they are written, from the first digit to the last box: without a zero before them */
  SHORT_ANSWER: /^(0|[1-9]\d*)$/,
  /** What stands for an empty box in the result */
  EMPTY_BOX: '_',
  /** An empty box of a number */
  EMPTY_DIGIT: ' ',
  /**
   * The fewest boxes for the number of a corrected question. A statement also has one for its own
   * number: 451 is 45.1.
   */
  MIN_NUMBER_DIGITS: 2,
};

/** The answer blank next to the booklet. The smallest widths are in pixels. */
export const BLANK_SIDE = {
  MAIN_MIN: 350,
  /** When it is made much narrower than this, it is hidden. */
  SIDE_MIN: 240,
  /** In percent. It needs more space than the booklet. */
  SIDE_DEFAULT: 57,
  STORAGE_KEY: 'test-blank-width',
};

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const MINUTES = 180;
export const TEST_TIME = {
  SECOND,
  MINUTE,
  MINUTES,
  DURATION: MINUTES * MINUTE,
  /** When only so much is left, the timer changes its color and a warning appears. */
  WARNING: 10 * MINUTE,
  /** Shorter tests have no warning, because it would come too early. */
  MIN_WARNED_DURATION: 20 * MINUTE,
  /** How long the warning stays */
  WARNING_DURATION: 5 * SECOND,
  /** How often the timer looks at the clock */
  TICK: 250,
};

/** The warnings about the time. Only tests that can go on after their time have the last two. */
export const TIME_WARNING = {
  /** Little time is left. */
  ENDING: 'ending',
  /** The time ran out, but the test goes on. */
  OVERTIME: 'overtime',
  /** The test is handed in soon. */
  LAST: 'last',
};

export const SCORE = {
  RIGHT: 1,
  /** Only for statements, and all six together never give less than 0. */
  WRONG_STATEMENT: -1,
  /** All points of a test are 20 on the scale of the universities. */
  SCALE_MAX: 20,
  SCALED_DECIMALS: 2,
  /** With less on that scale, the exam is failed. */
  PASSING_SCALED: 7.5,
  PERCENT: 100,
  DECIMAL_SEPARATOR: DECIMAL_SEPARATOR[LANGUAGE.ARMENIAN],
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
