import { BANK, LANGUAGE, VAULT } from './constants.js';

/** Where the admin page saves. The key of an admin must be allowed to change this repository. */
export const REPOSITORY = {
  API: 'https://api.github.com',
  API_VERSION: '2022-11-28',
  PATH: 'levon-arakelyan/math-exams',
  BRANCH: 'main',
  ACTIONS_URL: 'https://github.com/levon-arakelyan/math-exams/actions',
};

/** Encrypted files as they are in the repository. */
export const toRepositoryPath = (file) =>
  `${VAULT.PUBLIC_DIR}/${file === VAULT.KEY_FILE ? file : VAULT.toEncryptedPath(file)}`;

export const HTTP = { UNAUTHORIZED: 401, FORBIDDEN: 403, NOT_FOUND: 404, CONFLICT: 409, INVALID: 422 };

/** What can go wrong with GitHub. Also keys of the texts. */
export const GITHUB_ERROR = {
  KEY: 'key',
  FORBIDDEN: 'forbidden',
  MISSING: 'missing',
  MOVED: 'moved',
  OTHER: 'other',
};

export const ADMIN = {
  /** Of the page itself. Topics and lessons are in the languages of their exam. */
  LANGUAGE: LANGUAGE.ARMENIAN,
  /** The GitHub key is forgotten when the browser tab is closed. */
  KEY_STORAGE: 'admin-github-key',
  /** If others publish at the same moment, it is tried again this many times. */
  PUBLISH_ATTEMPTS: 4,
  COMMIT_PREFIX: 'Admin:',
  MAX_NAMES_IN_COMMIT: 5,
  QUESTIONS_PER_PAGE: 20,
  /** IDs of topics are parts of addresses. */
  ID_PATTERN: '[a-z0-9]+(-[a-z0-9]+)*',
  /** Names of pictures, as in ![name]. */
  PICTURE_NAME: /[^\w-]+/g,
  PICTURES_DIR: `${BANK.DATA_DIR}/topics/images`,
  /** Pictures wider than this are shown smaller, in pixels. */
  MAX_PICTURE_WIDTH: 480,
};

/** Parts of a lesson that can be shown only for some of its exams. */
export const LESSON_PARTS = ['rules', 'types', 'examples', 'mistakes'];

export const PROBLEM = {
  EMPTY_CATEGORY: 'emptyCategory',
  CATEGORY_NAME: 'categoryName',
  NAME: 'name',
  SUMMARY: 'summary',
  LESSON: 'lesson',
  IDEA: 'idea',
  NO_RULES: 'noRules',
  NO_EXAMPLES: 'noExamples',
  EMPTY_PART: 'emptyPart',
  FORMULA: 'formula',
  DOLLAR: 'dollar',
  PICTURE: 'picture',
  QUESTION: 'question',
};
