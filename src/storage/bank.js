import { ATESTAVORUM, findAtestavorumTest } from '../config/atestavorum.js';
import { BANK } from '../config/constants.js';
import { findExam, MIASNAKAN_ID } from '../config/exams.js';
import { findTest } from '../config/tests.js';
import { buildPaper } from '../services/atestavorum-created.js';
import { readAtestavorum } from '../services/atestavorum.js';
import { buildTest } from '../services/created-tests.js';
import { linkExercises } from '../services/exercises.js';
import { readTest } from '../services/test-blank.js';
import { setTopicStructure } from '../services/topic-structure.js';
import { createLoader } from './loader.js';
import { openRecords } from './records.js';
import { startSync } from './sync.js';
import { getAccount, loadFile, loadJson, loadPictureUrl, unlock, unlockWithSaved } from './vault.js';

/** The pages need the topics and the answers of the person from the start. */
async function prepare(isUnlocked) {
  if (!isUnlocked) return false;
  const { id, login } = getAccount();
  const [structure] = await Promise.all([loadJson(BANK.STRUCTURE_FILE), openRecords(id)]);
  setTopicStructure(structure);
  startSync(id, login);
  return true;
}

/** Both return whether the password is right. */
export const openBank = async (password) => prepare(await unlock(password));
export const openBankWithSaved = async () => prepare(await unlockWithSaved());

const loadCreatedTest = async (code) =>
  buildTest(await questionLoader.load(findExam(MIASNAKAN_ID).dataDir), code);

/**
 * Tests by their ID: { pages, answers }. Any other ID is the code of a test made from the books, and
 * then it can be null, if there is no such test.
 */
export const testLoader = createLoader(async (testId) => {
  const real = findTest(testId);
  const file = real ? await loadJson(real.file) : await loadCreatedTest(testId);
  return file && readTest(file, testId);
});

/**
 * Tests for teachers by their ID: { pages, answers }. Any other ID is the code of a test made from the
 * question bank, and then it can be null, if there is no such test.
 */
export const atestavorumLoader = createLoader(async (testId) => {
  const real = findAtestavorumTest(testId);
  return real
    ? readAtestavorum(await loadJson(real.file), testId)
    : buildPaper(await questionLoader.load(ATESTAVORUM.DATA_DIR), testId);
});

/** Questions by the folder of their exam. */
export const questionLoader = createLoader(async (dataDir) =>
  linkExercises(await loadJson(`${dataDir}/${BANK.QUESTIONS_FILE}`)),
);

/** Lessons by language: an object with the topic IDs as keys. */
export const lessonLoader = createLoader(
  async (language) => (await loadJson(BANK.TOPICS_FILES[language])).lessons,
);

/** Original PDFs by their path. */
export const pdfLoader = createLoader(loadFile);

/** Addresses for <img> by the path of the picture. They work until the page is closed. */
export const pictureLoader = createLoader(loadPictureUrl);
