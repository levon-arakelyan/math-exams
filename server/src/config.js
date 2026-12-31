import { TOO_MANY_REQUESTS } from '../../src/config/feedback.js';

export const TOKEN_PREFIX = 'Bearer ';
/** How long the list of accounts is not read again, in milliseconds */
export const ACCOUNTS_TTL = 60_000;
/** How long browsers remember that the site may use the server, in seconds */
export const CORS_MAX_AGE = 86_400;
export const HTTP = {
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  TOO_LARGE: 413,
  TOO_MANY_REQUESTS,
  SERVER_ERROR: 500,
};
