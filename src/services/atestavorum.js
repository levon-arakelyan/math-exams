import { ATESTAVORUM } from '../config/atestavorum.js';
import { STATUS } from '../config/constants.js';
import { QUESTION_TYPE, SCORE, TEST_TIME } from '../config/tests.js';
import { isTyped } from './filters.js';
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
 * The longest time of an attempt, in milliseconds. After that it is handed in by itself. The timing of a
 * test is from getPaperTiming().
 */
export const getMaxTime = ({ minutes, overtime }) => (minutes + overtime) * TEST_TIME.MINUTE;

/** An attempt that starts now, as useTestSession() saves it. */
export const createSession = () => ({ startedAt: Date.now(), finishedAt: null, answers: {} });

/** In milliseconds, for a test that is over. */
export const getTimeSpent = ({ startedAt, finishedAt }, timing) =>
  finishedAt ? finishedAt - startedAt : getMaxTime(timing);

/** Returns the changed answers. An empty one is removed. */
export function changeAnswer(answers, number, answer) {
  const { [number]: _previous, ...others } = answers;
  return answer.trim() === '' ? others : { ...others, [number]: answer };
}

/** As numbers, because 0.5 can also be written as 0.50. */
const isSameNumber = (a, b) => a === b || Number(a) === Number(b);

export const getStatus = (given, correct) =>
  getAnswerStatus(given?.trim().replace(SCORE.DECIMAL_SEPARATOR, '.'), correct, isSameNumber);

/** The questions with options, and those whose answer is typed */
const PARTS = [
  { type: QUESTION_TYPE.CHOICE, isPartOf: (question) => !isTyped(question) },
  { type: QUESTION_TYPE.SHORT, isPartOf: isTyped },
];

/**
 * `given` and `correct` are answers by the number of the question, and `sections` in the result are for
 * ScoreParts. A test without questions of a type doesn't have its section.
 */
export function scoreAtestavorum(pages, given, correct) {
  const questions = pages.flatMap((page) => page.questions);
  const countPoints = (some) =>
    some.filter(({ number }) => getStatus(given[number], correct[number]) === STATUS.CORRECT).length;
  const sections = PARTS.map(({ type, isPartOf }) => {
    const own = questions.filter(isPartOf);
    return { id: type, type, points: countPoints(own), max: own.length };
  }).filter((section) => section.max > 0);
  const points = countPoints(questions);
  const max = questions.length;
  const percent = Number(
    ((points / max) * ATESTAVORUM.PERCENT).toFixed(ATESTAVORUM.PERCENT_DECIMALS),
  );
  return { sections, points, max, percent, isPassed: percent >= ATESTAVORUM.PASSING_PERCENT };
}
