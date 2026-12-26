import { ATESTAVORUM } from '../config/atestavorum.js';
import { STATUS } from '../config/constants.js';
import { SCORE } from '../config/tests.js';
import { getAnswerStatus } from './test-score.js';

/**
 * Makes pages like those of createPages() from the file of a test, and an object with the correct
 * answers by the number of the question. A question without a shared condition has its own page.
 */
export function readAtestavorum({ pages }, testId) {
  const answers = {};
  const readQuestion = ({ number, question, options = [], answer }, figures) => {
    answers[number] = answer;
    return {
      id: `${testId}-${number}`,
      number,
      question,
      figures,
      options: options.map((content, i) => ({ letter: String(i + 1), content })),
    };
  };
  return {
    answers,
    pages: pages.map(({ condition, figures, questions }) => ({
      id: `${testId}-${questions[0].number}`,
      exercise: condition && { condition, figures },
      questions: questions.map((question) => readQuestion(question, figures)),
    })),
  };
}

/** Returns the changed answers. An empty one is removed. */
export function changeAnswer(answers, number, answer) {
  const { [number]: _previous, ...others } = answers;
  return answer.trim() === '' ? others : { ...others, [number]: answer };
}

export const getStatus = (given, correct) =>
  getAnswerStatus(given?.trim().replace(SCORE.DECIMAL_SEPARATOR, '.'), correct);

export function scoreAtestavorum(given, correct) {
  const numbers = Object.keys(correct);
  const points = numbers.filter(
    (number) => getStatus(given[number], correct[number]) === STATUS.CORRECT,
  ).length;
  const max = numbers.length;
  return { points, max, percent: Math.round((points / max) * ATESTAVORUM.PERCENT) };
}
