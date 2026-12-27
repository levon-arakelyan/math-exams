/** Languages of the pages and the lessons, as in the `lang` attribute. */
export const LANGUAGE = { ENGLISH: 'en', ARMENIAN: 'hy' };

/** The language of the header and the password form. Texts missing in a language are taken from it. */
export const SITE_LANGUAGE = LANGUAGE.ENGLISH;

/** The language of the topics of SAT and ACT. This browser remembers the one that was chosen last. */
export const TOPIC_LANGUAGE = { DEFAULT: LANGUAGE.ENGLISH, STORAGE_KEY: 'topics-language' };

export const STATUS = { UNANSWERED: 'unanswered', CORRECT: 'correct', INCORRECT: 'incorrect' };
export const ANSWER_TYPE = { CHOICE: 'choice', TYPED: 'typed' };

/** The question bank on disk. Paths are relative to the project folder. */
export const BANK = {
  JSON_INDENT: 2,
  /** Readable files, only on this computer. The site reads the copies in VAULT.DIR. */
  DATA_DIR: 'data',
  QUESTIONS_FILE: 'questions.json',
  /** The names, order and grouping of the topics. See services/topic-structure.js. */
  STRUCTURE_FILE: 'data/topics/structure.json',
  /** The lessons of the Topics page by language. */
  TOPICS_FILES: {
    [LANGUAGE.ENGLISH]: 'data/topics/topics.json',
    [LANGUAGE.ARMENIAN]: 'data/topics/topics.hy.json',
  },
};

/** The encrypted copy of the question bank. Made by tools/vault.mjs. */
export const VAULT = {
  /** Vite copies everything in this folder to the site, without the folder's own name. */
  PUBLIC_DIR: 'public',
  DIR: 'encrypted',
  KEY_FILE: 'encrypted/key.json',
  /** How the files were after the last encrypt or decrypt. Only on this computer, not in git. */
  STATE_FILE: '.vault-state.json',
  toEncryptedPath: (path) => `${path.replace(BANK.DATA_DIR, VAULT.DIR)}${VAULT.EXTENSION}`,
  toReadablePath: (path) =>
    path.replace(VAULT.DIR, BANK.DATA_DIR).slice(0, -VAULT.EXTENSION.length),
  EXTENSION: '.enc',
  STORAGE_KEY: 'questions-password',
  PASSWORD_VARIABLE: 'QUESTIONS_PASSWORD',
  CIPHER: 'AES-GCM',
  KEY_BITS: 256,
  IV_BYTES: 12,
  KEY_DERIVATION: 'PBKDF2',
  HASH: 'SHA-256',
  ITERATIONS: 600000,
  SALT_BYTES: 16,
  COMPRESSION: 'gzip',
  /** Without characters that look alike, such as l, 1, o and 0. */
  PASSWORD: { ALPHABET: 'abcdefghjkmnpqrstuvwxyz23456789', GROUPS: 4, GROUP_LENGTH: 5 },
};

/** Types of all pictures the site shows, by file extension. */
export const PICTURE_TYPES = { webp: 'image/webp', svg: 'image/svg+xml' };

export const BROWSER_DB = {
  NAME: 'sat-math-prep',
  /** Raising this empties the database (the saved answers) in every browser. */
  VERSION: 2,
  STORE: 'keyval',
  /** The attempt at a test is saved as test-2026-june-1. */
  KEYS: { PROGRESS: 'progress', TEST: 'test' },
};

/** Where the page has one column, as in styles/layout.css. */
export const NARROW_SCREEN = '(max-width: 64rem)';

/** Also the values of aria-sort. */
export const SORT_DIRECTION = { ASCENDING: 'ascending', DESCENDING: 'descending' };

/** The list of topics. It is sorted by one of these. */
export const TOPIC_LIST = {
  NAME_KEY: 'name',
  CATEGORY_KEY: 'category',
  COUNT_KEY: 'count',
};

/** The order of the topics when the page is opened: by name, or as they should be learned. */
export const TOPIC_SORT = {
  BY_NAME: { key: TOPIC_LIST.NAME_KEY, direction: SORT_DIRECTION.ASCENDING },
  LEARNING_ORDER: null,
};

