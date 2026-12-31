/** The answers of each person are kept on the server in server/, so that all their devices have them. */
export const SYNC = {
  /** The address of the server. Without it (null) answers stay in the browser. */
  ADDRESS: 'https://math-exams-sync.levonarakelyan16102002.workers.dev',
  PATH: '/sync',
  /** Only for teachers: all students, or one of them with /ID after it */
  STUDENTS_PATH: '/students',
  /** Changes made soon after each other are sent together. In milliseconds, as the next ones. */
  DELAY: 1500,
  RETRY_DELAY: 60_000,
  /** How long leaving the site waits for the last changes */
  LAST_SEND_TIMEOUT: 4000,
  /** The most in one request. The rest is sent in the next ones. */
  MAX_CHANGES: 200,
  MAX_REQUEST_CHARS: 500_000,
  /** Browsers finish a request of a closed page only if it is small. */
  MAX_LAST_REQUEST_CHARS: 50_000,
  /** The key of a created test has its code, with all its questions. */
  MAX_KEY_CHARS: 2000,
  MAX_VALUE_CHARS: 200_000,
  /** The answers of a removed student stay for this time, in case the student comes back. */
  KEPT_DAYS: 90,
};

export const SYNC_STATUS = { OFF: 'off', SENDING: 'sending', SAVED: 'saved', WAITING: 'waiting' };

/** The owner of the site password. The others have random IDs. */
export const OWNER_ID = 'owner';

/** The exam of a question by how its ID begins. All others are of SAT. */
export const QUESTION_EXAMS = [
  { examId: 'miasnakan', prefix: 'SHT-' },
  { examId: 'act', prefix: 'ACT-' },
  { examId: 'atestavorum', prefix: 'ATB-' },
];
export const DEFAULT_QUESTIONS_EXAM = 'sat';

export const DAY = 24 * 60 * 60 * 1000;
