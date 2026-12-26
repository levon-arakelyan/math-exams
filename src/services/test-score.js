import { STATUS } from '../config/constants.js';
import { BLANK_SECTIONS, QUESTION_TYPE, SCORE, STATEMENT_ANSWER } from '../config/tests.js';
import { getNumbers, getSectionKeys, getStatementKeys } from './test-blank.js';

/** "I don't know" counts as no answer. `correct` is a list if the exam accepted several answers. */
export function getAnswerStatus(given, correct) {
  if (given === undefined || given === STATEMENT_ANSWER.UNKNOWN) return STATUS.UNANSWERED;
  // As numbers, because 7 can also be written as 007.
  const isSame = [correct]
    .flat()
    .some((answer) => given === answer || Number(given) === Number(answer));
  return isSame ? STATUS.CORRECT : STATUS.INCORRECT;
}

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);

/** `given` are the final answers of the blank, and `correct` has the same keys. */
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
  return {
    sections,
    points,
    max,
    scaled: points / SCORE.PER_SCALE_POINT,
    scaledMax: max / SCORE.PER_SCALE_POINT,
  };
}
