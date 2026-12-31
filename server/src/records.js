import { DAY, SYNC } from '../../src/config/sync.js';

/** Saves the changes of one device, and returns those of the others: { now, revision, changes }. */
export async function syncRecords(db, accountId, { since, changes }) {
  const now = Date.now();
  const rows = changes.map(({ key, value, changedAt }) => [
    key,
    value === null ? null : JSON.stringify(value),
    // A clock that is ahead must not win over later changes.
    Math.min(changedAt, now),
  ]);
  // One transaction, so two devices can't get the same revision.
  const results = await db.batch([
    db
      .prepare(
        `INSERT INTO accounts (id, revision, last_seen) VALUES (?1, ?3, ?2)
         ON CONFLICT (id) DO UPDATE SET revision = revision + ?3, last_seen = ?2, removed_at = NULL`,
      )
      .bind(accountId, now, rows.length > 0 ? 1 : 0),
    // The latest change of a record wins.
    db
      .prepare(
        `INSERT INTO records (account_id, key, value, changed_at, revision)
         SELECT ?1, json_extract(value, '$[0]'), json_extract(value, '$[1]'), json_extract(value, '$[2]'),
           (SELECT revision FROM accounts WHERE id = ?1)
         FROM json_each(?2) WHERE true
         ON CONFLICT (account_id, key) DO UPDATE
         SET value = excluded.value, changed_at = excluded.changed_at, revision = excluded.revision
         WHERE excluded.changed_at >= records.changed_at`,
      )
      .bind(accountId, JSON.stringify(rows)),
    db
      .prepare('SELECT key, value FROM records WHERE account_id = ? AND revision > ?')
      .bind(accountId, since),
    db.prepare('SELECT revision FROM accounts WHERE id = ?').bind(accountId),
  ]);
  return {
    now,
    revision: results[3].results[0].revision,
    changes: results[2].results.map(({ key, value }) => ({ key, value: JSON.parse(value) })),
  };
}

/** Notices who was removed or came back, and deletes the answers and messages of those removed long ago. */
export async function removeOldAccounts(db, accounts) {
  const ids = JSON.stringify(accounts.map(({ id }) => id));
  const now = Date.now();
  const limit = now - SYNC.KEPT_DAYS * DAY;
  await db.batch([
    db
      .prepare(
        `UPDATE accounts SET removed_at = NULL
         WHERE removed_at IS NOT NULL AND id IN (SELECT value FROM json_each(?))`,
      )
      .bind(ids),
    db
      .prepare(
        `UPDATE accounts SET removed_at = ?
         WHERE removed_at IS NULL AND id NOT IN (SELECT value FROM json_each(?))`,
      )
      .bind(now, ids),
    db
      .prepare('DELETE FROM records WHERE account_id IN (SELECT id FROM accounts WHERE removed_at < ?)')
      .bind(limit),
    db
      .prepare('DELETE FROM messages WHERE account_id IN (SELECT id FROM accounts WHERE removed_at < ?)')
      .bind(limit),
    db.prepare('DELETE FROM accounts WHERE removed_at < ?').bind(limit),
  ]);
}
