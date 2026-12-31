import { readRecords, subscribeToChanges, writeRecord } from './records.js';
import { removeTestSession } from './test-sessions.js';

/**
 * The created tests of one exam that this person has, the oldest first: { id, number, isCreated }.
 * `id` is the code that holds their questions, and `number` is their name in the list. They are saved
 * as `key`/`id`, and their answers under `getSessionId(id)`.
 */
export function createTestList(key, getSessionId) {
  const listeners = new Set();
  /** The last known list, for browsers that block storage */
  let known = [];
  /** Changes wait for each other, so that none is lost. */
  let lastChange = Promise.resolve();

  async function get() {
    try {
      known = (await readRecords(key))
        .map(([id, test]) => ({ id, ...test }))
        .toSorted((a, b) => a.number - b.number);
    } catch (error) {
      console.error(error);
    }
    return known;
  }

  /** `update` returns the changed list with the changed record, or null. */
  function change(update) {
    const run = async () => {
      const changed = update(await get());
      if (!changed) return;
      const { next, id, record } = changed;
      known = next;
      try {
        await writeRecord(`${key}/${id}`, record);
      } catch (error) {
        // The list still works until the page is closed.
        console.error(error);
      }
      listeners.forEach((listener) => listener(next));
    };
    lastChange = lastChange.then(run);
    return lastChange;
  }

  subscribeToChanges(async (changes) => {
    if (!changes.some((changed) => changed.key.startsWith(`${key}/`))) return;
    const tests = await get();
    listeners.forEach((listener) => listener(tests));
  });

  return {
    get,

    /** Adds the test with this code, unless it is already there. */
    add: (id) =>
      change((tests) => {
        if (tests.some((test) => test.id === id)) return null;
        const number = Math.max(0, ...tests.map((test) => test.number)) + 1;
        const record = { number, isCreated: true };
        return { next: [...tests, { id, ...record }], id, record };
      }),

    /** Also removes its answers. */
    async remove(id) {
      await removeTestSession(getSessionId(id)).catch(console.error);
      await change((tests) => ({ next: tests.filter((test) => test.id !== id), id, record: null }));
    },

    /** Calls `listener(tests)` after each change, here or elsewhere. Returns how to stop that. */
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
