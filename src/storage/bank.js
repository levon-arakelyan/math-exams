import { ATESTAVORUM, ATESTAVORUM_TESTS } from '../config/atestavorum.js';
import { BANK } from '../config/constants.js';
import { findExam, MIASNAKAN_ID } from '../config/exams.js';
import { findTest } from '../config/tests.js';
import { readAtestavorum, toExamQuestions } from '../services/atestavorum.js';
import { buildTest } from '../services/created-tests.js';
import { linkExercises } from '../services/exercises.js';
import { readTest } from '../services/test-blank.js';
import { setTopicStructure } from '../services/topic-structure.js';
import { createLoader } from './loader.js';
import { loadFile, loadJson, loadPictureUrl, unlock, unlockWithSaved } from './vault.js';

/** The pages need the topics from the start, so they are loaded together with unlocking. */
async function prepare(isUnlocked) {
  if (isUnlocked) setTopicStructure(await loadJson(BANK.STRUCTURE_FILE));
  return isUnlocked;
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

/** Tests for teachers by their ID: { pages, answers }. */
export const atestavorumLoader = createLoader(async (testId) =>
  readAtestavorum(await loadJson(ATESTAVORUM_TESTS.find(({ id }) => id === testId).file), testId),
);

/** The questions of all tests for teachers. */
const loadAtestavorumQuestions = async () => {
  const tests = await Promise.all(ATESTAVORUM_TESTS.map(({ id }) => atestavorumLoader.load(id)));
  return tests.flatMap((data, i) => toExamQuestions(data, ATESTAVORUM_TESTS[i]));
};

/** Questions by the folder of their exam. */
export const questionLoader = createLoader(async (dataDir) =>
  dataDir === ATESTAVORUM.DATA_DIR
    ? loadAtestavorumQuestions()
    : linkExercises(await loadJson(`${dataDir}/${BANK.QUESTIONS_FILE}`)),
);

/** Lessons by language: an object with the topic IDs as keys. */
export const lessonLoader = createLoader(
  async (language) => (await loadJson(BANK.TOPICS_FILES[language])).lessons,
);

/** Original PDFs by their path. */
export const pdfLoader = createLoader(loadFile);

/** Addresses for <img> by the path of the picture. They work until the page is closed. */
export const pictureLoader = createLoader(loadPictureUrl);