export const EXERCISE = {
  /** Answers are shown in the first of these numbers of columns that fits. */
  OPTION_COLUMNS: [4, 2, 1],
  /** What the numbers of an ID such as SHT-1-1-1-7 are, in its order. */
  ID_PARTS: ['book', 'chapter', 'section', 'number'],
  ID_SEPARATOR: '-',
  BOOKS: ['1', '2'],
  CHAPTERS: ['1', '2', '3'],
};

/** The PDF for students. Its look is in styles/print.css. */
export const PRINT = {
  /** PDFs with more questions are slow to prepare, so the app tells it before. */
  LARGE_ABOVE: 100,
  /** Options are printed in two columns when no line of them is longer than this, as stored. */
  SHORT_OPTION_LENGTH: 40,
  /** Columns for the options of an exercise, by the length of the longest one as printed. */
  EXERCISE_OPTION_COLUMNS: [
    { columns: 4, maxLength: 14 },
    { columns: 2, maxLength: 40 },
    { columns: 1, maxLength: Infinity },
  ],
  MAX_ANSWER_COLUMNS: 5,
  /** Rows of exercises are wider: they hold the answers of several questions. */
  MAX_EXERCISE_ANSWER_COLUMNS: 2,
  MIN_ANSWERS_PER_COLUMN: 10,
  /** Pixels left free below the answers, because printed heights are rounded differently. */
  ANSWER_PAGE_RESERVE: 8,
};

/** The options of the download modal, in its order. */
export const PRINT_OPTION = {
  SHUFFLE: 'shuffle',
  SHUFFLE_ANSWERS: 'shuffleAnswers',
  ANSWERS: 'answers',
  SOLUTIONS: 'solutions',
  BORDERS: 'borders',
  PAGE_BREAKS: 'pageBreaks',
};

export const PRINT_PLACEMENT = { AFTER_QUESTION: 'afterQuestion', AT_END: 'atEnd' };
export const PRINT_BORDER = { LINE: 'line', BOX: 'box' };
/** Whole questions move to the next page when they don't fit, separate ones have their own pages. */
export const PRINT_PAGE_BREAK = { ANYWHERE: 'anywhere', WHOLE: 'whole', SEPARATE: 'separate' };

/** What can be chosen for an option. The others are only checkboxes. */
export const PRINT_CHOICES = {
  [PRINT_OPTION.ANSWERS]: Object.values(PRINT_PLACEMENT),
  [PRINT_OPTION.SOLUTIONS]: Object.values(PRINT_PLACEMENT),
  [PRINT_OPTION.BORDERS]: Object.values(PRINT_BORDER),
  [PRINT_OPTION.PAGE_BREAKS]: Object.values(PRINT_PAGE_BREAK),
};

/** The download modal when the site is opened. Required options have no checkbox. */
export const DEFAULT_PRINT_OPTIONS = {
  [PRINT_OPTION.SHUFFLE]: { isChecked: false },
  [PRINT_OPTION.SHUFFLE_ANSWERS]: { isChecked: false },
  [PRINT_OPTION.ANSWERS]: { isChecked: true, choice: PRINT_PLACEMENT.AT_END },
  [PRINT_OPTION.SOLUTIONS]: { isChecked: false, choice: PRINT_PLACEMENT.AT_END },
  [PRINT_OPTION.BORDERS]: { isChecked: true, choice: PRINT_BORDER.BOX },
  [PRINT_OPTION.PAGE_BREAKS]: {
    isRequired: true,
    isChecked: true,
    choice: PRINT_PAGE_BREAK.ANYWHERE,
  },
};

export const ANSWER_CHECK = {
  EPSILON: 1e-9,
  /** SAT rule: 2/3 may be typed as 0.666 or 0.667, but not as 0.67. */
  MIN_ROUNDED_DECIMALS: 3,
  /** Fractions that end within this many decimals must be typed exactly. */
  MAX_EXACT_DECIMALS: 4,
};

/** The row of squares under a question. */
export const NAVIGATOR = {
  /** An odd number keeps the current one in the middle. */
  MAX_SQUARES: 15,
  /** With fewer squares, dots at both ends would leave almost no numbers. */
  MIN_SQUARES_WITH_DOTS: 5,
};
