/** The server of the site: it keeps the answers of each person. Runs on Cloudflare Workers. */
import { SYNC } from '../../src/config/sync.js';
import { findAccount, readAccounts } from './accounts.js';
import { CORS_MAX_AGE, HTTP } from './config.js';
import { removeOldAccounts, syncRecords } from './records.js';

const isChange = (change) =>
  typeof change?.key === 'string' &&
  change.key.length > 0 &&
  change.key.length <= SYNC.MAX_KEY_CHARS &&
  change.value !== undefined &&
  Number.isSafeInteger(change.changedAt);

const isSyncBody = (body) =>
  Number.isSafeInteger(body?.since) &&
  Array.isArray(body.changes) &&
  body.changes.length <= SYNC.MAX_CHANGES &&
  body.changes.every(isChange);

const fail = (status) => new Response(null, { status });

async function readBody(request) {
  try {
    return JSON.parse(await request.text());
  } catch {
    return null;
  }
}

async function handle(request, env) {
  if (request.method !== 'POST' || new URL(request.url).pathname !== SYNC.PATH) return fail(HTTP.NOT_FOUND);
  const account = await findAccount(request, env);
  if (!account) return fail(HTTP.UNAUTHORIZED);
  // In bytes, and a letter has up to three.
  if (Number(request.headers.get('Content-Length')) > SYNC.MAX_REQUEST_CHARS * 3) return fail(HTTP.TOO_LARGE);
  const body = await readBody(request);
  if (!isSyncBody(body)) return fail(HTTP.BAD_REQUEST);
  return Response.json(await syncRecords(env.DB, account.id, body));
}

export default {
  async fetch(request, env) {
    const response =
      request.method === 'OPTIONS'
        ? fail(HTTP.NO_CONTENT)
        : await handle(request, env).catch((error) => {
            console.error(error);
            return fail(HTTP.SERVER_ERROR);
          });
    const origin = request.headers.get('Origin');
    response.headers.set('Vary', 'Origin');
    if (env.ORIGINS.includes(origin)) {
      response.headers.set('Access-Control-Allow-Origin', origin);
      response.headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      response.headers.set('Access-Control-Allow-Methods', 'POST');
      response.headers.set('Access-Control-Max-Age', String(CORS_MAX_AGE));
    }
    return response;
  },

  async scheduled(_event, env) {
    await removeOldAccounts(env.DB, await readAccounts(env));
  },
};
