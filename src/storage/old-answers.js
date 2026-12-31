import { BROWSER_DB } from '../config/constants.js';
import { getEntries, openOldDatabase, run } from './browser-db.js';

const { STORE, OUTBOX, OLD, KEYS } = BROWSER_DB;
const LISTS = [KEYS.CREATED_TESTS, KEYS.CREATED_PAPERS, KEYS.CREATED_SAT, KEYS.CREATED_ACT];
/** Older than any change with a time, so these never replace newer answers of another device. */
const CHANGED_AT = 1;

/** The records from one value of the old database: [[key, value]], or null if it isn't for all devices. */
function toRecords(key, value) {
  if (key === KEYS.PROGRESS) {
    return Object.entries(value).map(([id, answer]) => [`${key}/${id}`, answer]);
  }
  if (LISTS.includes(key)) return value.map(({ id, ...test }) => [`${key}/${id}`, test]);
  return key.startsWith(`${KEYS.TEST}-`) ? [[key, value]] : null;
}

/** Gives the answers from before people had their own database to this person. */
export const moveOldAnswers = () =>
  navigator.locks.request(OLD.LOCK, async () => {
    const old = openOldDatabase();
    const entries = await getEntries(STORE, '', old);
    if (entries.length > 0) {
      const own = new Set((await getEntries(STORE)).map(([key]) => key));
      await run('readwrite', [STORE, OUTBOX], (store, outbox) => {
        for (const [key, value] of entries) {
          const records = toRecords(key, value);
          for (const [id, record] of (records ?? [[key, value]]).filter(([id]) => !own.has(id))) {
            store.put(record, id);
            if (records) outbox.put({ value: record, changedAt: CHANGED_AT }, id);
          }
        }
      });
      await run('readwrite', [STORE], (store) => store.clear(), old);
    }
    (await old).close();
  });
