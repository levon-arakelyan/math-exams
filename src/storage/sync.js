import { BROWSER_DB } from '../config/constants.js';
import { SYNC, SYNC_STATUS } from '../config/sync.js';
import { readOutbox, readSyncState, resendAll, saveReply, subscribeToWrites } from './records.js';
import { forgetPassword } from './vault.js';

/** Sends the changes of this device to the server, and gets those of the others. */
let account = null;
let status = SYNC_STATUS.OFF;
let timer = null;
const listeners = new Set();

export const getSyncStatus = () => status;
export function subscribeToSyncStatus(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function setStatus(next) {
  if (status === next) return;
  status = next;
  listeners.forEach((listener) => listener());
}

/**
 * As many of the changes as fit in one request. One that the server would refuse is left out, or the others
 * would never be sent. */
function pickChanges(outbox) {
  const picked = [];
  let length = 0;
  for (const change of outbox) {
    const size = JSON.stringify(change).length;
    if (size > SYNC.MAX_VALUE_CHARS || change.key.length > SYNC.MAX_KEY_CHARS) continue;
    if (picked.length === SYNC.MAX_CHANGES || length + size > SYNC.MAX_REQUEST_CHARS) break;
    picked.push(change);
    length += size;
  }
  return picked;
}

async function send(token, content) {
  const body = JSON.stringify(content);
  const response = await fetch(`${SYNC.ADDRESS}${SYNC.PATH}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body,
    // Finishes even if the page is closed.
    keepalive: body.length <= SYNC.MAX_LAST_REQUEST_CHARS,
  });
  if (!response.ok) throw new Error(`The server of the answers: HTTP ${response.status}`);
  return response.json();
}

async function exchange() {
  const { token } = await account.login;
  for (let isMore = true; isMore; ) {
    const sent = pickChanges(await readOutbox());
    const { since } = await readSyncState();
    const { now, revision, changes } = await send(token, { since, changes: sent });
    if (revision < since) await resendAll();
    else await saveReply({ sent, received: changes, since: revision, now });
    isMore = pickChanges(await readOutbox()).length > 0;
  }
}

function plan(delay) {
  clearTimeout(timer);
  timer = setTimeout(syncNow, delay);
}

/** Tabs take turns, so that they don't send the same changes. */
async function syncNow() {
  if (!account) return;
  clearTimeout(timer);
  setStatus(SYNC_STATUS.SENDING);
  try {
    await navigator.locks.request(`${BROWSER_DB.NAME}-sync-${account.id}`, exchange);
    setStatus(SYNC_STATUS.SAVED);
  } catch (error) {
    // Without internet too. The changes wait in this browser.
    console.warn(error);
    setStatus(SYNC_STATUS.WAITING);
    plan(SYNC.RETRY_DELAY);
  }
}

/** `login` is a promise of { token }, or null if answers stay in this browser. */
export function startSync(id, login) {
  if (!login || account) return;
  account = { id, login };
  subscribeToWrites(() => {
    setStatus(SYNC_STATUS.SENDING);
    plan(SYNC.DELAY);
  });
  window.addEventListener('online', syncNow);
  // When the page is opened again, for new answers, and when it is left, because it may be closed.
  document.addEventListener('visibilitychange', syncNow);
  syncNow();
}

/** Without internet, the last changes stay in this browser until the same person logs in here. */
export async function logOut() {
  const timeout = new Promise((resolve) => {
    setTimeout(resolve, SYNC.LAST_SEND_TIMEOUT);
  });
  await Promise.race([syncNow(), timeout]);
  forgetPassword();
  // The other tabs keep nothing of this person after a reload either.
  window.location.assign(import.meta.env.BASE_URL);
}
