/**
 * Encrypts the readable questions in data/ into public/encrypted/, which is what the site reads.
 *
 *   node tools/vault.mjs encrypt        after changing or adding questions
 *   node tools/vault.mjs decrypt        restores missing files of data/ from public/encrypted/
 *   node tools/vault.mjs new-password   makes a new password and encrypts everything with it
 *
 * Asks for the password, or takes it from the QUESTIONS_PASSWORD environment variable.
 */
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { ATESTAVORUM_TESTS } from '../src/config/atestavorum.js';
import { BANK, VAULT } from '../src/config/constants.js';
import { EXAMS } from '../src/config/exams.js';
import { TESTS } from '../src/config/tests.js';
import { createKeyFile, decrypt, encrypt, openKeyFile } from '../src/services/encryption.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
/** Encrypted files are named as on the site, so the public folder is added only here. */
const inRoot = (file) =>
  file.split('/')[0] === VAULT.DIR ? path.join(ROOT, VAULT.PUBLIC_DIR, file) : path.join(ROOT, file);
const exists = (file) => stat(inRoot(file)).then(() => true, () => false);

/** All files of a folder as paths like data/sat/questions.json. */
async function listFiles(folder) {
  if (!(await exists(folder))) return [];
  const entries = await readdir(inRoot(folder), { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(folder, path.relative(inRoot(folder), entry.parentPath), entry.name).replaceAll('\\', '/'));
}

async function save(file, content) {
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

async function openVault() {
  if (!(await exists(VAULT.KEY_FILE))) throw new Error('No password yet. Run: node tools/vault.mjs new-password');
  const key = await openKeyFile(JSON.parse(await readFile(inRoot(VAULT.KEY_FILE), 'utf8')), await askPassword());
  if (!key) throw new Error('Wrong password. Nothing was changed.');
  return key;
}

function generatePassword() {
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

/** Without these files in data/, encrypting would drop content that exists only in public/encrypted/. */
async function checkSources() {
  const files = EXAMS.map(({ dataDir }) => `${dataDir}/${BANK.QUESTIONS_FILE}`);
  const testFiles = [...TESTS, ...ATESTAVORUM_TESTS].map(({ file }) => file);
  for (const file of [...files, ...testFiles, ...Object.values(BANK.TOPICS_FILES)]) {
    if (!(await exists(file))) throw new Error(`${file} is missing. Run "decrypt" first. Nothing was changed.`);
    JSON.parse(await readFile(inRoot(file), 'utf8'));
  }
}

const isSame = async (key, file, content) => {
  try {
    return Buffer.from(await decrypt(key, await readFile(inRoot(file)))).equals(content);
  } catch {
    return false;
  }
};

/** Unchanged files are left alone, so git only sees real changes. */
async function encryptAll(key) {
  const sources = await listFiles(BANK.DATA_DIR);
  let written = 0;
  for (const source of sources) {
    const content = await readFile(inRoot(source));
    const target = VAULT.toEncryptedPath(source);
    if (await isSame(key, target, content)) continue;
    await save(target, await encrypt(key, content));
    written += 1;
  }
  const current = new Set([VAULT.KEY_FILE, ...sources.map(VAULT.toEncryptedPath)]);
  const outdated = (await listFiles(VAULT.DIR)).filter((file) => !current.has(file));
  for (const file of outdated) await rm(inRoot(file));
  console.log(`${sources.length} files: ${written} encrypted, ${sources.length - written} unchanged, ${outdated.length} removed.`);
}

const commands = {
  async encrypt() {
    await checkSources();
    await encryptAll(await openVault());
  },
  async decrypt() {
    const key = await openVault();
    let restored = 0;
    for (const file of await listFiles(VAULT.DIR)) {
      if (file === VAULT.KEY_FILE) continue;
      const target = VAULT.toReadablePath(file);
      if (await exists(target)) continue;
      await save(target, await decrypt(key, await readFile(inRoot(file))));
      restored += 1;
    }
    console.log(`${restored} missing files restored. Existing files were not touched.`);
  },
  async 'new-password'() {
    await checkSources();
    const password = generatePassword();
    const { key, keyFile } = await createKeyFile(password);
    // Shown first: if anything below fails, the password is still known.
    console.log(`New password: ${password}\nWrite it down. It is not saved anywhere.`);
    await save(VAULT.KEY_FILE, `${JSON.stringify(keyFile, null, BANK.JSON_INDENT)}\n`);
    await encryptAll(key);
  },
};

const command = commands[process.argv[2]];
if (!command) {
  console.error(`Usage: node tools/vault.mjs ${Object.keys(commands).join(' | ')}`);
  process.exitCode = 1;
} else {
  await command().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
