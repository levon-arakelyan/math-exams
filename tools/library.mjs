/**
 * Encrypts the books of the library into library-encrypted/, to upload them to Cloudflare R2.
 *
 *   node tools/library.mjs
 *
 * Uses the password of the site, so after a new password all books must be encrypted and uploaded
 * again. Asks for it, or takes it from the QUESTIONS_PASSWORD environment variable.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { VAULT } from '../src/config/constants.js';
import { LIBRARY, LIBRARY_GROUPS } from '../src/config/library.js';
import { decrypt, encrypt } from '../src/services/encryption.js';
import { exists, inRoot, openVault, save } from './vault-files.mjs';

/** The originals on this computer */
const BOOKS = LIBRARY_GROUPS.flatMap(({ dir, books }) => books.map(({ file }) => `${dir}/${file}`));

const toEncryptedPath = (file) => `${LIBRARY.ENCRYPTED_DIR}/${path.basename(file)}${VAULT.EXTENSION}`;

async function checkBooks() {
  for (const file of BOOKS) {
    if (!(await exists(file))) throw new Error(`${file} is missing. Nothing was changed.`);
  }
}

/** False also for a file that is missing, unfinished, or has the old password. */
async function isEncrypted(key, file, content) {
  try {
    return Buffer.from(await decrypt(key, await readFile(inRoot(toEncryptedPath(file))))).equals(content);
  } catch {
    return false;
  }
}

/** One by one: a book takes several times its size in memory. */
async function encryptBooks(key) {
  let written = 0;
  for (const file of BOOKS) {
    const content = await readFile(inRoot(file));
    const isUnchanged = await isEncrypted(key, file, content);
    if (!isUnchanged) {
      await save(toEncryptedPath(file), await encrypt(key, content));
      if (!(await isEncrypted(key, file, content))) throw new Error(`${file} could not be encrypted.`);
      written += 1;
    }
    console.log(`${toEncryptedPath(file)}: ${isUnchanged ? 'unchanged' : 'encrypted'}`);
  }
  console.log(`${BOOKS.length} books: ${written} encrypted, ${BOOKS.length - written} unchanged.`);
}

try {
  await checkBooks();
  await encryptBooks(await openVault());
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
