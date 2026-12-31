/** The messages that people write with the button at the bottom of all pages. Teachers read them. */
export const FEEDBACK = {
  PATH: '/messages',
  /** With { id, isDone } a teacher marks a message. */
  DONE_PATH: '/messages/done',
  /** How many messages are not done yet */
  COUNT_PATH: '/messages/count',
  MAX_TEXT: 2000,
  /** The address can have the code of a created test. */
  MAX_PAGE: 2500,
  MAX_DEVICE: 400,
  MAX_QUESTIONS: 10,
  MAX_QUESTION_ID: 100,
  /** Of one person */
  MAX_PER_DAY: 20,
  /** The newest ones on the page of the messages */
  MAX_SHOWN: 300,
};

export const FEEDBACK_TYPE = { PROBLEM: 'problem', QUESTION: 'question', SUGGESTION: 'suggestion' };
export const FEEDBACK_TYPES = Object.values(FEEDBACK_TYPE);

/** The tabs of the page with the messages */
export const FEEDBACK_VIEW = { NEW: 'new', DONE: 'done' };

/** What the server answers after MAX_PER_DAY messages */
export const TOO_MANY_REQUESTS = 429;
