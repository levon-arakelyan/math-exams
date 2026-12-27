import { GITHUB_ERROR, HTTP, REPOSITORY } from '../../config/admin.js';
import { toBase64 } from '../encryption.js';

export class GitHubError extends Error {
  /** `kind` is one of GITHUB_ERROR. */
  constructor(kind, message) {
    super(message);
    this.kind = kind;
  }
}

const KINDS = {
  [HTTP.UNAUTHORIZED]: GITHUB_ERROR.KEY,
  [HTTP.FORBIDDEN]: GITHUB_ERROR.FORBIDDEN,
  [HTTP.NOT_FOUND]: GITHUB_ERROR.MISSING,
};

const FILE_MODE = '100644';

/** Reads and changes the repository. Several files are always changed together, in one commit. */
export function createGitHub(accessKey) {
  async function request(path, { method = 'GET', body, accept = 'application/vnd.github+json' } = {}) {
    const response = await fetch(`${REPOSITORY.API}/repos/${REPOSITORY.PATH}/${path}`, {
      method,
      cache: 'no-store',
      headers: {
        Accept: accept,
        Authorization: `Bearer ${accessKey}`,
        'X-GitHub-Api-Version': REPOSITORY.API_VERSION,
      },
      body: body && JSON.stringify(body),
    });
    if (response.ok) return response;
    throw Object.assign(
      new GitHubError(KINDS[response.status] ?? GITHUB_ERROR.OTHER, `${method} ${path}: HTTP ${response.status}`),
      { status: response.status },
    );
  }
  const send = async (path, method, body) => (await request(path, { method, body })).json();

  return {
    /** The ID of the newest commit. */
    async getHead() {
      return (await (await request(`git/ref/heads/${REPOSITORY.BRANCH}`)).json()).object.sha;
    },

    async readFile(path, commit) {
      const response = await request(`contents/${path}?ref=${commit}`, {
        accept: 'application/vnd.github.raw+json',
      });
      return new Uint8Array(await response.arrayBuffer());
    },

    /**
     * `files` is a list of { path, bytes }; without bytes the file is removed. Fails with
     * GITHUB_ERROR.MOVED, and changes nothing, if `head` is not the newest commit any more.
     */
    async commit({ head, files, message }) {
      const { tree } = await (await request(`git/commits/${head}`)).json();
      const entries = await Promise.all(
        files.map(async ({ path, bytes }) => {
          const blob =
            bytes && (await send('git/blobs', 'POST', { content: toBase64(bytes), encoding: 'base64' }));
          return { path, mode: FILE_MODE, type: 'blob', sha: blob ? blob.sha : null };
        }),
      );
      const { sha: newTree } = await send('git/trees', 'POST', { base_tree: tree.sha, tree: entries });
      const { sha } = await send('git/commits', 'POST', { message, tree: newTree, parents: [head] });
      try {
        await send(`git/refs/heads/${REPOSITORY.BRANCH}`, 'PATCH', { sha, force: false });
      } catch (error) {
        if (![HTTP.CONFLICT, HTTP.INVALID].includes(error.status)) throw error;
        throw new GitHubError(GITHUB_ERROR.MOVED, error.message);
      }
      return sha;
    },
  };
}
