import { ATESTAVORUM_TESTS } from '../config/atestavorum.js';
import { BANK } from '../config/constants.js';
import { TESTS } from '../config/tests.js';
import { readAtestavorum } from '../services/atestavorum.js';
import { linkExercises } from '../services/exercises.js';
import { readTest } from '../services/test-blank.js';
import { createLoader } from './loader.js';
import { loadJson, loadPictureUrl } from './vault.js';

/** Questions by the folder of their exam. */
export const questionLoader = createLoader(async (dataDir) =>
  linkExercises(await loadJson(`${dataDir}/${BANK.QUESTIONS_FILE}`)),
);

/** Tests by their ID: { pages, answers }. */
export const testLoader = createLoader(async (testId) =>
  readTest(await loadJson(TESTS.find(({ id }) => id === testId).file), testId),
);

/** Tests for teachers by their ID: { pages, answers }. */
export const atestavorumLoader = createLoader(async (testId) =>
  readAtestavorum(await loadJson(ATESTAVORUM_TESTS.find(({ id }) => id === testId).file), testId),
);

/** Lessons by language: an object with the topic IDs as keys. */
export const lessonLoader = createLoader(
  async (language) => (await loadJson(BANK.TOPICS_FILES[language])).lessons,
);

/** Addresses for <img> by the path of the picture. They work until the page is closed. */
export const pictureLoader = createLoader(loadPictureUrl);
