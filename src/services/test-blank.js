import {
  BLANK_SECTIONS,
  CORRECTIONS,
  QUESTION_TYPE,
  STATEMENT_ANSWER,
  STATEMENT_NUMBERS,
} from '../config/tests.js';

/**
 * The marks on an answer blank are an object. Its keys are '12' for a question, '45.1' for a
 * statement and 'choice-0' for a correction. A correction is { target, value }, where `target` are
 * the digits of the corrected question. All other marks are strings.
 */

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const getNumbers = ({ from, to }) => range(from, to);
export const getStatementKeys = (number) => STATEMENT_NUMBERS.map((i) => `${number}.${i}`);

export const getSectionKeys = (section) =>
  getNumbers(section).flatMap((number) =>
    section.type === QUESTION_TYPE.STATEMENTS ? getStatementKeys(number) : [String(number)],
  );

const SECTION_BY_KEY = new Map(
  BLANK_SECTIONS.flatMap((section) => getSectionKeys(section).map((key) => [key, section])),
);
export const ANSWER_KEYS = [...SECTION_BY_KEY.keys()];

export const findSection = (number) =>
  BLANK_SECTIONS.find(({ from, to }) => number >= from && number <= to);

export const getCorrectionKeys = (type) => range(1, CORRECTIONS[type]).map((i) => `${type}-${i}`);
const CORRECTION_KEYS = Object.keys(CORRECTIONS).flatMap(getCorrectionKeys);
export const isCorrection = (key) => CORRECTION_KEYS.includes(key);

const getCorrectionType = (key) => key.split('-')[0];

/** The question that a correction is about, or null if there is no such question of its type. */
function findTarget(key, { target }) {
  const type = getCorrectionType(key);
  // '07' and '7' are question 7.
  const targetKey =
    type === QUESTION_TYPE.STATEMENTS
      ? `${target.slice(0, -1)}.${target.at(-1)}`
      : String(Number(target));
  return SECTION_BY_KEY.get(targetKey)?.type === type ? targetKey : null;
}

/** Only a question that is already marked can be corrected: others can simply be marked. */
const isMarkValid = (key, mark, marks) => {
  if (!isCorrection(key)) return Boolean(mark);
  const target = findTarget(key, mark);
  return target !== null && target in marks && mark.value !== '';
};

const isMarkEmpty = (mark) =>
  typeof mark === 'string' ? mark === '' : !mark.target && !mark.value;

/**
 * Makes the drafts final, except the one with `openKey`. Unfinished corrections stay drafts.
 * Returns the changed { marks, drafts }.
 */
export function confirmDrafts({ marks, drafts }, openKey) {
  const next = { marks: { ...marks }, drafts: {} };
  // The answers go first, because a correction can be about one of them.
  const keys = Object.keys(drafts).sort((a, b) => isCorrection(a) - isCorrection(b));
  keys.forEach((key) => {
    const isFinal = key !== openKey && isMarkValid(key, drafts[key], next.marks);
    next[isFinal ? 'marks' : 'drafts'][key] = drafts[key];
  });
  return next;
}

/** Marks one place on the blank, which confirms what was marked in the others. */
export function changeDraft(blank, key, mark) {
  const { marks, drafts } = confirmDrafts(blank, key);
  const { [key]: _previous, ...others } = drafts;
  return { marks, drafts: isMarkEmpty(mark) ? others : { ...others, [key]: mark } };
}

/** The corrections as pairs: [key of the correction, key of the question]. */
export const getCorrections = (marks) =>
  CORRECTION_KEYS.filter((key) => marks[key]).map((key) => [key, findTarget(key, marks[key])]);

/** What counts at the end: { '12': '3', '45.1': 'true' }. */
export function getFinalAnswers(marks) {
  const answers = Object.fromEntries(
    ANSWER_KEYS.filter((key) => key in marks).map((key) => [key, marks[key]]),
  );
  // Of two corrections of one question the last one counts.
  getCorrections(marks).forEach(([key, target]) => {
    answers[target] = marks[key].value;
  });
  return answers;
}

/**
 * Makes pages like those of createPages() from the file of a test, and an object with the correct
 * answers, which has the same keys as the marks.
 */
export function readTest({ pages }, testId) {
  const answers = {};
  const toOptions = (contents) => contents.map((content, i) => ({ letter: String(i + 1), content }));
  const readQuestion = ({ number, question, options, statements, answer }, figures) => {
    if (statements) {
      getStatementKeys(number).forEach((key, i) => {
        answers[key] = answer[i] ? STATEMENT_ANSWER.TRUE : STATEMENT_ANSWER.FALSE;
      });
    } else answers[number] = answer;
    return {
      id: `${testId}-${number}`,
      number,
      question,
      figures,
      options: toOptions(options ?? statements ?? []),
    };
  };
  return {
    answers,
    pages: pages.map(({ condition, figures, questions }) => ({
      id: `${testId}-${questions[0].number}`,
      exercise: { condition, figures },
      questions: questions.map((question) => readQuestion(question, figures)),
    })),
  };
}
