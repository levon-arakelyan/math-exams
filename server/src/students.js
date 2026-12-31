import { BROWSER_DB } from '../../src/config/constants.js';
import { DEFAULT_QUESTIONS_EXAM, QUESTION_EXAMS } from '../../src/config/sync.js';

const ANSWERS = `${BROWSER_DB.KEYS.PROGRESS}/`;
const EXAM_CASES = QUESTION_EXAMS.map(
  ({ examId, prefix }) => `WHEN key GLOB '${ANSWERS}${prefix}*' THEN '${examId}'`,
).join(' ');
/** The first try counts, because later ones are made with the correct answer known. */
const IS_CORRECT = `COALESCE(json_extract(value, '$.first.isCorrect'), json_extract(value, '$.isCorrect'))`;

/** Everyone who has opened the site: [{ id, lastSeen, exams: { sat: { answered, correct } } }] */
export async function listStudents(db) {
  const [accounts, counts] = await db.batch([
    db.prepare('SELECT id, last_seen AS lastSeen FROM accounts'),
    db.prepare(
      `SELECT account_id AS id, CASE ${EXAM_CASES} ELSE '${DEFAULT_QUESTIONS_EXAM}' END AS exam,
         COUNT(*) AS answered, SUM(${IS_CORRECT}) AS correct
       FROM records WHERE key GLOB '${ANSWERS}*' AND value IS NOT NULL GROUP BY 1, 2`,
    ),
  ]);
  const exams = Object.groupBy(counts.results, ({ id }) => id);
  return accounts.results.map((account) => ({
    ...account,
    exams: Object.fromEntries(
      (exams[account.id] ?? []).map(({ exam, answered, correct }) => [exam, { answered, correct }]),
    ),
  }));
}

/** All records of a person: { lastSeen, records: [[key, value]] }. The values are still JSON texts. */
export async function readStudent(db, id) {
  const [accounts, records] = await db.batch([
    db.prepare('SELECT last_seen AS lastSeen FROM accounts WHERE id = ?').bind(id),
    db.prepare('SELECT key, value FROM records WHERE account_id = ? AND value IS NOT NULL').bind(id),
  ]);
  return {
    lastSeen: accounts.results[0]?.lastSeen ?? null,
    records: records.results.map(({ key, value }) => [key, value]),
  };
}
