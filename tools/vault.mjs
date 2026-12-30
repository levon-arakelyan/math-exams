/**
 * Encrypts the readable questions in data/ into public/encrypted/, which is what the site reads.
 *
 *   node tools/vault.mjs encrypt        after changing or adding questions
 *   node tools/vault.mjs decrypt        brings data/ up to date with public/encrypted/
 *   node tools/vault.mjs new-password   makes a new password and encrypts everything with it
 *
 * Admins change public/encrypted/ on GitHub from the admin page. After "git pull", both commands
 * bring their changes into data/. A file changed in both places is never overwritten: the command
 * stops and names it. VAULT.STATE_FILE remembers how the files were the last time.
 *
 * Asks for the password, or takes it from the QUESTIONS_PASSWORD environment variable.
 */
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { ATESTAVORUM, ATESTAVORUM_TESTS } from '../src/config/atestavorum.js';
import { BANK, VAULT } from '../src/config/constants.js';
import { EXAMS } from '../src/config/exams.js';
import { PDF_EXTENSION } from '../src/config/test-pdf.js';
import { BLANK_PDF, TESTS } from '../src/config/tests.js';
import { createKeyFile, decrypt, encrypt, openKeyFile } from '../src/services/encryption.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
/** Encrypted files are named as on the site, so the public folder is added only here. */
const inRoot = (file) =>
  file.split('/')[0] === VAULT.DIR ? path.join(ROOT, VAULT.PUBLIC_DIR, file) : path.join(ROOT, file);
const exists = (file) => stat(inRoot(file)).then(() => true, () => false);

/** All files of a folder as paths like data/sat/questions/questions.json. */
async function listFiles(folder) {
  if (!(await exists(folder))) return [];
  const entries = await readdir(inRoot(folder), { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(folder, path.relative(inRoot(folder), entry.parentPath), entry.name).replaceAll('\\', '/'));
}

/** The PDFs that the site offers. Others, such as those with the answers, stay on this computer. */
const PDFS = new Set([...TESTS.map(({ pdf }) => pdf), BLANK_PDF]);
const isPublished = (file) => !file.endsWith(PDF_EXTENSION) || PDFS.has(file);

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
  const dataDirs = [...EXAMS.map(({ dataDir }) => dataDir), ATESTAVORUM.DATA_DIR];
  const files = dataDirs.map((dataDir) => `${dataDir}/${BANK.QUESTIONS_FILE}`);
  const testFiles = [...TESTS, ...ATESTAVORUM_TESTS].map(({ file }) => file);
  for (const file of [...files, ...testFiles, BANK.STRUCTURE_FILE, ...Object.values(BANK.TOPICS_FILES)]) {
    if (!(await exists(file))) throw new Error(`${file} is missing. Run "decrypt" first. Nothing was changed.`);
    JSON.parse(await readFile(inRoot(file), 'utf8'));
  }
  for (const file of PDFS) {
    if (!(await exists(file))) throw new Error(`${file} is missing. Nothing was changed.`);
  }
}

const hash = async (file) =>
  (await exists(file)) ? createHash('sha256').update(await readFile(inRoot(file))).digest('hex') : null;

/** By readable file: { data, encrypted }, the hashes of both copies. Null before the first time. */
async function readState() {
  return (await exists(VAULT.STATE_FILE)) ? JSON.parse(await readFile(inRoot(VAULT.STATE_FILE), 'utf8')) : null;
}

/** A file changed here since then keeps its old entry, so its changes are still noticed. */
async function saveState(key) {
  const known = (await readState()) ?? {};
  const files = {};
  for (const file of await listEncrypted()) {
    if (await hasSameContent(key, file)) {
      files[file] = { data: await hash(file), encrypted: await hash(VAULT.toEncryptedPath(file)) };
    } else if (known[file]) {
      files[file] = known[file];
    }
  }
  await save(VAULT.STATE_FILE, `${JSON.stringify(files, null, BANK.JSON_INDENT)}\n`);
}

