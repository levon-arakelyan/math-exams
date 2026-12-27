import { VAULT } from '../config/constants.js';

/** Works the same in the browser and in Node, so the site and tools/vault.mjs share it. */
const { subtle } = globalThis.crypto;

const pipe = async (bytes, transform) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(transform)).arrayBuffer());

/** Byte by byte: a large file is too much for one call of fromCharCode. */
export const toBase64 = (bytes) =>
  btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
export const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

/** Slow on purpose: it makes guessing passwords expensive. */
export async function deriveKey(password, salt, iterations) {
  const material = await subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    VAULT.KEY_DERIVATION,
    false,
    ['deriveKey'],
  );
  return subtle.deriveKey(
    { name: VAULT.KEY_DERIVATION, hash: VAULT.HASH, salt, iterations },
    material,
    { name: VAULT.CIPHER, length: VAULT.KEY_BITS },
    false,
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

/** Returns the key, or null when the password doesn't belong to this key file. */
export async function openKeyFile({ salt, iterations, check }, password) {
  const key = await deriveKey(password, fromBase64(salt), iterations);
  try {
    await decrypt(key, fromBase64(check));
    return key;
  } catch {
    return null;
  }
}

export async function createKeyFile(password) {
  const salt = crypto.getRandomValues(new Uint8Array(VAULT.SALT_BYTES));
  const key = await deriveKey(password, salt, VAULT.ITERATIONS);
  const check = await encrypt(key, crypto.getRandomValues(new Uint8Array(VAULT.SALT_BYTES)));
  const keyFile = { salt: toBase64(salt), iterations: VAULT.ITERATIONS, check: toBase64(check) };
  return { key, keyFile };
}
