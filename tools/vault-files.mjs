/** What the tools share: the files of the project and the password. */
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { VAULT } from '../src/config/constants.js';
import { openKeyFile } from '../src/services/encryption.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
/** Encrypted files are named as on the site, so the public folder is added only here. */
export const inRoot = (file) =>
  file.split('/')[0] === VAULT.DIR ? path.join(ROOT, VAULT.PUBLIC_DIR, file) : path.join(ROOT, file);
export const exists = (file) => stat(inRoot(file)).then(() => true, () => false);

export async function save(file, content) {
  await mkdir(path.dirname(inRoot(file)), { recursive: true });
  await writeFile(inRoot(file), content);
}

async function askPassword() {
  const fromEnvironment = process.env[VAULT.PASSWORD_VARIABLE];
  if (fromEnvironment) return fromEnvironment.trim();
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await terminal.question('Password: ');
  terminal.close();
  return answer.trim();
}

export function generatePassword() {
  const { ALPHABET, GROUPS, GROUP_LENGTH } = VAULT.PASSWORD;
  // Bytes past the last whole multiple would make some characters more likely, so they are skipped.
  const limit = 256 - (256 % ALPHABET.length);
  const pick = () => {
    for (;;) {
      const [byte] = crypto.getRandomValues(new Uint8Array(1));
      if (byte < limit) return ALPHABET[byte % ALPHABET.length];
    }
  };
  return Array.from({ length: GROUPS }, () => Array.from({ length: GROUP_LENGTH }, pick).join('')).join('-');
}

export const readKeyFile = async () => JSON.parse(await readFile(inRoot(VAULT.KEY_FILE), 'utf8'));

/**
 * Returns { key, password }. Takes only the password of the site, not of a student. The options are those of
 * openKeyFile.
 */
export async function openSite(options) {
  if (!(await exists(VAULT.KEY_FILE))) throw new Error('No password yet. Run: node tools/vault.mjs new-password');
  const password = await askPassword();
  const opened = await openKeyFile(await readKeyFile(), password, options);
  if (!opened) throw new Error('Wrong password. Nothing was changed.');
  return { key: opened.key, password };
}

export const openVault = async () => (await openSite()).key;
