import { BROWSER_DB } from '../config/constants.js';
import { deleteValue, getValue, setValue } from './browser-db.js';

const { NEW_TEST } = BROWSER_DB.KEYS;

/** The unfinished choice of exercises for a new test (see useTestSelection), or undefined. */
export const getNewTest = () => getValue(NEW_TEST);
export const saveNewTest = (selection) => setValue(NEW_TEST, selection);
export const removeNewTest = () => deleteValue(NEW_TEST);
