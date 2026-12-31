import { BROWSER_DB } from '../config/constants.js';

/** Small key-value wrapper over IndexedDB. Holds the answers of the person who logged in. */
let database = null;

/** Opens a database, with empty stores if this version of it is new. */
function open(name, version, stores) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, version);
    // A new version starts empty: whatever an older version stored is removed.
    request.onupgradeneeded = () => {
      const db = request.result;
      [...db.objectStoreNames].forEach((store) => db.deleteObjectStore(store));
      stores.forEach((store) => db.createObjectStore(store));
    };
    request.onsuccess = () => {
      const db = request.result;
      // Lets another tab with a newer version upgrade instead of waiting for this one.
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  });
}

/** From now on, everything is read from the database of this person. */
export function selectDatabase(accountId) {
  const { NAME, VERSION, STORE, OUTBOX } = BROWSER_DB;
  database = open(`${NAME}-${accountId}`, VERSION, [STORE, OUTBOX]);
  return database;
}

export const openOldDatabase = () =>
  open(BROWSER_DB.OLD.NAME, BROWSER_DB.OLD.VERSION, [BROWSER_DB.STORE]);

/**
 * Runs `action` with the stores, all of it or nothing. It can return a request, whose result is then
 * returned.
 */
export async function run(mode, stores, action, opened = database) {
  const db = await opened;
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(stores, mode);
    const request = action(...stores.map((store) => transaction.objectStore(store)));
    transaction.oncomplete = () => resolve(request?.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

/** All [key, value] of a store, or only those whose keys start with `prefix`. */
export async function getEntries(store, prefix = '', opened = database) {
  const range = prefix ? IDBKeyRange.bound(prefix, `${prefix}\uffff`) : undefined;
  let keys;
  const values = await run(
    'readonly',
    [store],
    (from) => {
      keys = from.getAllKeys(range);
      return from.getAll(range);
    },
    opened,
  );
  return keys.result.map((key, i) => [key, values[i]]);
}

const { STORE } = BROWSER_DB;
export const getValue = (key) => run('readonly', [STORE], (store) => store.get(key));
/** Only for what stays in this browser. What all devices have is saved with records.js. */
export const setValue = (key, value) => run('readwrite', [STORE], (store) => store.put(value, key));
export const deleteValue = (key) => run('readwrite', [STORE], (store) => store.delete(key));
