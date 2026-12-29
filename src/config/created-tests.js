/** What an exercise of the books can be used for in a test. */
export const EXERCISE_KIND = {
  CHOICE: 'choice',
  SHORT: 'short',
  /** Two questions with short answers */
  PAIR: 'pair',
  STATEMENTS: 'statements',
};

/** How many questions an exercise of each kind has. The six statements of one are a single question. */
export const KIND_SIZE = {
  [EXERCISE_KIND.CHOICE]: 4,
  [EXERCISE_KIND.SHORT]: 4,
  [EXERCISE_KIND.PAIR]: 2,
  [EXERCISE_KIND.STATEMENTS]: 6,
};

/** The exercises of a test in its order, as in the real tests since 2013. */
export const TEST_PARTS = [
  { kind: EXERCISE_KIND.CHOICE, count: 9 },
  { kind: EXERCISE_KIND.SHORT, count: 2 },
  { kind: EXERCISE_KIND.STATEMENTS, count: 1 },
  { kind: EXERCISE_KIND.SHORT, count: 4 },
  { kind: EXERCISE_KIND.PAIR, count: 1 },
  { kind: EXERCISE_KIND.STATEMENTS, count: 2 },
];

export const CREATION = {
  /** How many exercises about one topic of the books a test can have. Those of one kind never repeat it. */
  MAX_PER_SKILL: 2,
  /**
   * Topics with more unused exercises are chosen first, so that they don't run out. This is how much
   * chance changes that: 0 is not at all.
   */
  CHANCE: 0.5,
};

/** The question above statements. In the books it is only in the instruction of the chapter. */
export const STATEMENTS_QUESTION = 'Ճի՞շտ են արդյոք հետևյալ պնդումները։';
export const TRUE_STATEMENT = 'Ճիշտ է';

/** The address of a created test holds the numbers of its exercises as one large number. */
export const TEST_CODE = {
  PREFIX: 'SHT',
  /** Every part of an ID is smaller than its number here. Changing them breaks the shared links. */
  LIMITS: { book: 4, chapter: 4, section: 16, number: 64 },
  DIGITS: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
};

/** The tabs of the page with the tests */
export const TESTS_TAB = { REAL: 'real', CREATED: 'created' };
export const TESTS_TAB_KEY = 'tests-tab';
