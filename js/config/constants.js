const PROJECT_ROOT = new URL('../../', import.meta.url);
const fromRoot = (path) => new URL(path, PROJECT_ROOT).href;

/** Languages of the exam pages and the lessons, as in the `lang` attribute. */
export const LANGUAGE = { ENGLISH: 'en', ARMENIAN: 'hy' };

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const STATUS = { UNANSWERED: 'unanswered', CORRECT: 'correct', INCORRECT: 'incorrect' };
export const ANSWER_TYPE = { CHOICE: 'choice', TYPED: 'typed' };

/** The question bank on disk. Paths are relative to the project folder. */
export const BANK = {
  SCHEMA_VERSION: 1,
  JSON_INDENT: 2,
  /** Readable files, only on this computer. The site reads the copies in VAULT.DIR. */
  DATA_DIR: 'data',
  /** Uploaded PDFs are SAT questions. The folder of each exam is set in exams.js. */
  UPLOAD_DIR: 'data/sat',
  IMAGES_DIR: 'images',
  QUESTIONS_FILE: 'questions.json',
  /** The lessons of the Topics page by language. Their list is in topics.js. */
  TOPICS_FILES: {
    [LANGUAGE.ENGLISH]: 'data/topics/topics.json',
    [LANGUAGE.ARMENIAN]: 'data/topics/topics.hy.json',
  },
  /** LaTeX you typed for bitmap formulas, by image fingerprint, so you only type it once. */
  FORMULAS_FILE: 'formulas.json',
  toUrl: fromRoot,
  /** Must all exist in the folder the user picks, so we never write into a wrong folder. */
  PROJECT_MARKERS: { file: 'index.html', directories: ['js', 'data'] },
  PICKER_ID: 'sat-math-project',
};

