import { ANSWER_TYPE, PRINT } from '../config/constants.js';
import { STRINGS } from '../config/strings.js';
import { answersToTex } from '../services/answer-checker.js';
import { getAnswerType } from '../services/filters.js';
import { loadPicture } from '../storage/vault.js';
import { el } from './dom.js';
import { renderFormula } from './markup-view.js';
import { createMarkupRenderer } from './question-markup.js';

const TEXT = STRINGS.print;

const isTyped = (question) => getAnswerType(question) === ANSWER_TYPE.TYPED;

function questionBox(question, number) {
  const isShort = question.options.every(({ content }) =>
    content.split('\n').every((line) => line.length <= PRINT.SHORT_OPTION_LENGTH),
  );
  return el(
    'article',
    { class: 'sheet-question' },
    el('span', { class: 'sheet-number' }, String(number)),
    questionBody(question, isShort ? 'sheet-options is-short' : 'sheet-options'),
  );
}

function questionBody(question, optionsClass) {
  const render = createMarkupRenderer(question);
  return el(
    'div',
    { class: 'sheet-body' },
    render(question.question),
    isTyped(question)
      ? el('p', { class: 'sheet-blank' }, TEXT.answerBlank, el('span', { class: 'sheet-line' }))
      : el(
          'div',
          { class: optionsClass },
          question.options.map(({ letter, content }) =>
            el(
              'div',
              { class: 'sheet-option' },
              letter ? el('span', { class: 'sheet-letter' }, letter) : null,
              render(content),
            ),
          ),
        ),
  );
}

/** Formulas also hold an invisible copy for screen readers, which doesn't count. */
function getPrintedLength(node) {
  const copy = node.cloneNode(true);
  copy.querySelectorAll('.katex-mathml').forEach((hidden) => hidden.remove());
  return copy.textContent.length;
}

/** The shared condition once, then the questions, each with its options in as few rows as fit. */
function exerciseBox({ exercise, questions }, number) {
  return el(
    'article',
    { class: 'sheet-question' },
    el('span', { class: 'sheet-number' }, String(number)),
    el(
      'div',
      { class: 'sheet-body' },
      el('div', { class: 'condition' }, createMarkupRenderer(exercise)(exercise.condition)),
      questions.map((question, i) => {
        const body = questionBody(question, 'sheet-options is-fitted');
        const longest = Math.max(
          0,
          ...[...body.querySelectorAll('.sheet-option .content')].map(getPrintedLength),
        );
        const { columns } = PRINT.EXERCISE_OPTION_COLUMNS.find(({ maxLength }) => longest <= maxLength);
        body.querySelector('.sheet-options')?.style.setProperty('--columns', columns);
        return el(
          'div',
          { class: 'sheet-exercise-question' },
          el('span', { class: 'exercise-number' }, STRINGS.practice.questionNumber(i + 1)),
          body,
        );
      }),
    ),
  );
}

function answerCell(question) {
  const answer = isTyped(question)
    ? answersToTex(question.correctAnswer).flatMap((tex, i) => [
        i > 0 ? TEXT.answerSeparator : null,
        renderFormula(tex),
      ])
    : question.correctAnswer;
  return el('td', {}, answer);
}

const answerRow = ({ questions }, number) =>
  el('tr', {}, el('th', { scope: 'row' }, String(number)), questions.map(answerCell));

/** Numbers the questions of an exercise above their answers. */
const answerHead = (questionCount) =>
  el(
    'thead',
    {},
    el(
      'tr',
      {},
      el('th', { scope: 'col' }, TEXT.exerciseColumn),
      Array.from({ length: questionCount }, (_, i) => el('th', { scope: 'col' }, String(i + 1))),
    ),
  );

/** One long table that flows down each column. A short one uses fewer columns, not short ones. */
function answerTable(pages) {
  const hasExercises = pages.some(({ exercise }) => exercise);
  const maxColumns = hasExercises ? PRINT.MAX_EXERCISE_ANSWER_COLUMNS : PRINT.MAX_ANSWER_COLUMNS;
  const columns = Math.min(maxColumns, Math.ceil(pages.length / PRINT.MIN_ANSWERS_PER_COLUMN));
  const list = el(
    'div',
    { class: 'sheet-answer-columns' },
    el(
      'table',
      { class: hasExercises ? 'is-exercises' : '' },
      hasExercises ? answerHead(Math.max(...pages.map(({ questions }) => questions.length))) : null,
      el('tbody', {}, pages.map((page, i) => answerRow(page, i + 1))),
    ),
  );
  list.style.columnCount = columns;
  list.style.width = `calc(100% * ${columns} / ${maxColumns})`;
  return el('section', { class: 'sheet-answers' }, el('h2', {}, TEXT.answersTitle), list);
}

/** Opens the browser's print window with the questions and, on the last pages, their answers. */
export async function printPages(pages, title) {
  const questions = pages.flatMap((page) => page.questions);
  const exercises = pages.map(({ exercise }) => exercise).filter(Boolean);
  // Loaded pictures are placed at once, so none can be missing from the PDF.
  await Promise.all(
    [...questions, ...exercises].flatMap(({ figures }) => Object.values(figures).map(({ src }) => loadPicture(src))),
  );
  const sheet = el(
    'div',
    { class: 'sheet' },
    el('h1', {}, title),
    pages.map((page, i) =>
      page.exercise ? exerciseBox(page, i + 1) : questionBox(page.questions[0], i + 1),
    ),
    answerTable(pages),
  );
  const pageTitle = document.title;
  const cleanUp = () => {
    sheet.remove();
    document.title = pageTitle;
  };
  document.body.append(sheet);
  try {
    // Anything still loading when the print window opens would be missing from the PDF.
    await Promise.all([
      ...[...document.fonts].map((font) => font.load()),
      ...[...sheet.querySelectorAll('img')].map((image) => image.decode()),
    ]);
  } catch (error) {
    cleanUp();
    throw error;
  }
  // The browser suggests the page title as the file name.
  document.title = TEXT.fileName(title, questions.length);
  window.addEventListener('afterprint', cleanUp, { once: true });
  window.print();
}
