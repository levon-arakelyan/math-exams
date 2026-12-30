import { BROWSER_DB } from '../config/constants.js';
import { deleteValue, getValue, setValue } from './browser-db.js';

const { NEW_TEST, NEW_PAPER } = BROWSER_DB.KEYS;

/** The unfinished choice of exercises for a new test (see useTestSelection), or undefined. */
export const getNewTest = () => getValue(NEW_TEST);
export const saveNewTest = (selection) => setValue(NEW_TEST, selection);
export const removeNewTest = () => deleteValue(NEW_TEST);

/** The same for a test for teachers (see usePaperSelection) */
export const getNewPaper = () => getValue(NEW_PAPER);
export const saveNewPaper = (selection) => setValue(NEW_PAPER, selection);
export const removeNewPaper = () => deleteValue(NEW_PAPER);
