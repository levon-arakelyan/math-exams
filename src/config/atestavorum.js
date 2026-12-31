import { LANGUAGE, STATUS } from './constants.js';

/**
 * With false, the site has no Կամավոր ատեստավորում: it isn't in the menu, its addresses open the first exam,
 * and its running tests have no warnings. Its questions, tests and the saved answers stay.
 */
export const IS_ATESTAVORUM_ON = false;

/** A part of addresses, and of the names under which answers are saved. */
export const ATESTAVORUM_ID = 'atestavorum';

const TESTS_DIR = 'data/atestavorum/tests';
const QUESTIONS_DIR = 'data/atestavorum/questions';
const YEARS = [2026, 2025, 2024, 2023, 2022];

/** Tests for the qualification of teachers, the newest first. `id` is also the address. */
export const ATESTAVORUM_TESTS = YEARS.map((year) => ({
  id: String(year),
  year,
  file: `${TESTS_DIR}/${year}.json`,
}));

export const findAtestavorumTest = (id) => ATESTAVORUM_TESTS.find((test) => test.id === id) ?? null;

/** An attempt is saved under this name, so it is never mixed up with an exam of the same year. */
export const getSessionId = (testId) => `${ATESTAVORUM_ID}-${testId}`;

/** Their time and tools are the same as in the real exams (TEST_TIME and TEST_TOOLS in tests.js). */
export const ATESTAVORUM = {
  NAME: 'Կամավոր ատեստավորում',
  /** The heading of the PDF with questions */
  PRINT_TITLE: 'Կամավոր ատեստավորում',
  /** The question bank by topic. Its questions are from school textbooks, never from the tests. */
  DATA_DIR: QUESTIONS_DIR,
  LANGUAGE: LANGUAGE.ARMENIAN,
  QUESTIONS: 60,
  /** So many minutes after its time ran out, a test is handed in by itself. */
  OVERTIME: 30,
  MAX_TYPED_LENGTH: 10,
  PERCENT: 100,
  PERCENT_DECIMALS: 2,
  /** With less, the result in the list is red. */
  PASSING_PERCENT: 60,
};

/** What a question can be during the test, when it is not known yet if the answer is right. */
export const PAPER_STATUS = { ANSWERED: 'answered', UNANSWERED: STATUS.UNANSWERED };

/** The filter that shows everything. The others are the statuses below. */
export const ALL_QUESTIONS = 'all';

export const PAPER_FILTERS = {
  RUN: [PAPER_STATUS.ANSWERED, PAPER_STATUS.UNANSWERED],
  RESULT: [STATUS.CORRECT, STATUS.INCORRECT, STATUS.UNANSWERED],
};
