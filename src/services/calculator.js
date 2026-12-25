import createBig from 'big.js';
import { CALCULATION, KEY } from '../config/calculator.js';
import { CHECKS, NO_STEPS, recordStep } from './calculatorSteps.js';

const Big = createBig();
Big.DP = CALCULATION.DECIMALS;

const ZERO = new Big(0);
const HUNDRED = new Big(100);
/** Numbers from here on don't fit on the screen, even rounded. */
const LIMIT = new Big(10).pow(CALCULATION.SCREEN_DIGITS).minus(0.5);

const OPERATIONS = {
  [KEY.ADD]: (a, b) => a.plus(b),
  [KEY.SUBTRACT]: (a, b) => a.minus(b),
  [KEY.MULTIPLY]: (a, b) => a.times(b),
  [KEY.DIVIDE]: (a, b) => a.div(b),
};

/**
 * `value` is the number on the screen. While it is typed, `typed` is its text, otherwise null.
 * `first` and `operator` wait for the second number, and `hasSecond` tells if there is one.
 * Right after `=`, `repeated` is its { operator, second }, which the next `=` uses again.
 */
export const INITIAL_STATE = {
  value: ZERO,
  typed: null,
  first: null,
  operator: null,
  hasSecond: false,
  repeated: null,
  memory: ZERO,
  grandTotal: ZERO,
  hasError: false,
  lastKey: null,
  ...NO_STEPS,
};

const countDigits = (text) => text.replace(/\D/g, '').length;

function type(state, text) {
  return { ...state, typed: text, value: new Big(text), hasSecond: true };
}

function typeDigits(state, digits) {
  const typed = state.typed ?? '0';
  if (typed === '0') return type(state, String(Number(digits)));
  const free = CALCULATION.SCREEN_DIGITS - countDigits(typed);
  return type(state, typed + digits.slice(0, free));
}

/** Puts a calculated number on the screen. */
const show = (state, value) => ({ ...state, value, typed: null, hasSecond: true });

/** Calculates what is waiting. Without a second number, the one on the screen is used twice. */
function finish(state, value = state.value) {
  if (!state.operator) return show(state, state.value);
  const result = OPERATIONS[state.operator](state.first, value);
  return { ...show(state, result), first: null, operator: null };
}

const addToGrandTotal = (state) => ({ ...state, grandTotal: state.grandTotal.plus(state.value) });

function chooseOperator(state, operator) {
  const ready = state.operator && state.hasSecond ? finish(state) : state;
  return { ...ready, first: ready.value, operator, typed: null, hasSecond: false };
}

/** 200 + 10 % is 220, 200 × 10 % is 20, and 10 % alone is 0.1. */
function takePercent(state) {
  const part = state.value.div(HUNDRED);
  if (!state.operator) return show(state, part);
  const isPartOfFirst = state.operator === KEY.ADD || state.operator === KEY.SUBTRACT;
  return addToGrandTotal(finish(state, isPartOfFirst ? state.first.times(part) : part));
}

/** Calculates, or repeats the last calculation with the number on the screen. */
function takeEquals(state) {
  const { operator, value, repeated } = state;
  if (operator) {
    return { ...addToGrandTotal(finish(state)), repeated: { operator, second: value } };
  }
  if (!repeated) return finish(state);
  return addToGrandTotal(show(state, OPERATIONS[repeated.operator](value, repeated.second)));
}

function addToMemory(state, sign) {
  const ready = finish(state);
  return { ...ready, memory: ready.memory.plus(ready.value.times(sign)) };
}

const ACTIONS = {
  [KEY.POINT]: (state) => {
    const typed = state.typed ?? '0';
    return typed.includes('.') ? state : type(state, `${typed}.`);
  },
  [KEY.BACKSPACE]: (state) =>
    state.typed === null ? state : type(state, state.typed.slice(0, -1) || '0'),
  [KEY.CLEAR_ENTRY]: (state) => type(state, '0'),
  [KEY.CLEAR_ALL]: ({ memory }) => ({ ...INITIAL_STATE, memory }),
  [KEY.ROOT]: (state) => show(state, state.value.sqrt()),
  [KEY.PERCENT]: takePercent,
  [KEY.EQUALS]: takeEquals,
  [KEY.MEMORY_ADD]: (state) => addToMemory(state, 1),
  [KEY.MEMORY_SUBTRACT]: (state) => addToMemory(state, -1),
  [KEY.MEMORY_RECALL]: (state) =>
    state.lastKey === KEY.MEMORY_RECALL
      ? { ...state, memory: ZERO }
      : show(state, state.memory),
  [KEY.GRAND_TOTAL]: (state) => show(state, state.grandTotal),
};

function apply(state, key) {
  if (key in OPERATIONS) return chooseOperator(state, key);
  if (key in ACTIONS) return ACTIONS[key](state);
  return typeDigits(state, key);
}

const isTooLong = ({ value, memory, grandTotal }) =>
  [value, memory, grandTotal].some((number) => number.abs().gte(LIMIT));

/**
 * The state after a key: one of KEY, or digits. After an error only CE and AC work.
 * Any key that isn't for checking the steps continues the calculation from the last one.
 */
export function press(state, key) {
  if (key in CHECKS) return CHECKS[key](state);
  if (state.hasError && key !== KEY.CLEAR_ENTRY && key !== KEY.CLEAR_ALL) return state;
  const failed = { ...INITIAL_STATE, memory: state.memory, hasError: true };
  try {
    const next = apply(state, key);
    if (isTooLong(next)) return failed;
    const steps = key === KEY.CLEAR_ALL ? [] : recordStep(state, next, key);
    const repeated = key === KEY.EQUALS ? next.repeated : null;
    return { ...next, ...NO_STEPS, steps, repeated, hasError: false, lastKey: key };
  } catch {
    // big.js throws when dividing by zero and for the root of a negative number.
    return failed;
  }
}

/** What is on the screen: the number as text, the key pressed after it, and the step. */
export function getScreen(state) {
  const step = state.steps[state.checked];
  return {
    text: getScreenText(step ? { value: step.value, typed: null } : state),
    sign: step ? step.sign : state.lastKey,
    stepNumber: step ? state.checked + 1 : state.steps.length,
    isChecking: Boolean(step),
    isAnswer: Boolean(step?.isAnswer),
  };
}

/** The number as on the screen: rounded to fit, and with its thousands apart. */
export function getScreenText({ value, typed }) {
  let text = typed;
  if (text === null) {
    const whole = countDigits(value.toFixed(0, Big.roundDown));
    const rounded = value.round(CALCULATION.SCREEN_DIGITS - whole);
    // Zero can have a minus sign.
    text = rounded.eq(ZERO) ? '0' : rounded.toFixed();
  }
  const [whole, decimals] = text.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, CALCULATION.GROUP_SEPARATOR);
  return decimals === undefined ? grouped : `${grouped}.${decimals}`;
}
