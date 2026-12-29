import {
  ANSWERS_PER_CORRECTION,
  BLANK,
  BLANK_SECTIONS,
  NUMBER_STATE,
  QUESTION_TYPE,
  STATEMENT_ANSWER,
  STATEMENT_NUMBERS,
} from '../config/tests.js';

/**
 * The marks on an answer blank are an object. Its keys are '12' for a question, '45.1' for a
 * statement and 'choice-0' for a correction. A correction is { target, value }, where `target` are
 * the digits of the corrected question, and a part that isn't written is ''. All other marks are
 * strings. A number has a space for every empty box: '25 ' or ' 25'.
 */

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const getNumbers = ({ from, to }) => range(from, to);
export const getStatementKeys = (number) => STATEMENT_NUMBERS.map((i) => `${number}.${i}`);

export const getSectionKeys = (section) =>
  getNumbers(section).flatMap((number) =>
    section.type === QUESTION_TYPE.STATEMENTS ? getStatementKeys(number) : [String(number)],
  );

/**
 * What the answer blank of a test has. `sections` are like BLANK_SECTIONS. `answerKeys` and
 * `correctionKeys` are the keys of the marks, `corrections` is how many answers of each type can be
 * changed, and `numberDigits` is how many boxes the number of a corrected question has.
 */
export function createBlank(sections) {
  const sectionByKey = new Map(
    sections.flatMap((section) => getSectionKeys(section).map((key) => [key, section])),
  );
  const answerKeys = [...sectionByKey.keys()];
  const corrections = Object.fromEntries(
    Object.entries(ANSWERS_PER_CORRECTION).map(([type, answers]) => {
      const { length } = answerKeys.filter((key) => sectionByKey.get(key).type === type);
      return [type, Math.ceil(length / answers)];
    }),
  );
  return {
    sections,
    sectionByKey,
    answerKeys,
    corrections,
    correctionKeys: Object.entries(corrections).flatMap(([type, count]) =>
      range(1, count).map((i) => `${type}-${i}`),
    ),
    numberDigits: Math.max(BLANK.MIN_NUMBER_DIGITS, String(sections.at(-1).to).length),
  };
}

export const REAL_BLANK = createBlank(BLANK_SECTIONS);

export const findSection = ({ sections }, number) =>
  sections.find(({ from, to }) => number >= from && number <= to);

/** The keys of all answers of a question: one, or one for each of its statements. */
export const getQuestionKeys = (blank, number) =>
  findSection(blank, number).type === QUESTION_TYPE.STATEMENTS
    ? getStatementKeys(number)
    : [String(number)];

/** 'choice' and 1 for 'choice-1' */
export function getCorrectionParts(key) {
  const [type, index] = key.split('-');
  return { type, index: Number(index) };
}
const isCorrection = (key) => getCorrectionParts(key).type in ANSWERS_PER_CORRECTION;

/** The number without the empty boxes around it, or '' if it has an empty box between its digits. */
function readNumber(text) {
  const number = text.trim();
  return number.includes(BLANK.EMPTY_DIGIT) ? '' : number;
}

/**
 * What a mark counts as, or '' if nothing is written. A short answer has to end in the last box, without
 * empty boxes or zeros before or between its digits. Otherwise all its boxes are returned as they are,
 * '7  ' or '007', which is never a correct answer.
 */
function readAnswer(text, type) {
  if (type !== QUESTION_TYPE.SHORT || text.trim() === '') return text.trim();
  // Older answers were saved without spaces and stood at the right.
  const boxes = text.padStart(BLANK.ANSWER_DIGITS, BLANK.EMPTY_DIGIT);
  const number = boxes.trimStart();
  return BLANK.SHORT_ANSWER.test(number) ? number : boxes;
}

/** If a short answer from getFinalAnswers is not written as it has to be */
export const isWrittenWrong = (answer) => answer !== undefined && !BLANK.SHORT_ANSWER.test(answer);

/** The question that a correction is about, or null if there is no such question of its type. */
function findTarget({ sectionByKey }, key, correction) {
  const { type } = getCorrectionParts(key);
  const target = readNumber(correction.target);
  // '07' and '7' are question 7.
  const targetKey =
    type === QUESTION_TYPE.STATEMENTS
      ? `${Number(target.slice(0, -1))}.${target.at(-1)}`
      : String(Number(target));
  return sectionByKey.get(targetKey)?.type === type ? targetKey : null;
}

