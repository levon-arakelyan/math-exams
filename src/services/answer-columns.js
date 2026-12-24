import { PRINT } from '../config/constants.js';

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
 * The browser can't give each printed column its own head, so the rows are split here. `heights`
 * holds the height of a whole page, the title, the table head, and each row. Returns pages of
 * columns of rows.
 */
export function splitIntoPages(rows, heights, columnCount) {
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
