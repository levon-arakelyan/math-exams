import { hashToken } from '../../src/services/encryption.js';
import { ACCOUNTS_TTL, TOKEN_PREFIX } from './config.js';

/** The list of the site, read again after a while: { url, readAt, accounts } */
let known = null;

/** Who can log in now: [{ id, loginHash, isTeacher }]. It is a file of the site, so a push changes it. */
export async function readAccounts({ ACCOUNTS_URL }) {
  if (known?.url === ACCOUNTS_URL && Date.now() - known.readAt < ACCOUNTS_TTL) return known.accounts;
  const response = await fetch(ACCOUNTS_URL);
  if (!response.ok) throw new Error(`The list of accounts: HTTP ${response.status}`);
  const accounts = (await response.json()).filter(({ loginHash }) => loginHash);
  known = { url: ACCOUNTS_URL, readAt: Date.now(), accounts };
  return accounts;
}

/** The person whose request this is, or null. */
export async function findAccount(request, env) {
  const header = request.headers.get('Authorization') ?? '';
  if (!header.startsWith(TOKEN_PREFIX)) return null;
  const hash = await hashToken(header.slice(TOKEN_PREFIX.length));
  return (await readAccounts(env)).find(({ loginHash }) => loginHash === hash) ?? null;
}
