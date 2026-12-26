import { useEffect, useState } from 'react';
import { BROWSER_DB } from '../config/constants.js';
import { getValue, setValue } from '../storage/browser-db.js';

/**
 * The attempt at a test that is saved in this browser: { startedAt, finishedAt, marks, drafts, notes }.
 * It is undefined while it loads, and null if the test was never started. `finishedAt` is null until
 * the test is handed in. `marks` on the blank are final, `drafts` can still be changed, and `notes` are
 * the answers in the booklet, which don't count.
 */
export function useTestSession(testId) {
  const [session, setSession] = useState();
  const key = `${BROWSER_DB.KEYS.TEST}-${testId}`;

  useEffect(() => {
    let isCurrent = true;
    getValue(key)
      .catch((error) => {
        // The test still works if the browser blocks storage; it just isn't saved.
        console.error(error);
        return null;
      })
      .then((saved) => isCurrent && setSession(saved ?? null));
    return () => {
      isCurrent = false;
    };
  }, [key]);

  const save = (next) => {
    setSession(next);
    setValue(key, next).catch((error) => {
      console.error('The test could not be saved in this browser.', error);
    });
  };
  return { session, save };
}
