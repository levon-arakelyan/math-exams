import { KEY } from '../config/calculator.js';

/**
 * A step is a number and the key pressed after it (`sign`, or null), or an answer.
 * `checked` is the index of the step on the screen, or null outside of checking.
 */
export const NO_STEPS = { steps: [], checked: null, isReplaying: false };

const OPERATORS = [KEY.ADD, KEY.SUBTRACT, KEY.MULTIPLY, KEY.DIVIDE];
const FINISHING = [KEY.EQUALS, KEY.PERCENT];

const answer = (value) => ({ value, sign: null, isAnswer: true });

/** The steps after a key that turned the state `before` into `after`. */
export function recordStep(before, after, key) {
  const { steps } = before;
  const last = steps.at(-1);
  const isTyping = before.typed !== null && steps.length > 0;
  const signLast = () => [...steps.slice(0, -1), { ...last, sign: key }];
  const addSigned = () => [...steps, { value: before.value, sign: key, isAnswer: false }];

  if (after.typed !== null) {
    const typed = { value: after.value, sign: null, isAnswer: false };
    return [...(isTyping ? steps.slice(0, -1) : steps), typed];
  }
  // Another operator right after the first one replaces it.
  if (OPERATORS.includes(key)) return last && !last.isAnswer ? signLast() : addSigned();

  // Repeating the last operation only adds its answer.
  if (key === KEY.EQUALS && before.repeated) return [...steps, answer(after.value)];

  const isCalculated = after.value !== before.value;
  if (FINISHING.includes(key) && (isTyping || isCalculated)) {
    return [...(isTyping ? signLast() : addSigned()), answer(after.value)];
  }
  return isCalculated ? [...steps, answer(after.value)] : steps;
}

/** Goes to the next or previous step. After the last one comes the first, and the other way round. */
function move(state, by) {
  const count = state.steps.length;
  if (!count) return state;
  const from = state.checked ?? count - 1;
  return { ...state, checked: (from + by + count) % count, isReplaying: false };
}

/** Goes to a step of the replay, which ends at the last one. */
const replay = (state, checked) => ({
  ...state,
  checked,
  isReplaying: checked < state.steps.length - 1,
});

/** What the keys that only look at the steps do. */
export const CHECKS = {
  [KEY.CHECK_PREVIOUS]: (state) => move(state, -1),
  [KEY.CHECK_NEXT]: (state) => move(state, 1),
  [KEY.AUTO_REPLAY]: (state) => (state.steps.length ? replay(state, 0) : state),
  [KEY.REPLAY_NEXT]: (state) => (state.isReplaying ? replay(state, state.checked + 1) : state),
};
