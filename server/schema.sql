-- Each person of the site. Names and passwords are not here.
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  -- Grows with every change, so that a device can ask only for what is new
  revision INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  -- When the server noticed that the person was removed from the site
  removed_at INTEGER
) WITHOUT ROWID;

-- An answer, a test and so on, as JSON. A deleted one stays without its value, for the other devices.
CREATE TABLE IF NOT EXISTS records (
  account_id TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT,
  changed_at INTEGER NOT NULL,
  revision INTEGER NOT NULL,
  PRIMARY KEY (account_id, key)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS records_by_revision ON records (account_id, revision);
