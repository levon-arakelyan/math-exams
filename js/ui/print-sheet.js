import { PRINT } from '../config/constants.js';
import { EXAM_STRINGS } from '../config/strings.js';
import { loadPicture } from '../storage/vault.js';
import { el } from './dom.js';
import { createAnswerPages, isTyped } from './print-answers.js';
import { createMarkupRenderer } from './question-markup.js';

function questionBox(question, number, text) {
  const isShort = question.options.every(({ content }) =>
    content.split('\n').every((line) => line.length <= PRINT.SHORT_OPTION_LENGTH),
  );
  return el(
    'article',
    { class: 'sheet-question' },
    el('span', { class: 'sheet-number' }, String(number)),
    questionBody(question, isShort ? 'sheet-options is-short' : 'sheet-options', text),
  );
}

function questionBody(question, optionsClass, text) {
  const render = createMarkupRenderer(question, text.practice.pictureAlt);
  return el(
    'div',
    { class: 'sheet-body' },
    render(question.question),
    isTyped(question)
      ? el('p', { class: 'sheet-blank' }, text.print.answerBlank, el('span', { class: 'sheet-line' }))
      : el(
          'div',
          { class: optionsClass },
          question.options.map(({ letter, content }, i) =>
            el(
              'div',
              { class: 'sheet-option' },
              // Options without a letter, such as true and false, are numbered like the others.
              el('span', { class: 'sheet-letter' }, letter ?? String(i + 1)),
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
function exerciseBox({ exercise, questions }, number, text) {
  return el(
    'article',
    { class: 'sheet-question' },
    el('span', { class: 'sheet-number' }, String(number)),
    el(
      'div',
      { class: 'sheet-body' },
      el('div', { class: 'condition' }, createMarkupRenderer(exercise, text.practice.pictureAlt)(exercise.condition)),
      questions.map((question, i) => {
        const body = questionBody(question, 'sheet-options is-fitted', text);
        const longest = Math.max(
          0,
          ...[...body.querySelectorAll('.sheet-option .content')].map(getPrintedLength),
        );
        const { columns } = PRINT.EXERCISE_OPTION_COLUMNS.find(({ maxLength }) => longest <= maxLength);
        body.querySelector('.sheet-options')?.style.setProperty('--columns', columns);
        return el(
          'div',
          { class: 'sheet-exercise-question' },
          el('span', { class: 'exercise-number' }, text.practice.questionNumber(i + 1)),
          body,
        );
      }),
    ),
  );
}

/** Opens the browser's print window with the questions and, on the last pages, their answers. */
export async function printPages(pages, title, language) {
  const text = EXAM_STRINGS[language];
  const questions = pages.flatMap((page) => page.questions);
  const exercises = pages.map(({ exercise }) => exercise).filter(Boolean);
  // Loaded pictures are placed at once, so none can be missing from the PDF.
  await Promise.all(
    [...questions, ...exercises].flatMap(({ figures }) => Object.values(figures).map(({ src }) => loadPicture(src))),
  );
  const sheet = el(
    'div',
    { class: 'sheet', lang: language },
    el('h1', {}, title),
    pages.map((page, i) =>
      page.exercise ? exerciseBox(page, i + 1, text) : questionBox(page.questions[0], i + 1, text),
    ),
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
    // Needs the fonts, because it measures the answers.
    sheet.append(createAnswerPages(pages, text));
  } catch (error) {
    cleanUp();
    throw error;
  }
  // The browser suggests the page title as the file name.
  document.title = text.print.fileName(title, questions.length);
  window.addEventListener('afterprint', cleanUp, { once: true });
  window.print();
}
