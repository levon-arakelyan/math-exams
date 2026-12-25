export const CALCULATOR_ID = 'calculator';

/** The keys of the calculator. The values are also the names of their labels in common.json. */
export const KEY = {
  ROOT: 'root',
  BACKSPACE: 'backspace',
  GRAND_TOTAL: 'grandTotal',
  MEMORY_RECALL: 'memoryRecall',
  MEMORY_SUBTRACT: 'memorySubtract',
  MEMORY_ADD: 'memoryAdd',
  DIVIDE: 'divide',
  MULTIPLY: 'multiply',
  SUBTRACT: 'subtract',
  ADD: 'add',
  PERCENT: 'percent',
  CLEAR_ENTRY: 'clearEntry',
  CLEAR_ALL: 'clearAll',
  POINT: 'point',
  EQUALS: 'equals',
  AUTO_REPLAY: 'autoReplay',
  CHECK_PREVIOUS: 'checkPrevious',
  CHECK_NEXT: 'checkNext',
  /** Not on the calculator: the replay presses it to go on. */
  REPLAY_NEXT: 'replayNext',
};

/** Looks of the keys, as classes. */
export const KEY_LOOK = {
  NUMBER: 'is-number',
  CLEAR_ALL: 'is-clear-all',
  SMALL: 'is-small',
  WORDS: 'is-small is-words',
};

const digits = (text) => ({ key: text, text, look: KEY_LOOK.NUMBER });

/**
 * The rows of keys, from top to bottom. Those without a text or formula have an icon in
 * ICONS.SIGNS. A tall key also takes the place below it.
 */
export const KEY_ROWS = [
  [
    { key: KEY.ROOT, formula: '\\sqrt{\\phantom{00}}', look: KEY_LOOK.SMALL },
    { key: KEY.AUTO_REPLAY, text: 'AUTO\nREPLAY', look: KEY_LOOK.WORDS },
    { key: KEY.CHECK_PREVIOUS, text: 'CHECK\n←', look: KEY_LOOK.WORDS },
    { key: KEY.CHECK_NEXT, text: 'CHECK\n→', look: KEY_LOOK.WORDS },
    { key: KEY.BACKSPACE, text: '00→0', look: KEY_LOOK.SMALL },
  ],
  [
    { key: KEY.GRAND_TOTAL, text: 'GT' },
    { key: KEY.MEMORY_RECALL, text: 'MRC' },
    { key: KEY.MEMORY_SUBTRACT, text: 'M−' },
    { key: KEY.MEMORY_ADD, text: 'M+' },
    { key: KEY.DIVIDE },
  ],
  [
    { key: KEY.PERCENT },
    digits('7'),
    digits('8'),
    digits('9'),
    { key: KEY.MULTIPLY },
  ],
  [
    { key: KEY.CLEAR_ENTRY, text: 'CE' },
    digits('4'),
    digits('5'),
    digits('6'),
    { key: KEY.SUBTRACT },
  ],
  [
    { key: KEY.CLEAR_ALL, text: 'AC', look: KEY_LOOK.CLEAR_ALL },
    digits('1'),
    digits('2'),
    digits('3'),
    { key: KEY.ADD, isTall: true },
  ],
  [
    digits('0'),
    digits('00'),
    { key: KEY.POINT, text: '.', look: KEY_LOOK.NUMBER },
    { key: KEY.EQUALS },
  ],
];

/** Keys of the keyboard, besides the digits. */
export const KEYBOARD = {
  '+': KEY.ADD,
  '-': KEY.SUBTRACT,
  '*': KEY.MULTIPLY,
  '/': KEY.DIVIDE,
  '%': KEY.PERCENT,
  '.': KEY.POINT,
  ',': KEY.POINT,
  '=': KEY.EQUALS,
  Enter: KEY.EQUALS,
  Backspace: KEY.BACKSPACE,
  Delete: KEY.CLEAR_ENTRY,
};

/** What the screen shows next to the number. */
export const INDICATOR = {
  MEMORY: 'M',
  GRAND_TOTAL: 'GT',
  ERROR: 'E',
  REPLAY: 'REPLAY',
  ANSWER: 'ANS',
};

export const STEPS = {
  /** 1 is shown as 01. */
  NUMBER_LENGTH: 2,
  /** How long the replay shows each step, in milliseconds. */
  REPLAY_DELAY: 1000,
};

export const CALCULATION = {
  SCREEN_DIGITS: 12,
  /** More than on the screen, so that 1 ÷ 3 × 3 is 1. */
  DECIMALS: 24,
  GROUP_SEPARATOR: '\u2009',
};
