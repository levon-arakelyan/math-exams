import { FEEDBACK, FEEDBACK_TYPES } from '../../src/config/feedback.js';
import { DAY } from '../../src/config/sync.js';

const isText = (value, max) => typeof value === 'string' && value.length <= max;

export const isMessage = (body) =>
  FEEDBACK_TYPES.includes(body?.type) &&
  isText(body.text, FEEDBACK.MAX_TEXT) &&
  body.text.trim().length > 0 &&
  isText(body.page, FEEDBACK.MAX_PAGE) &&
  isText(body.device, FEEDBACK.MAX_DEVICE) &&
  Array.isArray(body.questions) &&
  body.questions.length <= FEEDBACK.MAX_QUESTIONS &&
  body.questions.every((id) => isText(id, FEEDBACK.MAX_QUESTION_ID));

export const isMark = (body) => Number.isSafeInteger(body?.id) && typeof body.isDone === 'boolean';

/** Returns false if this person has already sent too many today. */
export async function saveMessage(db, accountId, { type, text, page, questions, device }) {
  const now = Date.now();
  const { meta } = await db
    .prepare(
      `INSERT INTO messages (account_id, type, text, page, questions, device, sent_at)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7
       WHERE (SELECT COUNT(*) FROM messages WHERE account_id = ?1 AND sent_at > ?8) < ?9`,
    )
    .bind(
      accountId,
      type,
      text.trim(),
      page,
      JSON.stringify(questions),
      device,
      now,
      now - DAY,
      FEEDBACK.MAX_PER_DAY,
    )
    .run();
  return meta.changes > 0;
}

/** Those that are not done first, and the newest ones first: [{ id, accountId, type, …, doneAt }] */
export async function listMessages(db) {
  const { results } = await db
    .prepare(
      `SELECT id, account_id AS accountId, type, text, page, questions, device, sent_at AS sentAt,
         done_at AS doneAt
       FROM messages ORDER BY done_at IS NOT NULL, sent_at DESC LIMIT ?`,
    )
    .bind(FEEDBACK.MAX_SHOWN)
    .all();
  return results.map((message) => ({ ...message, questions: JSON.parse(message.questions) }));
}

export const countNewMessages = (db) =>
  db.prepare('SELECT COUNT(*) AS count FROM messages WHERE done_at IS NULL').first();

export async function markMessage(db, { id, isDone }) {
  await db
    .prepare('UPDATE messages SET done_at = ? WHERE id = ?')
    .bind(isDone ? Date.now() : null, id)
    .run();
}
