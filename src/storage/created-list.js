import { getValue, setValue } from './browser-db.js';
import { removeTestSession } from './test-sessions.js';

/**
 * The created tests of one exam that this browser knows, the oldest first: { id, number, isCreated }.
 * `id` is the code that holds their questions, and `number` is their name in the list. They are saved
 * under `key`, and their answers under `getSessionId(id)`.
 */
export function createTestList(key, getSessionId) {
  const listeners = new Set();
  /** The last known list, for browsers that block storage */
  let known = [];
  /** Changes wait for each other, so that none is lost. */
  let lastChange = Promise.resolve();

  async function get() {
    try {
      known = (await getValue(key)) ?? [];
    } catch (error) {
      console.error(error);
    }
    return known;
  }

  function change(update) {
    const run = async () => {
      const tests = await get();
      const next = update(tests);
      if (next === tests) return;
      known = next;
      try {
        await setValue(key, next);
      } catch (error) {
        // The list still works until the page is closed.
        console.error(error);
      }
      listeners.forEach((listener) => listener(next));
    };
    lastChange = lastChange.then(run);
    return lastChange;
  }

  return {
    get,

    /** Adds the test with this code, unless it is already there. */
    add: (id) =>
      change((tests) => {
        if (tests.some((test) => test.id === id)) return tests;
        const number = Math.max(0, ...tests.map((test) => test.number)) + 1;
        return [...tests, { id, number, isCreated: true }];
      }),

    /** Also removes its answers. */
    async remove(id) {
      await removeTestSession(getSessionId(id)).catch(console.error);
      await change((tests) => tests.filter((test) => test.id !== id));
    },

    /** Calls `listener(tests)` after each change on this page. Returns how to stop that. */
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
