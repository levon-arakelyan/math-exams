import { STATUS } from '../config/constants.js';
import { QUESTION_TYPE, SCORE, STATEMENT_ANSWER } from '../config/tests.js';
import { joinStatuses } from './progress.js';
import { getNumbers, getQuestionKeys, getSectionKeys, getStatementKeys } from './test-blank.js';

/** On the blank, 7 is not the same as 007. */
const isSameText = (a, b) => a === String(b);

/**
 * "I don't know" counts as no answer. `correct` is a list if the exam accepted several answers, and
 * `isSame` compares an answer with one of them.
 */
export function getAnswerStatus(given, correct, isSame = isSameText) {
  if (given === undefined || given === STATEMENT_ANSWER.UNKNOWN) return STATUS.UNANSWERED;
  const isCorrect = [correct].flat().some((answer) => isSame(given, answer));
  return isCorrect ? STATUS.CORRECT : STATUS.INCORRECT;
}

/** The status of a whole question, with all its statements. */
export const getQuestionStatus = (blank, number, given, correct) =>
  joinStatuses(getQuestionKeys(blank, number).map((key) => getAnswerStatus(given[key], correct[key])));

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);

/**
 * `given` are the final answers of the blank, and `correct` has the same keys. There can be fewer
 * points than correct answers, because wrong statements take points away. `scaled` are the points on
 * the scale of the universities.
 */
export function scoreTest(blank, given, correct) {
  const count = (keys, status) =>
    keys.filter((key) => getAnswerStatus(given[key], correct[key]) === status).length;
  const scoreStatements = (keys) =>
    Math.max(
      0,
      count(keys, STATUS.CORRECT) * SCORE.RIGHT +
        count(keys, STATUS.INCORRECT) * SCORE.WRONG_STATEMENT,
    );

  const sections = blank.sections.map((section) => {
    const keys = getSectionKeys(section);
    const points =
      section.type === QUESTION_TYPE.STATEMENTS
        ? sum(getNumbers(section).map((number) => scoreStatements(getStatementKeys(number))))
        : count(keys, STATUS.CORRECT) * SCORE.RIGHT;
    return { ...section, points, max: keys.length * SCORE.RIGHT };
  });
  const points = sum(sections.map((section) => section.points));
  const max = sum(sections.map((section) => section.max));
  const scaled = Number(((points * SCORE.SCALE_MAX) / max).toFixed(SCORE.SCALED_DECIMALS));
  return {
    sections,
    points,
    max,
    correctCount: count(blank.answerKeys, STATUS.CORRECT),
    answerCount: blank.answerKeys.length,
    scaled,
    scaledMax: SCORE.SCALE_MAX,
    isPassed: scaled >= SCORE.PASSING_SCALED,
  };
}
