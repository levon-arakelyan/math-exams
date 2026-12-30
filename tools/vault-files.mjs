/** What vault.mjs and library.mjs share: the files of the project and the password. */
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

export async function openVault() {
  if (!(await exists(VAULT.KEY_FILE))) throw new Error('No password yet. Run: node tools/vault.mjs new-password');
  const key = await openKeyFile(JSON.parse(await readFile(inRoot(VAULT.KEY_FILE), 'utf8')), await askPassword());
  if (!key) throw new Error('Wrong password. Nothing was changed.');
  return key;
}