const listEncrypted = async () =>
  (await listFiles(VAULT.DIR)).filter((file) => file !== VAULT.KEY_FILE).map(VAULT.toReadablePath);

const hasSameContent = async (key, file) => {
  try {
    const encrypted = await readFile(inRoot(VAULT.toEncryptedPath(file)));
    return Buffer.from(await decrypt(key, encrypted)).equals(await readFile(inRoot(file)));
  } catch {
    return false;
  }
};

/** The readable names of the files that admins changed since the last time. */
async function listIncoming() {
  const state = await readState();
  if (!state) return [];
  const incoming = [];
  for (const file of new Set([...Object.keys(state), ...(await listEncrypted())])) {
    if ((await hash(VAULT.toEncryptedPath(file))) !== (state[file]?.encrypted ?? null)) incoming.push(file);
  }
  return incoming;
}

/** Brings the changes of admins into data/. Nothing is changed when a file has two versions. */
async function pullChanges(key) {
  const state = await readState();
  const incoming = [];
  const conflicts = [];
  for (const file of await listIncoming()) {
    const here = await hash(file);
    const isChangedHere = here !== null && here !== state[file]?.data;
    const isRemoved = !(await exists(VAULT.toEncryptedPath(file)));
    if (!isChangedHere) incoming.push({ file, isRemoved });
    else if (isRemoved || !(await hasSameContent(key, file))) conflicts.push(file);
  }
  if (conflicts.length > 0) {
    throw new Error(
      `Changed both here and by an admin:\n  ${conflicts.join('\n  ')}\n` +
        'Nothing was changed. Move your copies out of data/, run "decrypt", and repeat your changes in the new files.',
    );
  }
  for (const { file, isRemoved } of incoming) {
    if (isRemoved) await rm(inRoot(file), { force: true });
    else await save(file, await decrypt(key, await readFile(inRoot(VAULT.toEncryptedPath(file)))));
  }
  if (incoming.length > 0) console.log(`${incoming.length} files changed by admins are now in ${BANK.DATA_DIR}/.`);
}

/** Unchanged files are left alone, so git only sees real changes. */
async function encryptAll(key) {
  const sources = (await listFiles(BANK.DATA_DIR)).filter(isPublished);
  let written = 0;
  for (const source of sources) {
    if (await hasSameContent(key, source)) continue;
    await save(VAULT.toEncryptedPath(source), await encrypt(key, await readFile(inRoot(source))));
    written += 1;
  }
  const current = new Set(sources);
  const outdated = (await listEncrypted()).filter((file) => !current.has(file));
  for (const file of outdated) await rm(inRoot(VAULT.toEncryptedPath(file)));
  await saveState(key);
  console.log(`${sources.length} files: ${written} encrypted, ${sources.length - written} unchanged, ${outdated.length} removed.`);
}

const commands = {
  async encrypt() {
    const key = await openVault();
    await pullChanges(key);
    await checkSources();
    await encryptAll(key);
  },
  async decrypt() {
    const key = await openVault();
    await pullChanges(key);
    let restored = 0;
    for (const file of await listEncrypted()) {
      if (await exists(file)) continue;
      await save(file, await decrypt(key, await readFile(inRoot(VAULT.toEncryptedPath(file)))));
      restored += 1;
    }
    // Before the first encrypt it is not known which copy of a different file is the newer one.
    const encrypted = await listEncrypted();
    const same = await Promise.all(encrypted.map((file) => hasSameContent(key, file)));
    if ((await readState()) || same.every(Boolean)) await saveState(key);
    console.log(`${restored} missing files restored. Files changed here were not touched.`);
  },
  async 'new-password'() {
    await checkSources();
    if ((await listIncoming()).length > 0) {
      throw new Error('Admins changed some files. Run "decrypt" first. Nothing was changed.');
    }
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
