import { BANK } from '../config/constants.js';
import { loadJson } from './vault.js';

/** Lessons that are loading or loaded, by language. */
const loads = new Map();

/** Returns the lessons in a language by topic ID. After a failure, the next call tries again. */
export function loadLessons(language) {
  if (!loads.has(language)) {
    const load = loadJson(BANK.TOPICS_FILES[language]).then(({ lessons }) => lessons);
    load.catch(() => loads.delete(language));
    loads.set(language, load);
  }
  return loads.get(language);
}
