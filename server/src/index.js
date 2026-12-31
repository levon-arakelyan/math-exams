/** The server of the site: it keeps the answers and the messages of each person. Runs on Cloudflare Workers. */
import { FEEDBACK } from '../../src/config/feedback.js';
import { SYNC } from '../../src/config/sync.js';
import { findAccount, readAccounts } from './accounts.js';
import { CORS_MAX_AGE, HTTP } from './config.js';
import {
  countNewMessages,
  isMark,
  isMessage,
  listMessages,
  markMessage,
  saveMessage,
} from './messages.js';
import { removeOldAccounts, syncRecords } from './records.js';
import { listStudents, readStudent } from './students.js';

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

const ok = (content) => Response.json(content);

/**
 * What the server does, by method and path. With `isForTeachers` it refuses students. `isValid` checks
 * the body, and `run` gets { db, account, body, id }. `id` is what the path has after an address with /*.
 */
const ACTIONS = {
  [`POST ${SYNC.PATH}`]: {
    isValid: isSyncBody,
    run: async ({ db, account, body }) => ok(await syncRecords(db, account.id, body)),
  },
  [`GET ${SYNC.STUDENTS_PATH}`]: {
    isForTeachers: true,
    run: async ({ db }) => ok(await listStudents(db)),
  },
  [`GET ${SYNC.STUDENTS_PATH}/*`]: {
    isForTeachers: true,
    run: async ({ db, id }) => ok(await readStudent(db, id)),
  },
  [`POST ${FEEDBACK.PATH}`]: {
    isValid: isMessage,
    run: async ({ db, account, body }) =>
      (await saveMessage(db, account.id, body)) ? ok({}) : fail(HTTP.TOO_MANY_REQUESTS),
  },
  [`GET ${FEEDBACK.PATH}`]: {
    isForTeachers: true,
    run: async ({ db }) => ok(await listMessages(db)),
  },
  [`GET ${FEEDBACK.COUNT_PATH}`]: {
    isForTeachers: true,
    run: async ({ db }) => ok(await countNewMessages(db)),
  },
  [`POST ${FEEDBACK.DONE_PATH}`]: {
    isForTeachers: true,
    isValid: isMark,
    run: async ({ db, body }) => {
      await markMessage(db, body);
      return ok({});
    },
  },
};

async function handle(request, env) {
  const { pathname } = new URL(request.url);
  const id = pathname.slice(pathname.lastIndexOf('/') + 1);
  const action =
    ACTIONS[`${request.method} ${pathname}`] ??
    ACTIONS[`${request.method} ${pathname.slice(0, -id.length)}*`];
  if (!action) return fail(HTTP.NOT_FOUND);
  const account = await findAccount(request, env);
  if (!account) return fail(HTTP.UNAUTHORIZED);
  if (action.isForTeachers && !account.isTeacher) return fail(HTTP.FORBIDDEN);
  if (!action.isValid) return action.run({ db: env.DB, account, id });
  // In bytes, and a letter has up to three.
  if (Number(request.headers.get('Content-Length')) > SYNC.MAX_REQUEST_CHARS * 3) return fail(HTTP.TOO_LARGE);
  const body = await readBody(request);
  if (!action.isValid(body)) return fail(HTTP.BAD_REQUEST);
  return action.run({ db: env.DB, account, body });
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
      response.headers.set('Access-Control-Allow-Methods', 'GET, POST');
      response.headers.set('Access-Control-Max-Age', String(CORS_MAX_AGE));
    }
    return response;
  },

  async scheduled(_event, env) {
    await removeOldAccounts(env.DB, await readAccounts(env));
  },
};
