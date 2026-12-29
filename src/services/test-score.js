import { STATUS } from '../config/constants.js';
import { BLANK_SECTIONS, QUESTION_TYPE, SCORE, STATEMENT_ANSWER } from '../config/tests.js';
import { joinStatuses } from './progress.js';
import {
  ANSWER_KEYS,
  getNumbers,
  getQuestionKeys,
  getSectionKeys,
  getStatementKeys,
} from './test-blank.js';

/** As numbers, because 7 can also be written as 007. */
const isSameAnswer = (a, b) => a === b || Number(a) === Number(b);

/** "I don't know" counts as no answer. `correct` is a list if the exam accepted several answers. */
export function getAnswerStatus(given, correct) {
  if (given === undefined || given === STATEMENT_ANSWER.UNKNOWN) return STATUS.UNANSWERED;
  const isCorrect = [correct].flat().some((answer) => isSameAnswer(given, answer));
  return isCorrect ? STATUS.CORRECT : STATUS.INCORRECT;
}

/** The status of a whole question, with all its statements. */
export const getQuestionStatus = (number, given, correct) =>
  joinStatuses(getQuestionKeys(number).map((key) => getAnswerStatus(given[key], correct[key])));

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);

/**
 * `given` are the final answers of the blank, and `correct` has the same keys. There can be fewer
 * points than correct answers, because wrong statements take points away.
 */
export function scoreTest(given, correct) {
  const count = (keys, status) =>
    keys.filter((key) => getAnswerStatus(given[key], correct[key]) === status).length;
  const scoreStatements = (keys) =>
    Math.max(
      0,
      count(keys, STATUS.CORRECT) * SCORE.RIGHT +
        count(keys, STATUS.INCORRECT) * SCORE.WRONG_STATEMENT,
    );

  const sections = BLANK_SECTIONS.map((section) => {
    const keys = getSectionKeys(section);
    const points =
      section.type === QUESTION_TYPE.STATEMENTS
        ? sum(getNumbers(section).map((number) => scoreStatements(getStatementKeys(number))))
        : count(keys, STATUS.CORRECT) * SCORE.RIGHT;
    return { ...section, points, max: keys.length * SCORE.RIGHT };
  });
  const points = sum(sections.map((section) => section.points));
  const max = sum(sections.map((section) => section.max));
  const scaled = points / SCORE.PER_SCALE_POINT;
  return {
    sections,
    points,
    max,
    correctCount: count(ANSWER_KEYS, STATUS.CORRECT),
    answerCount: ANSWER_KEYS.length,
    scaled,
    scaledMax: max / SCORE.PER_SCALE_POINT,
    isPassed: scaled >= SCORE.PASSING_SCALED,
  };
}
