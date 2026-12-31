import { ATESTAVORUM_ID, getSessionId } from '../config/atestavorum.js';
import { BROWSER_DB } from '../config/constants.js';
import { EXAM_TESTS, getExamSessionId } from '../config/exam-tests.js';
import { MIASNAKAN_ID } from '../config/exams.js';
import { getDomainOfSkill, getSkill } from '../config/taxonomy.js';
import { getTopicName } from './topic-structure.js';

const { KEYS } = BROWSER_DB;

/** The questions of an exam are grouped by skill, or by topic where they have no skills. */
function getGroup({ language }, { skill, topics }) {
  if (skill) return { id: skill, name: getSkill(skill).name, domain: getDomainOfSkill(skill).name };
  return { id: topics[0], name: getTopicName(topics[0], language) };
}

/**
 * How the questions of an exam were answered on the first try, the weakest topics first:
 * [{ id, name, domain, answered, correct, mistakes }]. A mistake is { question, answer, isFixed }, and
 * `isFixed` tells if a later answer was correct. `records` are from loadStudent.
 */
export function getTopicResults(exam, questions, records) {
  const groups = new Map();
  for (const question of questions) {
    const record = records.get(`${KEYS.PROGRESS}/${question.id}`);
    if (!record) continue;
    const own = getGroup(exam, question);
    const group = groups.get(own.id) ?? { ...own, answered: 0, correct: 0, mistakes: [] };
    groups.set(own.id, group);
    const { answer, isCorrect } = record.first ?? record;
    group.answered += 1;
    if (isCorrect) group.correct += 1;
    else group.mistakes.push({ question, answer, isFixed: record.isCorrect === true });
  }
  return [...groups.values()].toSorted(
    (a, b) => a.correct / a.answered - b.correct / b.answered || b.answered - a.answered,
  );
}

/** Where the created tests of an exam are, and the name of an attempt */
const TEST_KEYS = {
  [MIASNAKAN_ID]: { list: KEYS.CREATED_TESTS, getId: (id) => id },
  [ATESTAVORUM_ID]: { list: KEYS.CREATED_PAPERS, getId: getSessionId },
  sat: { list: KEYS.CREATED_SAT, getId: (id) => getExamSessionId('sat', id) },
  act: { list: KEYS.CREATED_ACT, getId: (id) => getExamSessionId('act', id) },
};

/** The tests of an exam that were started, the newest first: [{ test, session }] */
export function getStartedTests(exam, records) {
  const { list, getId } = TEST_KEYS[exam.id];
  const prefix = `${list}/`;
  const created = [...records]
    .filter(([key]) => key.startsWith(prefix))
    .map(([key, test]) => ({ id: key.slice(prefix.length), ...test }));
  return [...exam.tests, ...created]
    .map((test) => ({ test, session: records.get(`${KEYS.TEST}-${getId(test.id)}`) }))
    .filter(({ session }) => session)
    .toSorted((a, b) => b.session.startedAt - a.session.startedAt);
}

/** If the exam has tests in modules, as SAT and ACT */
export const hasModules = (exam) => exam.id in EXAM_TESTS;
