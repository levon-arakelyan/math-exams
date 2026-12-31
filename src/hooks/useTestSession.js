import { useEffect, useState } from 'react';
import { getTestSession, saveTestSession, subscribeToOtherSessions } from '../storage/test-sessions.js';

/**
 * The saved attempt at a test, also when another device or tab changes it: { startedAt, finishedAt, marks, notes }.
 * It is undefined while it loads, and null if the test was never started. `finishedAt` is null until
 * the test is handed in. `marks` are on the blank, and `notes` are the answers in the booklet, which
 * don't count.
 */
export function useTestSession(testId) {
  const [session, setSession] = useState();

  useEffect(() => {
    let isCurrent = true;
    const unsubscribe = subscribeToOtherSessions((id, next) => {
      if (id !== testId) return;
      // What is still loading is older.
      isCurrent = false;
      setSession(next);
    });
    getTestSession(testId)
      .catch((error) => {
        // The test still works if the browser blocks storage; it just isn't saved.
        console.error(error);
        return null;
      })
      .then((saved) => isCurrent && setSession(saved ?? null));
    return () => {
      isCurrent = false;
      unsubscribe();
    };
  }, [testId]);

  /** The result can be awaited, before a page that reads the saved attempt is opened. */
  const save = (next) => {
    setSession(next);
    return saveTestSession(testId, next).catch((error) => {
      console.error('The test could not be saved in this browser.', error);
    });
  };
  return { session, save };
}
