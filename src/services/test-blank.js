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
 * the digits of the corrected question, and a part that isn't written is ''. All other marks are
 * strings.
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
const isCorrection = (key) => CORRECTION_KEYS.includes(key);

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

const EMPTY_CORRECTION = { target: '', value: '' };

/** A correction with only the parts that are written. */
export const getCorrection = (marks, key) => ({ ...EMPTY_CORRECTION, ...marks[key] });

/**
 * Marks one place on the blank: a question, or with `part` one part of a correction. The mark is
 * final if it `isDone`, which a number isn't while it is typed. Returns the changed
 * { marks, drafts }.
 */
export function changeMark({ marks, drafts }, { key, part }, value, isDone) {
  const isWritten = part ? getCorrection(marks, key)[part] !== '' : key in marks;
  if (isWritten) return { marks, drafts };
  const put = (all, text) => ({
    ...all,
    [key]: part ? { ...getCorrection(all, key), [part]: text } : text,
  });
  if (!isDone || value === '') return { marks, drafts: put(drafts, value) };
  return { marks: put(marks, value), drafts: put(drafts, '') };
}

/** Makes everything final that was still being typed. Returns the changed { marks, drafts }. */
export function confirmDrafts(blank) {
  const places = Object.entries(blank.drafts).flatMap(([key, draft]) =>
    isCorrection(key)
      ? Object.entries(draft).map(([part, value]) => [{ key, part }, value])
      : [[{ key }, draft]],
  );
  const { marks } = places.reduce((all, [place, value]) => changeMark(all, place, value, true), blank);
  return { marks, drafts: {} };
}

/** Changes a note in the booklet. An empty one is removed. */
export function changeNote(notes, key, value) {
  const { [key]: _previous, ...others } = notes;
  return value === '' ? others : { ...others, [key]: value };
}

/** The corrections that count, as pairs: [key of the correction, key of the question]. */
const getCorrections = (marks) =>
  CORRECTION_KEYS.filter((key) => getCorrection(marks, key).value !== '')
    .map((key) => [key, findTarget(key, marks[key])])
    .filter(([, target]) => target !== null);

/** How many corrections were started but don't count: without an answer or with a wrong number. */
export const countUselessCorrections = (marks) =>
  CORRECTION_KEYS.filter((key) => key in marks).length - getCorrections(marks).length;

/** What counts at the end: { '12': '3', '45.1': 'true' }. */
export function getFinalAnswers(marks) {
  const answers = Object.fromEntries(
    ANSWER_KEYS.filter((key) => key in marks).map((key) => [key, marks[key]]),
  );
  // Of two corrections of one question the last one counts. It can also be the only answer.
  getCorrections(marks).forEach(([key, target]) => {
    answers[target] = marks[key].value;
  });
  return answers;
}

/** For a statement of a test. Null means that the exam accepted any answer. */
const toStatementAnswer = (isTrue) => {
  if (isTrue === null) return [STATEMENT_ANSWER.TRUE, STATEMENT_ANSWER.FALSE];
  return isTrue ? STATEMENT_ANSWER.TRUE : STATEMENT_ANSWER.FALSE;
};

/**
 * Makes pages like those of createPages() from the file of a test, and an object with the correct
 * answers, which has the same keys as the marks. An answer is a list if the exam accepted several.
 */
export function readTest({ pages }, testId) {
  const answers = {};
  const toOptions = (contents) => contents.map((content, i) => ({ letter: String(i + 1), content }));
  const readQuestion = ({ number, question, options, statements, answer }, figures) => {
    if (statements) {
      getStatementKeys(number).forEach((key, i) => {
        answers[key] = toStatementAnswer(answer[i]);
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
