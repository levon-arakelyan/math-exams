import { STRINGS } from '../config/strings.js';
import { isAnswerCorrect } from '../services/answer-checker.js';
import { getAttempt, resetAttempt, saveAttempt } from '../storage/progress-store.js';
import { el } from './dom.js';
import { createQuestionCard } from './question-card.js';
import { createQuestionNavigator } from './question-navigator.js';

const TEXT = STRINGS.practice;

/** Shows one question at a time from the filtered list, with a row of squares above and below it. */
export function createPracticeView(root, { onProgressChange }) {
  let questions = [];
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
    refresh();
    root.querySelector('.result-text').focus({ preventScroll: true });
    onProgressChange();
  };

  const reset = (question) => {
    resetAttempt(question.id);
    refresh();
    root.querySelector('.option, .typed .input').focus({ preventScroll: true });
    onProgressChange();
  };

  const topNavigator = createQuestionNavigator({ label: TEXT.topNavigator, onSelect: goTo });
  const bottomNavigator = createQuestionNavigator({ label: TEXT.bottomNavigator, onSelect: goTo });

  /** Redraws the same question without losing the place in a long one. */
  const refresh = () => {
    const { scrollTop } = root.querySelector('.card');
    render();
    root.querySelector('.card').scrollTop = scrollTop;
  };

  function render() {
    if (questions.length === 0) {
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
    const question = questions[index];
    topNavigator.update(questions, index);
    bottomNavigator.update(questions, index);
    root.replaceChildren(
      topNavigator.node,
      createQuestionCard(question, getAttempt(question.id), {
        onAnswer: (value) => answer(question, value),
        onReset: () => reset(question),
      }),
      bottomNavigator.node,
    );
  }

  return {
    /** Stays on the current question if it is still in the list. */
    setQuestions(next, bankSize) {
      const currentId = questions[index]?.id;
      questions = next;
      isBankEmpty = bankSize === 0;
      index = Math.max(0, questions.findIndex(({ id }) => id === currentId));
      render();
    },
  };
}
