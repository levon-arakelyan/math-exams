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

/** The kinds in the order of a test that doesn't have the structure of the real ones. */
export const KIND_ORDER = [
  EXERCISE_KIND.CHOICE,
  EXERCISE_KIND.SHORT,
  EXERCISE_KIND.PAIR,
  EXERCISE_KIND.STATEMENTS,
];

/** A test whose exercises are chosen by the user: any of them, or as many of each kind as in a real one */
export const SELECTION_MODE = { FREE: 'free', FULL: 'full' };

/** The tabs of the page where the exercises are chosen, on screens where only one of them fits */
export const SELECTION_VIEW = { EXERCISES: 'exercises', SUMMARY: 'summary' };

export const SELECTION = {
  /**
   * The suggested time for one answer, in seconds. Each of the six statements of an exercise is an answer.
   * For a whole test it is as much as in the real ones.
   */
  SECONDS: {
    [EXERCISE_KIND.CHOICE]: 80,
    [EXERCISE_KIND.SHORT]: 180,
    [EXERCISE_KIND.PAIR]: 180,
    [EXERCISE_KIND.STATEMENTS]: 180,
  },
  /** The most answers in a test, each a point. Each of the six statements of an exercise is one. */
  MAX_POINTS: 100,
  /** At first no place in the books is chosen. With a `number` it is only one exercise. */
  PLACE: { book: '', chapter: '', section: '', number: '' },
  /** The most random exercises that can be added at once */
  MAX_RANDOM: 9999,
};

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
  /**
   * Every part of an ID is smaller than its number in `LIMITS`. A code has the first format where all its
   * exercises fit, and begins with the `MARK` of that format. Changing them breaks the shared links.
   */
  FORMATS: [
    { MARK: '', LIMITS: { book: 4, chapter: 4, section: 16, number: 64 } },
    { MARK: '_', LIMITS: { book: 16, chapter: 4, section: 16, number: 128 } },
  ],
  /**
   * After the mark of the format, if the test has another number of exercises or minutes than the real
   * ones. Then the number also holds the minutes.
   */
  FREE_MARK: '-',
  /** The minutes are smaller than this. */
  MINUTES_LIMIT: 10000,
  DIGITS: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
};

/** The tabs of the page with the tests, in its order */
export const TESTS_TAB = { REAL: 'real', MOCK: 'mock', CREATED: 'created' };
export const TESTS_TAB_KEY = 'tests-tab';
