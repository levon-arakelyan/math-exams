import { useState } from 'react';
import { TEST_VIEW } from '../config/tests.js';

/**
 * What is open in a test: { page, open, openQuestion, view, setView }. `open` is { number }, a new
 * object each time, so that opening the same question again scrolls back to it. `view` is what
 * narrow screens show: the booklet or the blank.
 */
export function useBooklet(pages) {
  const [open, setOpen] = useState({ number: pages[0].questions[0].number });
  const [view, setView] = useState(TEST_VIEW.BOOKLET);
  const page = pages.find(({ questions }) =>
    questions.some(({ number }) => number === open.number),
  );
  const openQuestion = (number) => {
    setOpen({ number });
    setView(TEST_VIEW.BOOKLET);
  };
  return { page, open, openQuestion, view, setView };
}
