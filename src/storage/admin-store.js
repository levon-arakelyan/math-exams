import { ADMIN, GITHUB_ERROR, toRepositoryPath } from '../config/admin.js';
import { BANK } from '../config/constants.js';
import { findProblems } from '../services/admin/check.js';
import {
  ALL_FILES,
  listPictures,
  readDocuments,
  readQuestions,
  writeDocuments,
} from '../services/admin/documents.js';
import { createGitHub } from '../services/admin/github.js';
import { isEqual, merge } from '../services/admin/merge.js';
import { pictureLoader } from './bank.js';
import { decryptFile, encryptFile } from './vault.js';

/**
 * The work of an admin. It is kept outside the pages, so it survives going to another page of the
 * site, but not closing the tab. Null until the files are read from GitHub.
 *   head:      the commit that was read
 *   files:     content of all files in it, by path
 *   base:      documents made from them, see services/admin/documents.js
 *   draft:     the same documents with the changes of the admin
 *   pictures:  bytes of the new pictures by path
 *   questions: all questions of all exams
 */
let work = null;
let github = null;
const listeners = new Set();

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getWork = () => work;

const warnBeforeClosing = (event) => event.preventDefault();

function setWork(changes) {
  work = { ...work, ...changes };
  // Only while something would be lost: browsers keep fewer pages in memory because of it.
  if (work.draft === work.base) window.removeEventListener('beforeunload', warnBeforeClosing);
  else window.addEventListener('beforeunload', warnBeforeClosing);
  for (const listener of listeners) listener();
}

const toBytes = (content) =>
  new TextEncoder().encode(`${JSON.stringify(content, null, BANK.JSON_INDENT)}\n`);

async function readFiles(client, head) {
  const contents = await Promise.all(
    ALL_FILES.map(async (file) => {
      const bytes = await decryptFile(await client.readFile(toRepositoryPath(file), head));
      return [file, JSON.parse(new TextDecoder().decode(bytes))];
    }),
  );
  return Object.fromEntries(contents);
}

export const getSavedKey = () => {
  try {
    return sessionStorage.getItem(ADMIN.KEY_STORAGE);
  } catch {
    return null;
  }
};

function saveKey(accessKey) {
  try {
    if (accessKey) sessionStorage.setItem(ADMIN.KEY_STORAGE, accessKey);
    else sessionStorage.removeItem(ADMIN.KEY_STORAGE);
  } catch (error) {
    console.error(error);
  }
}

/** Reads everything from GitHub with the key of an admin. */
export async function openWork(accessKey) {
  const client = createGitHub(accessKey);
  const head = await client.getHead();
  const files = await readFiles(client, head);
  github = client;
  saveKey(accessKey);
  const base = readDocuments(files);
  setWork({ head, files, base, draft: base, pictures: {}, questions: readQuestions(files) });
}

export function closeWork() {
  saveKey(null);
  window.removeEventListener('beforeunload', warnBeforeClosing);
  work = null;
  github = null;
  for (const listener of listeners) listener();
}

/** `edit` gets the documents and the questions, and returns the changed documents. */
export function changeDraft(edit) {
  const draft = edit(work.draft, work.questions);
  // Changes that were taken back leave nothing to publish.
  setWork({ draft: isEqual(draft, work.base) ? work.base : draft });
}

export const discardDraft = () => setWork({ draft: work.base, pictures: {} });

/** Pages show the new picture right away, although it is not on the site yet. */
export function addPicture(path, bytes, type) {
  pictureLoader.set(path, URL.createObjectURL(new Blob([bytes], { type })));
  setWork({ pictures: { ...work.pictures, [path]: bytes } });
}

/** Names what changed, for the list of commits. Their texts are public, so it has only IDs. */
export function listChanges(base, draft) {
  const topics = new Set();
  const compare = (before, after) => {
    for (const id of new Set([...Object.keys(before), ...Object.keys(after)])) {
      if (!isEqual(before[id], after[id])) topics.add(id);
    }
  };
  compare(base.structure.topics, draft.structure.topics);
  for (const language of Object.keys(draft.lessons)) compare(base.lessons[language], draft.lessons[language]);
  const exams = Object.keys(draft.structure.exams).filter(
    (id) => !isEqual(base.structure.exams[id], draft.structure.exams[id]),
  );
  const categories = Object.keys({ ...base.structure.categories, ...draft.structure.categories }).filter(
    (id) => !isEqual(base.structure.categories[id], draft.structure.categories[id]),
  );
  const questions = Object.keys(draft.tags).filter((key) => !isEqual(base.tags[key], draft.tags[key]));
  return { topics: [...topics], exams, categories, questions };
}

function describe(base, draft) {
  const { topics, exams, categories, questions } = listChanges(base, draft);
  const names = [...topics, ...exams, ...categories];
  const listed = names.slice(0, ADMIN.MAX_NAMES_IN_COMMIT);
  const others = names.length - listed.length;
  const parts = [
    ...listed,
    others > 0 && `${others} more`,
    questions.length > 0 && `topics of ${questions.length} questions`,
  ];
  return `${ADMIN.COMMIT_PREFIX} ${parts.filter(Boolean).join(', ')}`;
}

/** All files of the commit: { path, bytes }, without bytes for pictures that nobody uses now. */
async function prepareCommit(files, base, draft, pictures) {
  const used = listPictures(draft);
  const contents = [
    ...Object.entries(writeDocuments(files, draft)).map(([path, content]) => [path, toBytes(content)]),
    ...Object.entries(pictures).filter(([path]) => used.has(path)),
  ];
  const removed = [...listPictures(base)].filter((path) => !used.has(path));
  const encrypted = await Promise.all(
    contents.map(async ([path, bytes]) => ({
      path: toRepositoryPath(path),
      bytes: await encryptFile(bytes),
    })),
  );
  return [...encrypted, ...removed.map((path) => ({ path: toRepositoryPath(path) }))];
}

/**
 * Publishes the draft as one commit, together with what others published meanwhile. Returns
 * { problems } or { conflicts } if it was not possible, and {} if it was. With `prefer`, conflicts
 * are decided in favor of this version, see services/admin/merge.js.
 */
export async function publish(prefer) {
  for (let attempt = 1; ; attempt += 1) {
    const { pictures, draft, questions } = work;
    const head = await github.getHead();
    const isNewer = head !== work.head;
    const files = isNewer ? await readFiles(github, head) : work.files;
    const base = isNewer ? readDocuments(files) : work.base;
    const merged = isNewer ? merge(work.base, draft, base, prefer) : { result: draft, conflicts: [] };
    if (merged.conflicts.length > 0 && !prefer) return { conflicts: merged.conflicts };

    const latest = isNewer ? readQuestions(files) : questions;
    const problems = findProblems(base, merged.result, latest);
    if (problems.length > 0) {
      // The admin has to see what others changed to be able to fix it.
      setWork({ head, files, base, draft: merged.result, questions: latest });
      return { problems };
    }
    const changes = await prepareCommit(files, base, merged.result, pictures);
    try {
      const commit =
        changes.length > 0
          ? await github.commit({ head, files: changes, message: describe(base, merged.result) })
          : head;
      const published = { ...files, ...writeDocuments(files, merged.result) };
      const documents = readDocuments(published);
      setWork({
        head: commit,
        files: published,
        base: documents,
        draft: documents,
        pictures: {},
        questions: latest,
      });
      return {};
    } catch (error) {
      if (error.kind !== GITHUB_ERROR.MOVED || attempt === ADMIN.PUBLISH_ATTEMPTS) throw error;
    }
  }
}
