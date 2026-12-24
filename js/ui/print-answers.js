import { ANSWER_TYPE, PRINT } from '../config/constants.js';
import { answersToTex } from '../services/answer-checker.js';
import { getAnswerType } from '../services/filters.js';
import { el } from './dom.js';
import { renderFormula } from './markup-view.js';

export const isTyped = (question) => getAnswerType(question) === ANSWER_TYPE.TYPED;

function answerCell(question, text) {
  const answer = isTyped(question)
    ? answersToTex(question.correctAnswer).flatMap((tex, i) => [
        i > 0 ? text.print.answerSeparator : null,
        renderFormula(tex),
      ])
    : question.correctAnswer;
  return el('td', {}, answer);
}

const answerRow = ({ questions }, number, text) =>
  el(
    'tr',
    {},
    el('th', { scope: 'row' }, String(number)),
    questions.map((question) => answerCell(question, text)),
  );

/** Numbers the questions of an exercise above their answers. */
const answerHead = (questionCount, text) =>
  el(
    'thead',
    {},
    el(
      'tr',
      {},
      el('th', { scope: 'col' }, text.print.exerciseColumn),
      Array.from({ length: questionCount }, (_, i) => el('th', { scope: 'col' }, String(i + 1))),
    ),
  );

const answerCount = (row) => row.cells.length - 1;

/** Has as many columns as its longest exercise. Shorter ones get dashes at the end. */
function exerciseTable(rows, text) {
  const questionCount = Math.max(...rows.map(answerCount));
  for (const row of rows) {
    while (answerCount(row) < questionCount) row.append(el('td', {}, text.print.noQuestion));
  }
  return el(
    'table',
    { class: 'is-exercises' },
    answerHead(questionCount, text),
    el('tbody', {}, rows),
  );
}

/** Heights as printed: of a whole page, the title, the table head, and each row. */
function measure(rows, title, text) {
  const table = el('table', { class: 'is-exercises' }, answerHead(1, text), el('tbody', {}, rows));
  const page = el(
    'div',
    { class: 'sheet is-measuring' },
    el('section', { class: 'sheet-answers' }, title, table),
  );
  document.body.append(page);
  const heights = {
    page: page.clientHeight,
    title: table.getBoundingClientRect().top - page.getBoundingClientRect().top,
    head: table.tHead.getBoundingClientRect().height,
    rows: rows.map((row) => row.getBoundingClientRect().height),
  };
  page.remove();
  return heights;
}

/** Splits rows into columns that are at most `limit` high. */
function fillColumns(rows, heights, limit) {
  const columns = [];
  let used = Infinity;
  rows.forEach((row, i) => {
    if (used + heights[i] > limit) {
      columns.push([]);
      used = 0;
    }
    columns.at(-1).push(row);
    used += heights[i];
  });
  return columns;
}

/** The lowest columns that hold all rows, so the last page is not full on one side only. */
function balanceColumns(rows, heights, columnCount, limit) {
  let low = 0;
  let high = limit;
  while (high - low > 1) {
    const middle = (low + high) / 2;
    if (fillColumns(rows, heights, middle).length <= columnCount) high = middle;
    else low = middle;
  }
  return fillColumns(rows, heights, high);
}

/**
 * The browser can't give each printed column its own head, so the rows are split here. Returns
 * pages of columns of rows.
 */
function splitExercises(rows, heights, columnCount) {
  const pages = [];
  let start = 0;
  while (start < rows.length) {
    const title = pages.length === 0 ? heights.title : 0;
    const limit = heights.page - title - heights.head - PRINT.ANSWER_PAGE_RESERVE;
    const rest = rows.slice(start);
    const restHeights = heights.rows.slice(start);
    const columns = fillColumns(rest, restHeights, limit);
    const isLast = columns.length <= columnCount;
    const page = isLast
      ? balanceColumns(rest, restHeights, columnCount, limit)
      : columns.slice(0, columnCount);
    pages.push(page);
    start += page.flat().length;
  }
  return pages;
}

/** The answers, on pages of their own. A short list uses fewer columns, not short ones. */
export function createAnswerPages(pages, text) {
  const hasExercises = pages.some(({ exercise }) => exercise);
  const maxColumns = hasExercises ? PRINT.MAX_EXERCISE_ANSWER_COLUMNS : PRINT.MAX_ANSWER_COLUMNS;
  const columnCount = Math.min(maxColumns, Math.ceil(pages.length / PRINT.MIN_ANSWERS_PER_COLUMN));
  const title = el('h2', {}, text.print.answersTitle);
  const rows = pages.map((page, i) => answerRow(page, i + 1, text));

  // One table that flows down each column is enough when it has no head.
  const lists = hasExercises
    ? splitExercises(rows, measure(rows, title, text), columnCount).map((columns) =>
        el(
          'div',
          { class: 'sheet-answer-page' },
          columns.map((column) => exerciseTable(column, text)),
        ),
      )
    : [el('div', { class: 'sheet-answer-columns' }, el('table', {}, el('tbody', {}, rows)))];
  for (const list of lists) {
    list.style.setProperty('--columns', columnCount);
    list.style.width = `calc(100% * ${columnCount} / ${maxColumns})`;
  }
  return el('section', { class: 'sheet-answers' }, title, lists);
}
