import { BANK, IMAGE, VAULT } from '../config/constants.js';
import { decrypt, openKeyFile } from '../services/encryption.js';

/** Reads the encrypted questions and pictures. Nothing can be read before `unlock` succeeds. */
let key = null;

/** Decrypted pictures as addresses for <img>, by path. Kept until the page is closed. */
const pictureUrls = new Map();
const pictureLoads = new Map();

/** Browsers offer encryption only on https and on this computer (localhost). */
export const canUnlock = () => Boolean(globalThis.crypto?.subtle);

async function fetchFile(path) {
  // The browser may keep a copy, but must ask whether it is still current.
  const response = await fetch(BANK.toUrl(path), { cache: 'no-cache' });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response;
}

async function fetchDecrypted(path) {
  const response = await fetchFile(VAULT.toEncryptedPath(path));
  return decrypt(key, new Uint8Array(await response.arrayBuffer()));
}

/** Returns whether the password is right. A right one is remembered in this browser. */
export async function unlock(password) {
  const keyFile = await (await fetchFile(VAULT.KEY_FILE)).json();
  key = await openKeyFile(keyFile, password);
  if (key) remember(password);
  return key !== null;
}

/** Tries the remembered password. It stops working when the questions get a new one. */
export async function unlockWithSaved() {
  const saved = readSaved();
  return saved !== null && unlock(saved);
}

// Without browser storage the site still works; it just asks for the password every time.
function remember(password) {
  try {
    localStorage.setItem(VAULT.STORAGE_KEY, password);
  } catch (error) {
    console.error(error);
  }
}

function readSaved() {
  try {
    return localStorage.getItem(VAULT.STORAGE_KEY);
  } catch {
    return null;
  }
}

export const loadJson = async (path) =>
  JSON.parse(new TextDecoder().decode(await fetchDecrypted(path)));

/** The address of a picture that is already loaded, or null. */
export const getPictureUrl = (path) => pictureUrls.get(path) ?? null;

export function loadPicture(path) {
  if (!pictureLoads.has(path)) {
    const load = fetchDecrypted(path).then((bytes) => {
      const type = IMAGE.MIME_BY_EXTENSION[path.split('.').at(-1)];
      const url = URL.createObjectURL(new Blob([bytes], { type }));
      pictureUrls.set(path, url);
      return url;
    });
    // After a failure, the next attempt starts over.
    load.catch(() => pictureLoads.delete(path));
    pictureLoads.set(path, load);
  }
  return pictureLoads.get(path);
}
