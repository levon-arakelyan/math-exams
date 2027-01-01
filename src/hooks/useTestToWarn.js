import { useEffect, useState } from 'react';
import {
  ATESTAVORUM_ID,
  ATESTAVORUM_TESTS,
  getSessionId,
  IS_ATESTAVORUM_ON,
} from '../config/atestavorum.js';
import { EXAM_TESTS, getExamSessionId } from '../config/exam-tests.js';
import { MIASNAKAN_ID } from '../config/exams.js';
import { FILE_TESTS, TEST_TIME, TIME_WARNING } from '../config/tests.js';
import { getPaperTiming } from '../services/atestavorum-created.js';
import { getTestMinutes } from '../services/created-tests.js';
import { getModuleDuration } from '../services/exam-tests.js';
import {
  createdPapers,
  examTestLists,
  getCreatedTests,
  subscribeToCreatedTests,
} from '../storage/created-tests.js';
import {
  getTestSession,
  getWarnedTests,
  saveWarnedTest,
  subscribeToSessions,
} from '../storage/test-sessions.js';

const EXAM_IDS = Object.keys(EXAM_TESTS);

/**
 * The tests of all exams: { id, examId, test, duration, overtime }. An attempt is saved under `id`. A test
 * with modules has `getRun(session)` instead of the duration: the { startedAt, duration } of the open
 * module, or null between them.
 */
const toItem = (test) => ({
  id: test.id,
  examId: MIASNAKAN_ID,
  test,
  duration: getTestMinutes(test) * TEST_TIME.MINUTE,
  overtime: 0,
});
const toPaperItem = (test) => {
  const { minutes, overtime } = getPaperTiming(test);
  return {
    id: getSessionId(test.id),
    examId: ATESTAVORUM_ID,
    test,
    duration: minutes * TEST_TIME.MINUTE,
    overtime: overtime * TEST_TIME.MINUTE,
  };
};
const toExamItem = (examId) => (test) => ({
  id: getExamSessionId(examId, test.id),
  examId,
  test,
  overtime: 0,
  getRun: ({ modules }) => {
    const { startedAt, finishedAt } = modules.at(-1);
    const duration = getModuleDuration(examId, test.id, modules.length - 1);
    return finishedAt ? null : { startedAt, duration };
  },
});
const toPaperItems = (tests) => (IS_ATESTAVORUM_ON ? tests.map(toPaperItem) : []);
const FIXED_TESTS = [...FILE_TESTS.map(toItem), ...toPaperItems(ATESTAVORUM_TESTS)];

/**
 * The warnings of an attempt: { type, from, until, end }. Each is shown between `from` and `until`, and
 * says how much is left until `end`.
 */
function getWarnings({ duration, overtime }, startedAt) {
  const { ENDING, OVERTIME, LAST } = TIME_WARNING;
  const endsAt = startedAt + duration;
  const end = endsAt + overtime;
  const lastFrom = end - TEST_TIME.WARNING;
  return [
    ...(duration >= TEST_TIME.MIN_WARNED_DURATION
      ? [{ type: ENDING, from: endsAt - TEST_TIME.WARNING, until: endsAt, end: endsAt }]
      : []),
    ...(overtime > 0
      ? [
          { type: OVERTIME, from: endsAt, until: lastFrom, end },
          { type: LAST, from: lastFrom, until: end, end },
        ]
      : []),
  ];
}

/** The first warning is saved under the ID of the test, as when there was no other. */
const getWarningId = (testId, type) => (type === TIME_WARNING.ENDING ? testId : `${testId}-${type}`);

const NOTHING = { tests: [], sessions: {}, warned: {} };

async function load() {
  const [created, papers, ...examTests] = await Promise.all([
    getCreatedTests(),
    createdPapers.get(),
    ...EXAM_IDS.map((examId) => examTestLists[examId].get()),
  ]);
  const tests = [
    ...FIXED_TESTS,
    ...created.map(toItem),
    ...toPaperItems(papers),
    ...examTests.flatMap((list, i) => list.map(toExamItem(EXAM_IDS[i]))),
  ];
  const [warned, ...sessions] = await Promise.all([
    getWarnedTests(),
    ...tests.map(({ id }) => getTestSession(id)),
  ]);
  return { tests, warned, sessions: Object.fromEntries(tests.map(({ id }, i) => [id, sessions[i]])) };
}

/**
 * The next warning about the time of a running test, of those that weren't shown yet: { id, examId, test,
 * startedAt, type, from, until, end, setWarned }, or null. `id` is that of the warning. It is null while
 * the page isn't visible. After that everything is read again, because it could change on another tab.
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
    const unsubscribeFromPapers = createdPapers.subscribe(update);
    const unsubscribeFromExams = EXAM_IDS.map((examId) => examTestLists[examId].subscribe(update));
    return () => {
      reading += 1;
      document.removeEventListener('visibilitychange', update);
      unsubscribe();
      unsubscribeFromTests();
      unsubscribeFromPapers();
      unsubscribeFromExams.forEach((stop) => stop());
    };
  }, []);

  if (!saved) return null;
  const { tests, sessions, warned } = saved;
  const [first] = tests
    .filter(({ id }) => sessions[id] && !sessions[id].finishedAt)
    .flatMap((item) => {
      const { examId, test, duration, overtime, getRun } = item;
      const session = sessions[item.id];
      const run = getRun ? getRun(session) : { startedAt: session.startedAt, duration };
      if (!run) return [];
      const { startedAt } = run;
      return getWarnings({ duration: run.duration, overtime }, startedAt).map((warning) => ({
        ...warning,
        id: getWarningId(item.id, warning.type),
        examId,
        test,
        startedAt,
      }));
    })
    .filter(({ id, startedAt, until }) => warned[id] !== startedAt && until > Date.now())
    .toSorted((a, b) => a.from - b.from);
  if (!first) return null;

  const setWarned = () => {
    const { id, startedAt } = first;
    setSaved((now) => now && { ...now, warned: { ...now.warned, [id]: startedAt } });
    saveWarnedTest(id, startedAt).catch(console.error);
  };
  return { ...first, setWarned };
}
