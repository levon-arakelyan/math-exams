import { ANSWER_TYPE } from './constants.js';

/**
 * The tests of SAT and ACT. All of them are made from the question banks, and their structure is that of the
 * official ones.
 */

/** Which second module a test of SAT has */
export const MODULE_ROUTE = {
  /** The result of the first module decides, as in the real test. */
  ADAPTIVE: 'adaptive',
  /** Always the harder one */
  HARDER: 'harder',
};

/** What a test can be. Their order is in the codes of the tests, so it never changes. */
export const TEST_TYPE = { FREE: 'free', OFFICIAL: 'official', ADAPTIVE: 'adaptive' };
export const TEST_TYPES = [TEST_TYPE.FREE, TEST_TYPE.OFFICIAL, TEST_TYPE.ADAPTIVE];

/**
 * By the ID of the exam:
 * - `idFormats`: how the IDs of its questions are written. The codes of the tests hold them as numbers, so
 *   a format can only be added at the end.
 * - `modules`: the parts of a whole test. `domains`, `difficulties` and `typed` say how many of its
 *   questions are from each domain, of each difficulty, and without options.
 * - `easierModule`: instead of the last module, when there were fewer than `harderFrom` correct answers
 *   in the first one.
 * - `moreSkills`: skills of other domains that also count for a domain.
 * - `hasReference`: if the test has a sheet with formulas.
 * - `appUrl`: the page of the official app.
 *
 * College Board publishes the numbers of questions by domain for the whole test, and that about a quarter
 * of them have no options. ACT publishes the shares of its categories. How difficult the questions are
 * and when the second module is the harder one is not published: these numbers are ours.
 */
export const EXAM_TESTS = {
  sat: {
    idFormats: [{ prefix: '', radix: 16, length: 8 }],
    modules: [
      {
        minutes: 35,
        count: 22,
        typed: 6,
        domains: {
          algebra: 8,
          'advanced-math': 7,
          'problem-solving-data-analysis': 4,
          'geometry-trigonometry': 3,
        },
        difficulties: { easy: 7, medium: 9, hard: 6 },
      },
      {
        minutes: 35,
        count: 22,
        typed: 5,
        domains: {
          algebra: 7,
          'advanced-math': 8,
          'problem-solving-data-analysis': 3,
          'geometry-trigonometry': 4,
        },
        difficulties: { easy: 2, medium: 7, hard: 13 },
      },
    ],
    easierModule: {
      minutes: 35,
      count: 22,
      typed: 5,
      domains: {
        algebra: 7,
        'advanced-math': 8,
        'problem-solving-data-analysis': 3,
        'geometry-trigonometry': 4,
      },
      difficulties: { easy: 11, medium: 9, hard: 2 },
    },
    harderFrom: 14,
    moreSkills: {},
    hasReference: true,
    appUrl: 'https://bluebook.collegeboard.org/students/download-bluebook',
  },
  act: {
    idFormats: [
      { prefix: 'ACT-MATH-', radix: 10, length: 3 },
      { prefix: 'ACT-OFFICIAL-', radix: 10, length: 3 },
      { prefix: 'ACT-VJ-', radix: 10, length: 4 },
    ],
    modules: [
      {
        minutes: 50,
        count: 45,
        typed: 0,
        domains: {
          'act-number-quantity': 5,
          'act-algebra': 9,
          'act-functions': 8,
          'act-geometry': 8,
          'act-statistics-probability': 6,
          'act-essential-skills': 9,
        },
        difficulties: { easy: 15, medium: 18, hard: 12 },
      },
    ],
    easierModule: null,
    harderFrom: null,
    // ACT also counts averages, areas and volumes as essential skills.
    moreSkills: { 'act-essential-skills': ['act-mean-median', 'act-area-volume'] },
    hasReference: false,
    appUrl: null,
  },
};

export const hasExamTests = (examId) => examId in EXAM_TESTS;

/**
 * How much worse a question is for its place in a new test. The one with the smallest sum is taken, and
 * chance decides between equal ones.
 */
export const PICK_COST = {
  /** It is already in another test of this browser. */
  USED: 1000,
  /** It should have options, but has none, or the other way around. */
  ANSWER_TYPE: 100,
  /** For each step between its difficulty and the wanted one */
  DIFFICULTY: 10,
  /** It has an answer in the question bank. */
  ANSWERED: 5,
  /** For each question about the same skill above FREE_REPEATS */
  SAME_SKILL: 1,
  FREE_REPEATS: 1,
};

export const EXAM_SELECTION = {
  MAX_QUESTIONS: 100,
  /** At first nothing is chosen. */
  PLACE: { domain: '', skill: '', difficulty: '' },
  /** So many questions are shown at first, and so many more after each press of the button */
  SHOWN: 20,
};

export const EXAM_ANSWER = {
  /** The boxes of the real test: five characters, or six with a minus */
  MAX_TYPED_LENGTH: 6,
  /** Letters are only typed by mistake. */
  NOT_ALLOWED: /[^\d.,/−–-]/g,
};

export const EXAM_ANSWER_TYPES = [ANSWER_TYPE.CHOICE, ANSWER_TYPE.TYPED];

/** Attempts are saved under this name, and it is different in each exam. */
export const getExamSessionId = (examId, testId) => `${examId}-${testId}`;