/** The encrypted copy of the question bank. Made by tools/vault.mjs. */
export const VAULT = {
  DIR: 'encrypted',
  KEY_FILE: 'encrypted/key.json',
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

/** Browsers allow saving to a folder only on https or on this host. */
export const LOCAL_HOST = 'localhost';

export const IMAGE = {
  MIME: 'image/webp',
  EXTENSION: 'webp',
  /** 1 makes Chromium encode losslessly, which suits graphs and line art. */
  QUALITY: 1,
  /** Types of all pictures the site shows, by file extension. */
  MIME_BY_EXTENSION: { webp: 'image/webp', svg: 'image/svg+xml' },
};

export const BROWSER_DB = {
  NAME: 'sat-math-prep',
  /** Raising this empties the database (answers and the remembered folder) in every browser. */
  VERSION: 2,
  STORE: 'keyval',
  KEYS: { FOLDER: 'project-folder', PROGRESS: 'progress' },
};

export const PDF = {
  MIME: 'application/pdf',
  FILE_EXTENSION: '.pdf',
  WORKER_URL: fromRoot('vendor/pdfjs/pdf.worker.min.mjs'),
  CMAP_URL: fromRoot('vendor/pdfjs/cmaps/'),
  FONTS_URL: fromRoot('vendor/pdfjs/standard_fonts/'),
  WASM_URL: fromRoot('vendor/pdfjs/wasm/'),
  ICC_URL: fromRoot('vendor/pdfjs/iccs/'),
  /** Rendered pixels per PDF point for pictures. Higher is sharper but makes larger files. */
  RENDER_SCALE: 3,
  /** CSS pixels per PDF point (96 dpi / 72 dpi): pictures show at their printed size. */
  CSS_PX_PER_POINT: 96 / 72,
  WHITE: '#ffffff',
};

/** Layout of the question PDFs. All distances are in PDF points. */
/**
 * Some PDFs use a font that has no drawing for the minus sign, so graphs lose the minus signs of
 * their axis numbers. The bar is measured in font sizes from the start of the text's baseline.
 */
export const LOST_MINUS = Object.freeze({
  PATTERN: /^\u0000(?=\d)/,
  LEFT: 0.05,
  RIGHT: 0.52,
  BOTTOM: 0.32,
  TOP: 0.385,
  COLOR: '#000',
});

export const PDF_LAYOUT = {
  LINE_TOLERANCE: 2,
  WORD_GAP: 1.2,
  COLUMN_TOLERANCE: 3,
  MARGIN_TOLERANCE: 3,
  TEXT_ASCENT: 8,
  TEXT_DESCENT: 2.5,
  /** Text turned by more than this (in radians) is an axis label. */
  MIN_TEXT_ANGLE: 0.05,
  /** A larger empty gap than this between two lines starts a new paragraph. */
  PARAGRAPH_GAP: 7,
  /** Lines indented by more than this are centered, such as table captions. */
  CENTERED_INDENT: 25,
  /** A formula alone on a line that ends this far from the right edge is displayed separately. */
  DISPLAY_MARGIN: 150,
  /** How far exponents in plain text are raised, and how close they follow their base. */
  EXPONENT_RISE: { MIN: 1.5, MAX: 7 },
  EXPONENT_GAP: 1.2,
  /** Rectangles thinner than this are rules: fraction bars, underlines, table borders. */
  RULE_THICKNESS: 2,
  RULE_JOIN: 1.5,
  UNDERLINE_DISTANCE: 4,
  /** Glyphs closer than this belong to one formula (in em of the glyph). */
  FORMULA_GAP_X: 0.8,
  FORMULA_GAP_Y: 1,
  /** Room above and below a fraction bar where its parts are looked for (in points). */
  BAR_REACH: 5,
  /** Fraction bars are printed this far above the baseline of the text line they are on. */
  BAR_ABOVE_BASELINE: 3,
  BAR_ON_LINE_TOLERANCE: 2,
  /** A line at most this far above letters is printed over them, as in the name of a segment. */
  OVERLINE_GAP: 4,
  /** Symbols of a formula stand on a text line when they are this close to its baseline. */
  BASELINE_TOLERANCE: 1,
  /** Images up to this height are treated as formulas, taller ones as pictures. */
  MAX_FORMULA_HEIGHT: 60,
  /** Labels this close to a drawing (axis numbers, point names) are part of it. */
  PICTURE_LABEL_GAP: 28,
  PICTURE_JOIN: 8,
  /** Filled and outlined shapes above this "font size" are chart bars and dots, not letters. */
  MAX_FONT_SIZE: 40,
  CROP_PADDING: 3,
  /** In a PDF with one fragment per word, spaces inside fragments are kerning mistakes. */
  MAX_SPACED_FRAGMENTS: 0.1,
};

/** Fixed labels in the PDFs, written without spaces because the PDF splits words unpredictably. */
export const PDF_LABELS = {
  ID_PATTERN: /^QuestionID:([a-z0-9]+)/i,
  DOMAIN: 'Domain',
  SKILL: 'Skill',
  DIFFICULTY: 'Difficulty',
  QUESTION: 'Question',
  ANSWER: 'Answer',
  CORRECT_ANSWER: 'CorrectAnswer:',
  CORRECT_ANSWER_PATTERN: /^\s*Correct\s*Answer\s*:\s*/i,
  RATIONALE: 'Rationale',
  BARE_OPTION: /^[A-D]\.$/,
  /** Some questions have no "Correct Answer" line; the explanation then starts with it. */
  CHOICE_IN_EXPLANATION: /^Choice ([A-D]) is (?:the )?correct/,
  VALUE_IN_EXPLANATION: /^The correct answer is (\$[^$]+\$|-?[\d.,/]*\d)(?=[.,;]?\s|\.?$)/,
  BULLET: '•',
  /** "I. The mean", "2. The median": statements the options refer to. */
  ROMAN_STATEMENT: /^I{1,3}\. /,
  NUMBERED_STATEMENT: /^\d\. /,
  SENTENCE_END: /[.?!:]$/,
  LOWERCASE_START: /^[a-z]/,
};

/** Spacing mistakes left by line breaks and word-by-word placement, as [pattern, replacement]. */
export const TEXT_CORRECTIONS = [
  [/(?<!\\)__ __/g, ' '],
  [/(?<!\\)____/g, ''],
  // No space before punctuation, except in ".5" and "1 : 2".
  [/ +(?=[.,;?!)](?!\d))/g, ''],
  [/(?<!\d) +(?=:)/g, ''],
  [/([a-z])- (?!(?:and|or|to)\b)(?=[a-z])/g, '$1-'],
  [/\$ ?– ?\$/g, '$$–$$'],
];

export const PART_NAMES = { FORMULA: 'formula', FIGURE: 'figure' };

/** The language of the Topics page. This browser remembers the one that was chosen last. */
export const TOPIC_LANGUAGE = { DEFAULT: LANGUAGE.ARMENIAN, STORAGE_KEY: 'topics-language' };

/** Also the values of aria-sort. */
export const SORT_DIRECTION = { ASCENDING: 'ascending', DESCENDING: 'descending' };

/** The list of all topics. It is sorted by name, by category, or by the ID of an exam. */
export const TOPIC_LIST = { NAME_KEY: 'name', CATEGORY_KEY: 'category' };

/** The order of the topics when the page is opened. */
export const DEFAULT_TOPIC_SORT = { key: TOPIC_LIST.NAME_KEY, direction: SORT_DIRECTION.ASCENDING };

/** Exercises show their answers in the first of these numbers of columns that fits. */
export const EXERCISE = { OPTION_COLUMNS: [4, 2, 1] };

/** The PDF for students. Its look is in css/print.css. */
export const PRINT = {
  /** Larger PDFs are slow to prepare, so the app asks first. */
  CONFIRM_ABOVE: 100,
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

export const ANSWER_CHECK = {
  EPSILON: 1e-9,
  /** SAT rule: 2/3 may be typed as 0.666 or 0.667, but not as 0.67. */
  MIN_ROUNDED_DECIMALS: 3,
  /** Fractions that end within this many decimals must be typed exactly. */
  MAX_EXACT_DECIMALS: 4,
};
