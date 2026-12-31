import { SYNC } from '../config/sync.js';
import { getAccount } from './vault.js';

/**
 * Asks the server in the name of the person who logged in. With `content` it is sent as JSON. The
 * error has the `status` of the answer, if there was one.
 */
export async function askServer(path, content) {
  const { login } = getAccount();
  if (!login) throw new Error('This password is not connected to the server.');
  const { token } = await login;
  const body = content && JSON.stringify(content);
  const response = await fetch(`${SYNC.ADDRESS}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, ...(body && { 'Content-Type': 'application/json' }) },
    body,
    // Finishes even if the page is closed.
    keepalive: Boolean(body) && body.length <= SYNC.MAX_LAST_REQUEST_CHARS,
  });
  if (!response.ok) {
    const error = new Error(`The server of the answers: HTTP ${response.status}`);
    throw Object.assign(error, { status: response.status });
  }
  return response.json();
}
