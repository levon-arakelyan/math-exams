import { PICTURE_TYPES, VAULT } from '../config/constants.js';
import { SYNC } from '../config/sync.js';
import { decrypt, encrypt, openKeyFile, openLogin } from '../services/encryption.js';

/** Reads the encrypted questions and pictures. Nothing can be read before `unlock` succeeds. */
let key = null;
/** Who opened it: { id, isTeacher, login }. `login` is a promise of openLogin, or null without the server. */
let account = null;

export const getAccount = () => account;

/** Everyone who can log in, from the public list. The names are locked. */
let accounts = [];
export const getAccounts = () => accounts;

/** Browsers offer encryption only on https and on this computer (localhost). */
export const canUnlock = () => Boolean(globalThis.crypto?.subtle);

async function fetchFile(path) {
  // The browser may keep a copy, but must ask whether it is still current.
  const response = await fetch(`${import.meta.env.BASE_URL}${path}`, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response;
}

async function fetchDecrypted(path) {
  const response = await fetchFile(VAULT.toEncryptedPath(path));
  return decrypt(key, new Uint8Array(await response.arrayBuffer()));
}

/**
 * Returns whether the password is right: that of the site or of a student. A right one is remembered in
 * this browser.
 */
export async function unlock(password) {
  const [keyFile, people] = await Promise.all(
    [VAULT.KEY_FILE, VAULT.STUDENT_KEYS_FILE].map(async (path) => (await fetchFile(path)).json()),
  );
  const opened = await openKeyFile(keyFile, password, { accounts: people });
  if (!opened) return false;
  accounts = people;
  key = opened.key;
  const { isTeacher = false, loginHash } = accounts.find(({ id }) => id === opened.accountId) ?? {};
  account = {
    id: opened.accountId,
    isTeacher,
    login: SYNC.ADDRESS && loginHash ? openLogin(keyFile, password) : null,
  };
  remember(password);
  return true;
}

/** Tries the remembered password. It stops working when the questions get a new one or the student is removed. */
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

export function forgetPassword() {
  try {
    localStorage.removeItem(VAULT.STORAGE_KEY);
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

/** For files that don't come from the site itself. Only after `unlock`. */
export const encryptFile = (bytes) => encrypt(key, bytes);
export const decryptFile = (bytes) => decrypt(key, bytes);

/** A file as it is, such as a PDF. */
export const loadFile = fetchDecrypted;

export const loadJson = async (path) =>
  JSON.parse(new TextDecoder().decode(await fetchDecrypted(path)));

export async function loadPictureUrl(path) {
  const type = PICTURE_TYPES[path.split('.').at(-1)];
  return URL.createObjectURL(new Blob([await fetchDecrypted(path)], { type }));
}
