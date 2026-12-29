import { BROWSER_DB } from '../config/constants.js';
import { deleteValue, getValue, setValue } from './browser-db.js';

const { TEST, WARNED_TESTS } = BROWSER_DB.KEYS;
const getKey = (testId) => `${TEST}-${testId}`;
const listeners = new Set();

/** The saved attempt at a test (see useTestSession), or undefined. */
export const getTestSession = (testId) => getValue(getKey(testId));

/** Saves an attempt and tells everyone who has subscribed, even if the browser blocks storage. */
export async function saveTestSession(testId, session) {
  try {
    await setValue(getKey(testId), session);
  } finally {
    listeners.forEach((listener) => listener(testId, session));
  }
}

/** Removes the attempt at a test that is removed itself. */
export async function removeTestSession(testId) {
  try {
    await deleteValue(getKey(testId));
  } finally {
    listeners.forEach((listener) => listener(testId, null));
  }
}

/** Calls `listener(testId, session)` after each change on this page. Returns how to stop that. */
export function subscribeToSessions(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The attempts that already had a warning about their time: { [id of the warning]: startedAt }. */
export const getWarnedTests = async () => (await getValue(WARNED_TESTS)) ?? {};

export const saveWarnedTest = async (warningId, startedAt) =>
  setValue(WARNED_TESTS, { ...(await getWarnedTests()), [warningId]: startedAt });
