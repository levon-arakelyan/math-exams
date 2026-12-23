import { BANK, BROWSER_DB, IMAGE } from '../config/constants.js';
import { linkExercises } from '../services/exercises.js';
import { getValue, setValue } from './browser-db.js';
import { loadJson } from './vault.js';

export class WrongFolderError extends Error {}
export class PermissionDeniedError extends Error {}

export const canSaveQuestions = () => 'showDirectoryPicker' in window;

/** Questions by folder. The exam pages and the lessons share them. */
const questionLoads = new Map();

/** After a failure, the next call tries again. */
export function loadQuestions(dataDir) {
  if (!questionLoads.has(dataDir)) {
    const load = loadJson(`${dataDir}/${BANK.QUESTIONS_FILE}`).then(linkExercises);
    load.catch(() => questionLoads.delete(dataDir));
    questionLoads.set(dataDir, load);
  }
  return questionLoads.get(dataDir);
}

export const loadKnownFormulas = () => loadJson(`${BANK.UPLOAD_DIR}/${BANK.FORMULAS_FILE}`);

/** Must be called from a click: the browser may need to ask for permission. */
export async function getProjectFolder() {
  const access = { mode: 'readwrite' };
  const saved = await getValue(BROWSER_DB.KEYS.FOLDER);
  if (saved) {
    const isGranted =
      (await saved.queryPermission(access)) === 'granted' ||
      (await saved.requestPermission(access)) === 'granted';
    if (!isGranted) throw new PermissionDeniedError();
    // The folder may have been moved or deleted since; if so, ask for it again.
    if (await isProjectFolder(saved)) return saved;
  }
  const folder = await window.showDirectoryPicker({ id: BANK.PICKER_ID, ...access });
  if (!(await isProjectFolder(folder))) throw new WrongFolderError();
  await setValue(BROWSER_DB.KEYS.FOLDER, folder);
  return folder;
}

async function isProjectFolder(folder) {
  try {
    await folder.getFileHandle(BANK.PROJECT_MARKERS.file);
    await Promise.all(
      BANK.PROJECT_MARKERS.directories.map((name) => folder.getDirectoryHandle(name)),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Saves readable files in data/. Run tools/vault.mjs afterwards, or the site won't show them.
 * Writes pictures first and questions.json last, so an interrupted save
 * never leaves the bank pointing at pictures that don't exist.
 * Returns the complete, updated list of questions.
 */
export async function saveQuestions(folder, { drafts, formulas, onProgress }) {
  let dataDir = folder;
  for (const name of BANK.UPLOAD_DIR.split('/')) dataDir = await dataDir.getDirectoryHandle(name);
  const bank = await readJson(dataDir, BANK.QUESTIONS_FILE, { questions: [] });
  const known = await readJson(dataDir, BANK.FORMULAS_FILE, {});
  const byId = new Map(bank.questions.map((question) => [question.id, question]));

  for (const [index, draft] of drafts.entries()) {
    onProgress(index + 1, drafts.length);
    byId.set(draft.id, {
      ...draft,
      figures: await saveFigures(dataDir, draft),
      updatedAt: Date.now(),
    });
  }

  const questions = [...byId.values()];
  await writeJson(dataDir, BANK.FORMULAS_FILE, { ...known, ...formulas });
  await writeJson(dataDir, BANK.QUESTIONS_FILE, { version: BANK.SCHEMA_VERSION, questions });
  return questions;
}

async function saveFigures(dataDir, { id, figures }) {
  const entries = Object.entries(figures);
  if (entries.length === 0) return {};
  const imagesDir = await dataDir.getDirectoryHandle(BANK.IMAGES_DIR, { create: true });
  const questionDir = await imagesDir.getDirectoryHandle(id, { create: true });
  const saved = {};
  for (const [name, { blob, width, height }] of entries) {
    const fileName = `${name}.${IMAGE.EXTENSION}`;
    await writeFile(questionDir, fileName, blob);
    saved[name] = { src: [BANK.UPLOAD_DIR, BANK.IMAGES_DIR, id, fileName].join('/'), width, height };
  }
  return saved;
}

/** A missing file means a new bank; a damaged one must stop the save, not be overwritten. */
async function readJson(directory, name, fallback) {
  let handle;
  try {
    handle = await directory.getFileHandle(name);
  } catch (error) {
    if (error.name === 'NotFoundError') return fallback;
    throw error;
  }
  return JSON.parse(await (await handle.getFile()).text());
}

const writeJson = (directory, name, value) =>
  writeFile(directory, name, `${JSON.stringify(value, null, BANK.JSON_INDENT)}\n`);

async function writeFile(directory, name, content) {
  const handle = await directory.getFileHandle(name, { create: true });
  const stream = await handle.createWritable();
  await stream.write(content);
  await stream.close();
}
