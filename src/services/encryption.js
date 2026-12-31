import { VAULT } from '../config/constants.js';
import { OWNER_ID } from '../config/sync.js';

/** Works the same in the browser and in Node, so the site and tools/vault.mjs share it. */
const { subtle } = globalThis.crypto;

const pipe = async (bytes, transform) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(transform)).arrayBuffer());

/** Byte by byte: a large file is too much for one call of fromCharCode. */
export const toBase64 = (bytes) =>
  btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
export const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

const toBytes = (text) => new TextEncoder().encode(text);

const AES = { name: VAULT.CIPHER, length: VAULT.KEY_BITS };
const AES_USES = ['encrypt', 'decrypt'];

const importPassword = (password) =>
  subtle.importKey(VAULT.KEY_FORMAT, toBytes(password), VAULT.KEY_DERIVATION, false, [
    'deriveKey',
    'deriveBits',
  ]);

/** Slow on purpose: it makes guessing passwords expensive. */
const getDerivation = (salt, iterations) => ({
  name: VAULT.KEY_DERIVATION,
  hash: VAULT.HASH,
  salt,
  iterations,
});

/** Only an extractable key can be given to students. */
const deriveKey = async (password, { salt, iterations }, isExtractable = false) =>
  subtle.deriveKey(
    getDerivation(fromBase64(salt), iterations),
    await importPassword(password),
    AES,
    isExtractable,
    AES_USES,
  );

/**
 * What a password gives besides the questions: { token, key }. The token is for the server, and the key
 * opens the names of the students for teachers. Nobody can get them from the key of the questions, which
 * all students have.
 */
export async function openLogin({ salt, iterations }, password) {
  const { DERIVATION, SALT_PREFIX, TOKEN, TEACHER } = VAULT.LOGIN;
  const ownSalt = new Uint8Array([...toBytes(SALT_PREFIX), ...fromBase64(salt)]);
  const bits = await subtle.deriveBits(
    getDerivation(ownSalt, iterations),
    await importPassword(password),
    VAULT.KEY_BITS,
  );
  const secret = await subtle.importKey(VAULT.KEY_FORMAT, bits, DERIVATION, false, ['deriveKey', 'deriveBits']);
  const getPurpose = (info) => ({
    name: DERIVATION,
    hash: VAULT.HASH,
    salt: new Uint8Array(),
    info: toBytes(info),
  });
  const token = await subtle.deriveBits(getPurpose(TOKEN), secret, VAULT.KEY_BITS);
  const key = await subtle.deriveKey(getPurpose(TEACHER), secret, AES, false, AES_USES);
  return { token: toBase64(new Uint8Array(token)), key };
}

/** The list of the site has only this, and nobody can make the token from it. */
export const hashToken = async (token) =>
  toBase64(new Uint8Array(await subtle.digest(VAULT.HASH, toBytes(token))));

/** The result is the random start value followed by the compressed, encrypted content. */
export async function encrypt(key, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(VAULT.IV_BYTES));
  const packed = await pipe(bytes, new CompressionStream(VAULT.COMPRESSION));
  const content = new Uint8Array(await subtle.encrypt({ name: VAULT.CIPHER, iv }, key, packed));
  const result = new Uint8Array(iv.length + content.length);
  result.set(iv);
  result.set(content, iv.length);
  return result;
}

/** Fails when the key is wrong or the content was changed. */
export async function decrypt(key, bytes) {
  const iv = bytes.subarray(0, VAULT.IV_BYTES);
  const content = bytes.subarray(VAULT.IV_BYTES);
  const packed = new Uint8Array(await subtle.decrypt({ name: VAULT.CIPHER, iv }, key, content));
  return pipe(packed, new DecompressionStream(VAULT.COMPRESSION));
}

/** The content, or null when the key is wrong. */
const tryDecrypt = (key, text) => decrypt(key, fromBase64(text)).catch(() => null);

/** A text that only `key` opens, and back. */
export const lockText = async (key, text) => toBase64(await encrypt(key, toBytes(text)));
export const unlockText = async (key, locked) =>
  new TextDecoder().decode(await decrypt(key, fromBase64(locked)));

const importKey = (bytes, isExtractable) =>
  subtle.importKey(VAULT.KEY_FORMAT, bytes, VAULT.CIPHER, isExtractable, AES_USES);

/** The key of the names, which each teacher has locked with their own key */
export const createTeacherKey = () => subtle.generateKey(AES, true, AES_USES);
export const lockTeacherKey = async (key, teacherKey) =>
  toBase64(await encrypt(key, new Uint8Array(await subtle.exportKey(VAULT.KEY_FORMAT, teacherKey))));
export const unlockTeacherKey = async (key, locked) => importKey(await decrypt(key, fromBase64(locked)), true);

/**
 * Returns { key, accountId } with the key of the questions, or null when the password is wrong. The
 * password of the site makes this key itself. The password of a student makes another one, which opens a
 * copy of it in `accounts`.
 */
export async function openKeyFile(keyFile, password, { accounts = [], isExtractable = false } = {}) {
  const key = await deriveKey(password, keyFile, isExtractable);
  if (await tryDecrypt(key, keyFile.check)) return { key, accountId: OWNER_ID };
  for (const { id, lockedKey } of accounts) {
    const bytes = lockedKey && (await tryDecrypt(key, lockedKey));
    if (bytes) return { key: await importKey(bytes, isExtractable), accountId: id };
  }
  return null;
}

/** A copy of the key of the questions that only the password of a student opens. */
export async function lockKey(key, keyFile, password) {
  const bytes = new Uint8Array(await subtle.exportKey(VAULT.KEY_FORMAT, key));
  return toBase64(await encrypt(await deriveKey(password, keyFile), bytes));
}

export async function createKeyFile(password) {
  const salt = toBase64(crypto.getRandomValues(new Uint8Array(VAULT.SALT_BYTES)));
  const key = await deriveKey(password, { salt, iterations: VAULT.ITERATIONS }, true);
  const check = await encrypt(key, crypto.getRandomValues(new Uint8Array(VAULT.SALT_BYTES)));
  const keyFile = { salt, iterations: VAULT.ITERATIONS, check: toBase64(check) };
  return { key, keyFile };
}
