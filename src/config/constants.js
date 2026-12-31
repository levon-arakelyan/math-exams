/** Languages of the pages and the lessons, as in the `lang` attribute. */
export const LANGUAGE = { ENGLISH: 'en', ARMENIAN: 'hy' };

/** Between the whole part of a number and its decimals */
export const DECIMAL_SEPARATOR = { [LANGUAGE.ENGLISH]: '.', [LANGUAGE.ARMENIAN]: ',' };

/** Texts missing in another language are taken from this one. */
export const SITE_LANGUAGE = LANGUAGE.ENGLISH;

/** The language of the topics of SAT and ACT. This browser remembers the one that was chosen last. */
export const TOPIC_LANGUAGE = { DEFAULT: LANGUAGE.ENGLISH, STORAGE_KEY: 'topics-language' };

export const STATUS = { UNANSWERED: 'unanswered', CORRECT: 'correct', INCORRECT: 'incorrect' };
/** An exercise can also have only some of its answers, all of them right. See joinStatuses. */
export const EXERCISE_STATUS = { ...STATUS, PARTIAL: 'partial' };
export const ANSWER_TYPE = { CHOICE: 'choice', TYPED: 'typed' };

/** The longest text in the search fields */
export const MAX_SEARCH_LENGTH = 50;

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
  /**
   * Everyone with a password: the key of the questions locked with it, and how the server knows them. Names
   * are locked too, and only teachers can open them, because this file is public.
   */
  STUDENT_KEYS_FILE: 'encrypted/students.json',
  /** The names and passwords of the students. Only on this computer, not in git. */
  STUDENTS_FILE: '.students.json',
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
  KEY_FORMAT: 'raw',
  /** Makes the keys for the server from the password. Its salt is that of the site with a prefix. */
  LOGIN: { DERIVATION: 'HKDF', SALT_PREFIX: 'login', TOKEN: 'token', TEACHER: 'teacher' },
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
  /** Each person has a database of their own: this name and their ID. */
  NAME: 'math-exams',
  /** Raising this empties the databases in every browser. The answers come back from the server. */
  VERSION: 1,
  STORE: 'keyval',
  /** The changes that the server doesn't have yet */
  OUTBOX: 'outbox',
  /** The database from before people had their own. The first one to open the site gets what is in it. */
  OLD: { NAME: 'sat-math-prep', VERSION: 2, LOCK: 'move-old-answers' },
  /** The attempt at a test is saved as test-2026-june-1. */
  KEYS: {
    /** What the server sent last: { since, clockOffset } */
    SYNC: 'sync',
    /** The answer to a question is saved as progress/ID, and a created test as created-tests/code. */
    PROGRESS: 'progress',
    TEST: 'test',
    WARNED_TESTS: 'warned-tests',
    CREATED_TESTS: 'created-tests',
    /** The exercises that are chosen for a new test */
    NEW_TEST: 'new-test',
    /** The same two for the tests for teachers */
    CREATED_PAPERS: 'atestavorum-created-tests',
    NEW_PAPER: 'atestavorum-new-test',
    /** The same two for SAT */
    CREATED_SAT: 'sat-created-tests',
    NEW_SAT: 'sat-new-test',
    /** The same two for ACT */
    CREATED_ACT: 'act-created-tests',
    NEW_ACT: 'act-new-test',
  },
};

/** The condition of an exercise stays at the top while its questions scroll. */
export const STICKY_TEXT = {
  /** A text taller than this part of what scrolls would cover too much, so it scrolls away. */
  MAX_SHARE: 0.3,
  /** Set on what scrolls: how much of its top the text covers. Styles use it too. */
  HEIGHT_VARIABLE: '--height-sticky-text',
};

/** The questions of an exercise, next to its condition. The widths are as in BOARD_SIDE. */
export const ANSWER_SIDE = {
  ID: 'answers',
  MAIN_MIN: 350,
  SIDE_MIN: 350,
  SIDE_DEFAULT: 50,
  STORAGE_KEY: 'answers-width',
};

