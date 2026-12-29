import { useEffect, useState } from 'react';
import { TEST_TIME, TESTS } from '../config/tests.js';
import { getCreatedTests, subscribeToCreatedTests } from '../storage/created-tests.js';
import {
  getTestSession,
  getWarnedTests,
  saveWarnedTest,
  subscribeToSessions,
} from '../storage/test-sessions.js';

const NOTHING = { tests: [], sessions: {}, warned: {} };

async function load() {
  const tests = [...TESTS, ...(await getCreatedTests())];
  const [warned, ...sessions] = await Promise.all([
    getWarnedTests(),
    ...tests.map(({ id }) => getTestSession(id)),
  ]);
  return { tests, warned, sessions: Object.fromEntries(tests.map(({ id }, i) => [id, sessions[i]])) };
}

/**
 * The running test that ends first, of those whose end wasn't warned about: { test, startedAt,
 * endsAt, setWarned }, or null. It is null while the page isn't visible. After that everything is
 * read again, because it could change on another tab.
 */
export function useTestToWarn() {
  const [saved, setSaved] = useState(null);

  useEffect(() => {
    // Only the last reading counts.
    let reading = 0;
    const read = async () => {
      reading += 1;
      const own = reading;
      const next = await load().catch((error) => {
        console.error(error);
        return NOTHING;
      });
      if (own === reading) setSaved(next);
    };
    const update = () => {
      if (document.visibilityState === 'visible') read();
      else {
        reading += 1;
        setSaved(null);
      }
    };
    const change = (testId, session) => {
      setSaved((now) => now && { ...now, sessions: { ...now.sessions, [testId]: session } });
    };
    update();
    document.addEventListener('visibilitychange', update);
    const unsubscribe = subscribeToSessions(change);
    const unsubscribeFromTests = subscribeToCreatedTests(update);
    return () => {
      reading += 1;
      document.removeEventListener('visibilitychange', update);
      unsubscribe();
      unsubscribeFromTests();
    };
  }, []);

  if (!saved) return null;
  const { tests, sessions, warned } = saved;
  const [first] = tests
    .filter(({ id }) => {
      const session = sessions[id];
      return session && !session.finishedAt && warned[id] !== session.startedAt;
    })
    .map((test) => {
      const { startedAt } = sessions[test.id];
      return { test, startedAt, endsAt: startedAt + TEST_TIME.DURATION };
    })
    .filter(({ endsAt }) => endsAt > Date.now())
    .toSorted((a, b) => a.endsAt - b.endsAt);
  if (!first) return null;

  const setWarned = () => {
    const { test, startedAt } = first;
    setSaved((now) => now && { ...now, warned: { ...now.warned, [test.id]: startedAt } });
    saveWarnedTest(test.id, startedAt).catch(console.error);
  };
  return { ...first, setWarned };
}
