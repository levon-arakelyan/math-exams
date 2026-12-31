import { BROWSER_DB } from '../config/constants.js';
import { deleteValue, getValue, setValue } from './browser-db.js';

const { NEW_TEST, NEW_PAPER, NEW_SAT, NEW_ACT } = BROWSER_DB.KEYS;

/** The unfinished choice of exercises for a new test (see useTestSelection), or undefined. */
export const getNewTest = () => getValue(NEW_TEST);
export const saveNewTest = (selection) => setValue(NEW_TEST, selection);
export const removeNewTest = () => deleteValue(NEW_TEST);

/** The same for a test for teachers (see usePaperSelection) */
export const getNewPaper = () => getValue(NEW_PAPER);
export const saveNewPaper = (selection) => setValue(NEW_PAPER, selection);
export const removeNewPaper = () => deleteValue(NEW_PAPER);

/** The same for SAT and ACT (see useExamSelection), by the ID of the exam */
const EXAM_KEYS = { sat: NEW_SAT, act: NEW_ACT };
export const getNewExamTest = (examId) => getValue(EXAM_KEYS[examId]);
export const saveNewExamTest = (examId, selection) => setValue(EXAM_KEYS[examId], selection);
export const removeNewExamTest = (examId) => deleteValue(EXAM_KEYS[examId]);
