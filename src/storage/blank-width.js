import { TEST_SHEETS } from '../config/tests.js';

/** The width of the answer blank in percent that was chosen last in this browser. */
export function readBlankWidth() {
  try {
    return Number(localStorage.getItem(TEST_SHEETS.STORAGE_KEY)) || TEST_SHEETS.BLANK_DEFAULT;
  } catch {
    return TEST_SHEETS.BLANK_DEFAULT;
  }
}

export function saveBlankWidth(width) {
  try {
    localStorage.setItem(TEST_SHEETS.STORAGE_KEY, width);
  } catch (error) {
    // The width still changes; it just isn't remembered.
    console.error(error);
  }
}
