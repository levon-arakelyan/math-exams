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
  const render = createMarkupRenderer(question);
  const isShort = question.options.every(({ content }) =>
    content.split('\n').every((line) => line.length <= PRINT.SHORT_OPTION_LENGTH),
  );
  return el(
    'article',
    { class: 'sheet-question' },
    el('span', { class: 'sheet-number' }, String(number)),
    el(
      'div',
      { class: 'sheet-body' },
      render(question.question),
      isTyped(question)
        ? el('p', { class: 'sheet-blank' }, TEXT.answerBlank, el('span', { class: 'sheet-line' }))
        : el(
            'div',
            { class: isShort ? 'sheet-options is-short' : 'sheet-options' },
            question.options.map(({ letter, content }) =>
              el(
                'div',
                { class: 'sheet-option' },
                el('span', { class: 'sheet-letter' }, letter),
                render(content),
              ),
            ),
          ),
    ),
  );
}

function answerRow(question, number) {
  const answer = isTyped(question)
    ? answersToTex(question.correctAnswer).flatMap((tex, i) => [
        i > 0 ? TEXT.answerSeparator : null,
        renderFormula(tex),
      ])
    : question.correctAnswer;
  return el('tr', {}, el('th', { scope: 'row' }, String(number)), el('td', {}, answer));
}

/** One long table that flows down each column. A short one uses fewer columns, not short ones. */
function answerTable(questions) {
  const columns = Math.min(
    PRINT.MAX_ANSWER_COLUMNS,
    Math.ceil(questions.length / PRINT.MIN_ANSWERS_PER_COLUMN),
  );
  const list = el(
    'div',
    { class: 'sheet-answer-columns' },
    el('table', {}, el('tbody', {}, questions.map((question, i) => answerRow(question, i + 1)))),
  );
  list.style.columnCount = columns;
  list.style.width = `calc(100% * ${columns} / ${PRINT.MAX_ANSWER_COLUMNS})`;
  return el('section', { class: 'sheet-answers' }, el('h2', {}, TEXT.answersTitle), list);
}

/** Opens the browser's print window with the questions and, on the last pages, their answers. */
export async function printQuestions(questions, title) {
  // Loaded pictures are placed at once, so none can be missing from the PDF.
  await Promise.all(
    questions.flatMap(({ figures }) => Object.values(figures).map(({ src }) => loadPicture(src))),
  );
  const sheet = el(
    'div',
    { class: 'sheet' },
    el('h1', {}, title),
    questions.map((question, i) => questionBox(question, i + 1)),
    answerTable(questions),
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
