import { BROWSER_DB } from '../config/constants.js';
import { getEntries, getValue, run, selectDatabase } from './browser-db.js';
import { moveOldAnswers } from './old-answers.js';

/**
 * What all devices of a person have: answers, tests and the lists of created tests. Each record has a key
 * and a value. A change is saved here together with a copy in the outbox, which sync.js sends.
 */
const { STORE, OUTBOX, NAME, KEYS } = BROWSER_DB;

/** Tells the other tabs of this person about changes. */
let channel = null;
/** How much the clock of the server is ahead of this device, in milliseconds */
let clockOffset = 0;
const listeners = new Set();
const writeListeners = new Set();

const subscribeTo = (set) => (listener) => {
  set.add(listener);
  return () => set.delete(listener);
};
/** Calls `listener([{ key, value }])` after changes from another device or tab. A deleted value is null. */
export const subscribeToChanges = subscribeTo(listeners);
/** Calls `listener()` after each change on this page. */
export const subscribeToWrites = subscribeTo(writeListeners);

const tell = (changes) => listeners.forEach((listener) => listener(changes));

/** Opens the records of this person. If the browser blocks storage, the site works without them. */
export async function openRecords(accountId) {
  channel?.close();
  channel = new BroadcastChannel(`${NAME}-${accountId}`);
  channel.onmessage = ({ data }) => tell(data);
  try {
    await selectDatabase(accountId);
    await moveOldAnswers();
  } catch (error) {
    console.error(error);
  }
}

export const readRecord = getValue;
/** [[id, value]] of the records with the keys group/id */
export const readRecords = async (group) =>
  (await getEntries(STORE, `${group}/`)).map(([key, value]) => [key.slice(group.length + 1), value]);

const put = (store, key, value) => (value === null ? store.delete(key) : store.put(value, key));

/** Saves a record, or deletes it with null. */
export async function writeRecord(key, value) {
  const changedAt = Date.now() + clockOffset;
  await run('readwrite', [STORE, OUTBOX], (store, outbox) => {
    put(store, key, value);
    outbox.put({ value, changedAt }, key);
  });
  channel?.postMessage([{ key, value }]);
  writeListeners.forEach((listener) => listener());
}

/** The changes to send: [{ key, value, changedAt }] */
export const readOutbox = async () =>
  (await getEntries(OUTBOX)).map(([key, change]) => ({ key, ...change }));

/** What the server said last: the revision that this device has */
export async function readSyncState() {
  const state = (await getValue(KEYS.SYNC)) ?? { since: 0, clockOffset: 0 };
  clockOffset = state.clockOffset;
  return state;
}

/**
 * Saves the answer of the server: `sent` are the changes it got, and `received` those from other devices. A
 * record that was changed here meanwhile stays as it is, because its change is sent next.
 */
export async function saveReply({ sent, received, since, now }) {
  clockOffset = now - Date.now();
  const applied = [];
  await run('readwrite', [STORE, OUTBOX], (store, outbox) => {
    const own = outbox.getAll();
    const ownKeys = outbox.getAllKeys();
    ownKeys.onsuccess = () => {
      const waiting = new Map(ownKeys.result.map((key, i) => [key, own.result[i].changedAt]));
      const sentValues = new Map(sent.map(({ key, value }) => [key, JSON.stringify(value)]));
      for (const { key, changedAt } of sent) {
        if (waiting.get(key) !== changedAt) continue;
        outbox.delete(key);
        waiting.delete(key);
      }
      for (const { key, value } of received) {
        // The changes of this device come back too.
        if (waiting.has(key) || sentValues.get(key) === JSON.stringify(value)) continue;
        put(store, key, value);
        applied.push({ key, value });
      }
      store.put({ since, clockOffset }, KEYS.SYNC);
    };
  });
  if (applied.length === 0) return;
  tell(applied);
  channel?.postMessage(applied);
}

/** For a server that lost its data: everything is sent again. */
export async function resendAll() {
  const isShared = (key) => key.includes('/') || key.startsWith(`${KEYS.TEST}-`);
  const entries = (await getEntries(STORE)).filter(([key]) => isShared(key));
  const waiting = new Set((await getEntries(OUTBOX)).map(([key]) => key));
  await run('readwrite', [STORE, OUTBOX], (store, outbox) => {
    for (const [key, value] of entries) {
      if (!waiting.has(key)) outbox.put({ value, changedAt: Date.now() + clockOffset }, key);
    }
    store.put({ since: 0, clockOffset }, KEYS.SYNC);
  });
}
