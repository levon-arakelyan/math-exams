import { BANK } from '../config/constants.js';
import { loadJson } from './vault.js';

let loading = null;

/** Returns the lessons by topic ID. After a failure, the next call tries again. */
export function loadLessons() {
  loading ??= loadJson(BANK.TOPICS_FILE).then(
    ({ lessons }) => lessons,
    (error) => {
      loading = null;
      throw error;
    },
  );
  return loading;
}