/** The page is not made narrower than this, in pixels. The same as --width-min-page in tokens.css. */
export const MIN_PAGE_WIDTH = 350;

/** Where the page has one column, as in styles/layout.css. */
export const NARROW_SCREEN = '(max-width: 64rem)';
/** The element with the contents of a question bank, and the key of its state */
export const BANK_PANEL_ID = 'bank-panel';
/** Phones, as in styles/topics-page.css */
export const PHONE_SCREEN = '(max-width: 48rem)';

export const EXERCISE = {
  /** Answers are shown in the first of these numbers of columns that fits. */
  OPTION_COLUMNS: [4, 2, 1],
  /** Those of a question that is not in an exercise are always below each other. */
  SEPARATE_OPTION_COLUMNS: [1],
  /** What the numbers of an ID such as SHT-1-1-1-7 are, in its order. */
  ID_PARTS: ['book', 'chapter', 'section', 'number'],
  ID_SEPARATOR: '-',
  /** Between the same numbers on the page, as 1.1.1.7. Books have their names from `placeBooks`. */
  PLACE_SEPARATOR: '.',
  /** Books 3, 4, and 5 are those of 2014. The names of all are in `books` of the locales. */
  BOOKS: ['1', '2', '3', '4', '5'],
  /** When they were published. Books 1 and 2 are both for the exams of 2018. */
  BOOK_YEARS: { 1: 2017, 2: 2018, 3: 2014, 4: 2014, 5: 2014 },
  CHAPTERS: ['1', '2', '3'],
};

/**
 * With false, nobody has the library and the buttons for downloading PDFs. With true, only teachers do:
 * see storage/access.js.
 */
export const IS_DOWNLOAD_ON = true;

/** The book, the chapter, the section and the number above a question of Միասնական. `true` shows them again. */
export const IS_EXERCISE_PATH_ON = false;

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
  /** Between the names of the filters, in the PDF and in the modal */
  FILTER_SEPARATOR: ' · ',
  /** Pixels left free below the answers, because printed heights are rounded differently. */
  ANSWER_PAGE_RESERVE: 8,
};

/** What the PDF of a question bank by topic can be about, in the order of the download modal. */
export const DOWNLOAD_SCOPE = { TOPIC: 'topic', CATEGORY: 'category', ALL: 'all' };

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

/** The row with the numbers of a section above an exercise, in pixels. */
export const NUMBER_ROW = {
  /** The smallest width of a number. It is wider where it is pressed with a finger. */
  MIN_WIDTH: 33,
  MIN_WIDTH_NARROW: 40,
  /** Instead of both, if there are numbers longer than MAX_SHORT_NUMBER */
  MIN_WIDTH_WIDE: 46,
  MAX_SHORT_NUMBER: 999,
  /** For whole places in the books, such as Հ1.1.10.12 */
  MIN_WIDTH_PLACE: 78,
  GAP: 5,
  /** The width of the buttons at both ends */
  ARROW: 30,
};

/** How long a downloaded file is kept in memory, in milliseconds. Large ones take a while to save. */
export const REVOKE_DELAY = 60 * 1000;

/** Space left around a section when the list of the sections scrolls to it, in pixels. */
export const SECTION_SCROLL_SPACE = 12;

/** A part is being read once its start is this near to the top of what scrolls, in pixels. */
export const SCROLL_SPY_SPACE = 40;

/** The panel of the pages with topics. It is also the key under which they remember it. */
export const TOPICS_PANEL_ID = 'topics-panel';

/** The parts of a lesson. They are also the IDs of their elements. */
export const LESSON_PART = {
  IDEA: 'idea',
  RULES: 'rules',
  TYPES: 'types',
  EXAMPLES: 'examples',
  MISTAKES: 'mistakes',
};
