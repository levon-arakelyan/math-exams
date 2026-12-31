import { VAULT } from '../config/constants.js';

/** Works the same in the browser and in Node, so the site and tools/vault.mjs share it. */
const { subtle } = globalThis.crypto;

const pipe = async (bytes, transform) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(transform)).arrayBuffer());

/** Byte by byte: a large file is too much for one call of fromCharCode. */
export const toBase64 = (bytes) =>
  btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
export const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

/** Slow on purpose: it makes guessing passwords expensive. Only an extractable key can be given to students. */
async function deriveKey(password, { salt, iterations }, isExtractable = false) {
  const material = await subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    VAULT.KEY_DERIVATION,
    false,
    ['deriveKey'],
  );
  return subtle.deriveKey(
    { name: VAULT.KEY_DERIVATION, hash: VAULT.HASH, salt: fromBase64(salt), iterations },
    material,
    { name: VAULT.CIPHER, length: VAULT.KEY_BITS },
    isExtractable,
    ['encrypt', 'decrypt'],
  );
}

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

/**
 * Returns the key of the questions, or null when the password is wrong. The password of the site makes
 * this key itself. The password of a student makes another one, which opens a copy of it in `studentKeys`.
 */
export async function openKeyFile(keyFile, password, { studentKeys = [], isExtractable = false } = {}) {
  const key = await deriveKey(password, keyFile, isExtractable);
  if (await tryDecrypt(key, keyFile.check)) return key;
  for (const { lockedKey } of studentKeys) {
    const bytes = await tryDecrypt(key, lockedKey);
    if (bytes) {
      return subtle.importKey(VAULT.KEY_FORMAT, bytes, VAULT.CIPHER, isExtractable, ['encrypt', 'decrypt']);
    }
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
