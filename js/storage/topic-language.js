import { BANK, TOPIC_LANGUAGE } from '../config/constants.js';

const isKnown = (language) => language in BANK.TOPICS_FILES;

let current = readSaved() ?? TOPIC_LANGUAGE.DEFAULT;

/** The language of the topic list and the lessons. */
export const getTopicLanguage = () => current;

/** Without browser storage the choice still works, but only until the page is closed. */
export function setTopicLanguage(language) {
  current = language;
  try {
    localStorage.setItem(TOPIC_LANGUAGE.STORAGE_KEY, language);
  } catch (error) {
    console.error(error);
  }
}

function readSaved() {
  try {
    const saved = localStorage.getItem(TOPIC_LANGUAGE.STORAGE_KEY);
    return isKnown(saved) ? saved : null;
  } catch {
    return null;
  }
}
