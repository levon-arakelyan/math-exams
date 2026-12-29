import { BROWSER_DB } from '../config/constants.js';

/** Small key-value wrapper over IndexedDB. Holds your answers. */
let connection = null;

function open() {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(BROWSER_DB.NAME, BROWSER_DB.VERSION);
    // A new version starts empty: whatever an older version stored is removed.
    request.onupgradeneeded = () => {
      const db = request.result;
      [...db.objectStoreNames].forEach((name) => db.deleteObjectStore(name));
      db.createObjectStore(BROWSER_DB.STORE);
    };
    request.onsuccess = () => {
      const db = request.result;
      // Lets another tab with a newer version upgrade instead of waiting for this one.
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  });
  return connection;
}

async function run(mode, action) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(BROWSER_DB.STORE, mode);
    const request = action(transaction.objectStore(BROWSER_DB.STORE));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

export const getValue = (key) => run('readonly', (store) => store.get(key));
export const setValue = (key, value) => run('readwrite', (store) => store.put(value, key));
export const deleteValue = (key) => run('readwrite', (store) => store.delete(key));
