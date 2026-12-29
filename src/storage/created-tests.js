import { BROWSER_DB } from '../config/constants.js';
import { getValue, setValue } from './browser-db.js';
import { removeTestSession } from './test-sessions.js';

/**
 * The tests made from the books that this browser knows, the oldest first: { id, number, isCreated }.
 * `id` is the code that holds their exercises, and `number` is their name in the list.
 */
const { CREATED_TESTS } = BROWSER_DB.KEYS;
const listeners = new Set();
/** The last known list, for browsers that block storage */
let known = [];
/** Changes wait for each other, so that none is lost. */
let lastChange = Promise.resolve();

export async function getCreatedTests() {
  try {
    known = (await getValue(CREATED_TESTS)) ?? [];
  } catch (error) {
    console.error(error);
  }
  return known;
}

function change(update) {
  const run = async () => {
    const tests = await getCreatedTests();
    const next = update(tests);
    if (next === tests) return;
    known = next;
    try {
      await setValue(CREATED_TESTS, next);
    } catch (error) {
      // The list still works until the page is closed.
      console.error(error);
    }
    listeners.forEach((listener) => listener(next));
  };
  lastChange = lastChange.then(run);
  return lastChange;
}

/** Adds the test with this code, unless it is already there. */
export const addCreatedTest = (id) =>
  change((tests) => {
    if (tests.some((test) => test.id === id)) return tests;
    const number = Math.max(0, ...tests.map((test) => test.number)) + 1;
    return [...tests, { id, number, isCreated: true }];
  });

/** Also removes its answers. */
export async function removeCreatedTest(id) {
  await removeTestSession(id).catch(console.error);
  await change((tests) => tests.filter((test) => test.id !== id));
}

/** Calls `listener(tests)` after each change on this page. Returns how to stop that. */
export function subscribeToCreatedTests(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
