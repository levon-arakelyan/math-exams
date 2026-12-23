import { STRINGS } from '../config/strings.js';
import { isAnswerCorrect } from '../services/answer-checker.js';
import { getAttempt, resetAttempt, saveAttempt } from '../storage/progress-store.js';
import { el } from './dom.js';
import { createExerciseCard, createExerciseQuestion } from './exercise-card.js';
import { createQuestionCard } from './question-card.js';
import { createQuestionNavigator } from './question-navigator.js';

const TEXT = STRINGS.practice;

/** Shows one page (a question or an exercise) at a time, with a row of squares above and below it. */
export function createPracticeView(root, { onProgressChange }) {
  let pages = [];
  let index = 0;
  let isBankEmpty = true;

  const goTo = (nextIndex) => {
    index = nextIndex;
    render();
    root.scrollIntoView({ block: 'start' });
  };

  const answer = (question, value) => {
    saveAttempt(question.id, {
      answer: value,
      isCorrect: isAnswerCorrect(value, question.correctAnswer),
    });
    refresh(question, '.result-text');
    onProgressChange();
  };

  const reset = (question) => {
    resetAttempt(question.id);
    refresh(question, '.option, .typed .input');
    onProgressChange();
  };

  const handlers = { onAnswer: answer, onReset: reset };

  const topNavigator = createQuestionNavigator({ label: TEXT.topNavigator, onSelect: goTo });
  const bottomNavigator = createQuestionNavigator({ label: TEXT.bottomNavigator, onSelect: goTo });

  const updateNavigators = () => {
    topNavigator.update(pages, index);
    bottomNavigator.update(pages, index);
  };

  const createCard = (question) =>
    createQuestionCard(question, getAttempt(question.id), handlers);

  /** Redraws one question without losing the place on the page, then focuses a part of it. */
  const refresh = (question, focusSelector) => {
    const { exercise, questions } = pages[index];
    const old = root.querySelector(`[data-question="${CSS.escape(question.id)}"]`);
    const { scrollTop } = old;
    const next = exercise
      ? createExerciseQuestion(question, questions.indexOf(question) + 1, handlers)
      : createCard(question);
    old.replaceWith(next);
    next.scrollTop = scrollTop;
    updateNavigators();
    next.querySelector(focusSelector).focus({ preventScroll: true });
  };

  function render() {
    if (pages.length === 0) {
      root.replaceChildren(
        el(
          'div',
          { class: 'empty' },
          el('h2', {}, isBankEmpty ? TEXT.emptyBank : TEXT.noMatches),
          el('p', {}, isBankEmpty ? TEXT.emptyBankHint : TEXT.noMatchesHint),
        ),
      );
      return;
    }
    const page = pages[index];
    updateNavigators();
    root.replaceChildren(
      topNavigator.node,
      page.exercise ? createExerciseCard(page, handlers) : createCard(page.questions[0]),
      bottomNavigator.node,
    );
  }

  return {
    /** Stays on the current page if it is still in the list. */
    setPages(next, bankSize) {
      const currentId = pages[index]?.id;
      pages = next;
      isBankEmpty = bankSize === 0;
      index = Math.max(0, pages.findIndex(({ id }) => id === currentId));
      render();
    },
  };
}