const EMPTY_CORRECTION = { target: '', value: '' };

/** A correction with only the parts that are written. */
export const getCorrection = (marks, key) => ({ ...EMPTY_CORRECTION, ...marks[key] });

/** If everything that is already written stays the same */
const keepsWritten = (written, value) =>
  [...written.padStart(value.length, BLANK.EMPTY_DIGIT)].every(
    (sign, i) => sign === BLANK.EMPTY_DIGIT || sign === value[i],
  );

/**
 * Marks one place on the blank: a question, or with `part` one part of a correction. What is written
 * is final, so a number can only get more digits. Returns the changed marks.
 */
export function changeMark(marks, { key, part }, value) {
  const written = (part ? getCorrection(marks, key)[part] : marks[key]) ?? '';
  if (!keepsWritten(written, value)) return marks;
  return { ...marks, [key]: part ? { ...getCorrection(marks, key), [part]: value } : value };
}

/** The marks of a session. In older ones, numbers that were being typed are saved as `drafts`. */
export function getMarks({ marks, drafts = {} }) {
  const places = Object.entries(drafts).flatMap(([key, draft]) =>
    isCorrection(key)
      ? Object.entries(draft).map(([part, value]) => [{ key, part }, value])
      : [[{ key }, draft]],
  );
  return places
    .filter(([, value]) => value !== '')
    .reduce((all, [place, value]) => changeMark(all, place, value), marks);
}

/** Changes a note in the booklet. An empty one is removed. */
export function changeNote(notes, key, value) {
  const { [key]: _previous, ...others } = notes;
  return value === '' ? others : { ...others, [key]: value };
}

/** The corrections that count, as pairs: [key of the correction, key of the question]. */
const getCorrections = (blank, marks) =>
  blank.correctionKeys
    .filter((key) => getCorrection(marks, key).value.trim() !== '')
    .map((key) => [key, findTarget(blank, key, getCorrection(marks, key))])
    .filter(([, target]) => target !== null);

/** How many corrections were started but don't count, because a part of them is missing or wrong. */
export const countUselessCorrections = (blank, marks) =>
  blank.correctionKeys.filter((key) => key in marks).length - getCorrections(blank, marks).length;

/** What counts at the end: { '12': '3', '45.1': 'true' }. See readAnswer for short answers. */
export function getFinalAnswers(blank, marks) {
  const answers = Object.fromEntries(
    blank.answerKeys
      .map((key) => [key, readAnswer(marks[key] ?? '', blank.sectionByKey.get(key).type)])
      .filter(([, answer]) => answer),
  );
  // Of two corrections of one question the last one counts. It can also be the only answer.
  getCorrections(blank, marks).forEach(([key, target]) => {
    answers[target] = readAnswer(marks[key].value, getCorrectionParts(key).type);
  });
  return answers;
}

/** What the number of a question shows. `answers` are from getFinalAnswers. */
export function getNumberState(blank, number, answers, notes) {
  const keys = getQuestionKeys(blank, number);
  if (keys.every((key) => key in answers)) return NUMBER_STATE.COPIED;
  return keys.some((key) => key in notes) ? NUMBER_STATE.NOTED : NUMBER_STATE.EMPTY;
}

/** For a statement of a test. Null means that the exam accepted any answer. */
const toStatementAnswer = (isTrue) => {
  if (isTrue === null) return [STATEMENT_ANSWER.TRUE, STATEMENT_ANSWER.FALSE];
  return isTrue ? STATEMENT_ANSWER.TRUE : STATEMENT_ANSWER.FALSE;
};

/**
 * Makes pages like those of createPages() from the file of a test, and an object with the correct
 * answers, which has the same keys as the marks. An answer is a list if the exam accepted several.
 * Questions also have the `type` and the `keys` of their answers. `blank` is from createBlank.
 */
export function readTest({ pages, blank = REAL_BLANK }, testId) {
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
      type: findSection(blank, number).type,
      keys: getQuestionKeys(blank, number),
      question,
      figures,
      options: toOptions(options ?? statements ?? []),
    };
  };
  return {
    answers,
    blank,
    pages: pages.map(({ condition, figures, questions }) => ({
      id: `${testId}-${questions[0].number}`,
      exercise: { condition, figures },
      questions: questions.map((question) => readQuestion(question, figures)),
    })),
  };
}
