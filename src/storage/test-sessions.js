import { BROWSER_DB } from '../config/constants.js';
import { getValue, setValue } from './browser-db.js';
import { readRecord, subscribeToChanges, writeRecord } from './records.js';

const { TEST, WARNED_TESTS } = BROWSER_DB.KEYS;
const getKey = (testId) => `${TEST}-${testId}`;
const listeners = new Set();

/** The saved attempt at a test (see useTestSession), or undefined. */
export const getTestSession = (testId) => readRecord(getKey(testId));

/** Saves an attempt and tells everyone who has subscribed, even if the browser blocks storage. */
export async function saveTestSession(testId, session) {
  try {
    await writeRecord(getKey(testId), session);
  } finally {
    listeners.forEach((listener) => listener(testId, session));
  }
}

/** Removes the attempt at a test that is removed itself. */
export async function removeTestSession(testId) {
  try {
    await writeRecord(getKey(testId), null);
  } finally {
    listeners.forEach((listener) => listener(testId, null));
  }
}

/** Calls `listener(testId, session)` after each change, here or elsewhere. Returns how to stop that. */
export function subscribeToSessions(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Calls `listener(testId, session)` after changes from another device or tab. */
export const subscribeToOtherSessions = (listener) =>
  subscribeToChanges((changes) => {
    const prefix = getKey('');
    for (const { key, value } of changes) {
      if (key.startsWith(prefix)) listener(key.slice(prefix.length), value);
    }
  });
subscribeToOtherSessions((testId, session) => {
  listeners.forEach((listener) => listener(testId, session));
});

/** The attempts that already had a warning about their time: { [id of the warning]: startedAt }. */
export const getWarnedTests = async () => (await getValue(WARNED_TESTS)) ?? {};

export const saveWarnedTest = async (warningId, startedAt) =>
  setValue(WARNED_TESTS, { ...(await getWarnedTests()), [warningId]: startedAt });
