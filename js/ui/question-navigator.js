import { STRINGS } from '../config/strings.js';
import { getStatus } from '../storage/progress-store.js';
import { el } from './dom.js';

const TEXT = STRINGS.practice;

/** An odd number of squares, so the current one can stand exactly in the middle. */
const toOdd = (count) => Math.max(1, count % 2 === 0 ? count - 1 : count);

/** One row: first, previous, as many question squares as fit, next, last. */
export function createQuestionNavigator({ label, onSelect }) {
  let questions = [];
  let index = 0;
  let capacity = 1;

  const square = (question, i) => {
    const status = getStatus(question.id);
    return el(
      'button',
      {
        type: 'button',
        class: `jump is-${status}`,
        'aria-label': TEXT.jumpTo(i + 1, STRINGS.filters.statusNames[status]),
        'aria-current': i === index ? 'true' : null,
        onclick: () => onSelect(i),
      },
      String(i + 1),
    );
  };

  const arrow = ({ symbol, label: title }, getTarget) =>
    el(
      'button',
      {
        type: 'button',
        class: 'jump',
        title,
        'aria-label': title,
        onclick: () => onSelect(getTarget()),
      },
      symbol,
    );

  const backward = [
    arrow(TEXT.goFirst, () => 0),
    arrow(TEXT.goPrevious, () => index - 1),
  ];
  const forward = [
    arrow(TEXT.goNext, () => index + 1),
    arrow(TEXT.goLast, () => questions.length - 1),
  ];
  const strip = el('div', { class: 'navigator-strip' });
  const node = el(
    'nav',
    { class: 'navigator', 'aria-label': label },
    backward,
    strip,
    forward,
  );

  /** The current question is in the middle, except near either end of the list. */
  const render = () => {
    const lastStart = Math.max(0, questions.length - capacity);
    const start = Math.min(Math.max(0, index - Math.floor(capacity / 2)), lastStart);
    strip.replaceChildren(
      ...questions.slice(start, start + capacity).map((question, i) => square(question, start + i)),
    );
    for (const button of backward) button.disabled = index === 0;
    for (const button of forward) button.disabled = index === questions.length - 1;
  };

  new ResizeObserver(([{ contentRect }]) => {
    const squareWidth = strip.firstElementChild?.offsetWidth;
    if (!squareWidth) return;
    const gap = parseFloat(getComputedStyle(strip).columnGap);
    const next = toOdd(Math.floor((contentRect.width + gap) / (squareWidth + gap)));
    if (next === capacity) return;
    capacity = next;
    render();
  }).observe(strip);

  return {
    node,
    update(nextQuestions, nextIndex) {
      questions = nextQuestions;
      index = nextIndex;
      render();
    },
  };
}
