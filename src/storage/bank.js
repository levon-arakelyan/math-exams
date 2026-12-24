import { BANK } from '../config/constants.js';
import { linkExercises } from '../services/exercises.js';
import { createLoader } from './loader.js';
import { loadJson, loadPictureUrl } from './vault.js';

/** Questions by the folder of their exam. */
export const questionLoader = createLoader(async (dataDir) =>
  linkExercises(await loadJson(`${dataDir}/${BANK.QUESTIONS_FILE}`)),
);

/** Lessons by language: an object with the topic IDs as keys. */
export const lessonLoader = createLoader(
  async (language) => (await loadJson(BANK.TOPICS_FILES[language])).lessons,
);

/** Addresses for <img> by the path of the picture. They work until the page is closed. */
export const pictureLoader = createLoader(loadPictureUrl);
