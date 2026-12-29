import { ATESTAVORUM, getSessionId } from '../config/atestavorum.js';
import { STATUS } from '../config/constants.js';
import { SCORE, TEST_TIME } from '../config/tests.js';
import { getAnswerStatus } from './test-score.js';

/**
 * Makes pages like those of createPages() from the file of a test, and an object with the correct
 * answers by the number of the question. A question without a shared condition has its own page.
 */
export function readAtestavorum({ pages }, testId) {
  const answers = {};
  const readQuestion = ({ number, question, options = [], answer, topics }, figures) => {
    answers[number] = answer;
    return {
      id: `${testId}-${number}`,
      number,
      question,
      figures,
      topics,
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

/** Gives every question a page of its own. The shared condition is repeated on each of them. */
export const splitPages = (pages) =>
  pages.flatMap(({ exercise, questions }) =>
    questions.map((question) => ({ id: question.id, exercise, questions: [question] })),
  );

/**
 * Makes questions like those of an exam from a loaded test, so they can be practiced by topic. The
 * year of the test is in their exercise, which every question has here, even without a condition.
 */
export const toExamQuestions = ({ pages, answers }, { id, year }) =>
  pages.flatMap((page) => {
    const exercise = { ...page.exercise, id: getSessionId(page.id), year };
    return page.questions.map((question) => ({
      ...question,
      id: getSessionId(`${id}-${question.number}`),
      correctAnswer: answers[question.number],
      exercise,
    }));
  });

/** The longest time of an attempt, in milliseconds. After that it is handed in by itself. */
export const MAX_TIME = TEST_TIME.DURATION + ATESTAVORUM.OVERTIME * TEST_TIME.MINUTE;

/** An attempt that starts now, as useTestSession() saves it. */
export const createSession = () => ({ startedAt: Date.now(), finishedAt: null, answers: {} });

/** A test whose time ran out while its page was closed is over too, without `finishedAt`. */
export const isOver = ({ startedAt, finishedAt }) =>
  Boolean(finishedAt) || Date.now() >= startedAt + MAX_TIME;

/** In milliseconds, for a test that is over. */
export const getTimeSpent = ({ startedAt, finishedAt }) =>
  finishedAt ? finishedAt - startedAt : MAX_TIME;

/** Returns the changed answers. An empty one is removed. */
export function changeAnswer(answers, number, answer) {
  const { [number]: _previous, ...others } = answers;
  return answer.trim() === '' ? others : { ...others, [number]: answer };
}

/** As numbers, because 0.5 can also be written as 0.50. */
const isSameNumber = (a, b) => a === b || Number(a) === Number(b);

export const getStatus = (given, correct) =>
  getAnswerStatus(given?.trim().replace(SCORE.DECIMAL_SEPARATOR, '.'), correct, isSameNumber);

export function scoreAtestavorum(given, correct) {
  const numbers = Object.keys(correct);
  const points = numbers.filter(
    (number) => getStatus(given[number], correct[number]) === STATUS.CORRECT,
  ).length;
  const max = numbers.length;
  const percent = Number(
    ((points / max) * ATESTAVORUM.PERCENT).toFixed(ATESTAVORUM.PERCENT_DECIMALS),
  );
  return { points, max, percent, isPassed: percent >= ATESTAVORUM.PASSING_PERCENT };
}
