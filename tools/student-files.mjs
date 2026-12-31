/** The students and teachers: their private list on this computer, and the public one, joined by `id`. */
import { readFile } from 'node:fs/promises';
import { BANK, VAULT } from '../src/config/constants.js';
import { DAY, OWNER_ID, SYNC } from '../src/config/sync.js';
import {
  createTeacherKey,
  hashToken,
  lockKey,
  lockTeacherKey,
  lockText,
  openLogin,
  unlockTeacherKey,
} from '../src/services/encryption.js';
import { exists, inRoot, save } from './vault-files.mjs';

const readList = async (file) =>
  (await exists(file)) ? JSON.parse(await readFile(inRoot(file), 'utf8')) : [];
const saveList = (file, list) => save(file, `${JSON.stringify(list, null, BANK.JSON_INDENT)}\n`);

/** Everyone on the site: [{ id, isTeacher, lockedKey, lockedName, loginHash, lockedTeacherKey }] */
export const readAccounts = () => readList(VAULT.STUDENT_KEYS_FILE);
export const saveAccounts = (accounts) => saveList(VAULT.STUDENT_KEYS_FILE, accounts);

/** The answers of someone removed longer ago are deleted, so then they get a new ID. */
const isKept = ({ removedAt }) => !removedAt || Date.now() - removedAt < SYNC.KEPT_DAYS * DAY;
export const isActive = ({ removedAt }) => !removedAt;

export const saveStudents = (students) => saveList(VAULT.STUDENTS_FILE, students.filter(isKept));

/**
 * [{ id, name, password, addedOn, isTeacher, removedAt }]. Those removed lately have no password. Fails when
 * it lacks people of the site, who would lose their access.
 */
export async function readStudents() {
  const students = (await readList(VAULT.STUDENTS_FILE)).filter(isKept);
  const known = new Set(students.filter(isActive).map(({ id }) => id));
  const unknown = (await readAccounts()).filter(({ id }) => id !== OWNER_ID && !known.has(id));
  if (unknown.length > 0) {
    throw new Error(
      `${unknown.length} students of the site are not in ${VAULT.STUDENTS_FILE}. Bring back the latest copy of this file. Nothing was changed.`,
    );
  }
  return students;
}

/** The key of the names, if the owner has it already */
async function openTeacherKey(login, accounts) {
  const owner = accounts.find(({ id }) => id === OWNER_ID);
  return owner && unlockTeacherKey(login.key, owner.lockedTeacherKey).catch(() => null);
}

/**
 * The public list for the active `students` and the owner. `key` is that of the questions, and `password`
 * that of the site. `accounts` is the list until now: whoever is there stays as they are. With an empty one,
 * everything is made again, with a new key for the names.
 */
export async function createAccounts({ key, keyFile, password, students, accounts = [] }) {
  const ownerLogin = await openLogin(keyFile, password);
  const knownKey = await openTeacherKey(ownerLogin, accounts);
  const teacherKey = knownKey ?? (await createTeacherKey());
  const known = new Map(knownKey ? accounts.map((account) => [account.id, account]) : []);
  const getLoginParts = async (login, isTeacher) => ({
    loginHash: await hashToken(login.token),
    ...(isTeacher && { isTeacher, lockedTeacherKey: await lockTeacherKey(login.key, teacherKey) }),
  });
  const create = async (student) => ({
    id: student.id,
    lockedKey: await lockKey(key, keyFile, student.password),
    lockedName: await lockText(teacherKey, student.name),
    ...(await getLoginParts(await openLogin(keyFile, student.password), student.isTeacher)),
  });
  return Promise.all([
    known.get(OWNER_ID) ?? { id: OWNER_ID, ...(await getLoginParts(ownerLogin, true)) },
    ...students.filter(isActive).map((student) => known.get(student.id) ?? create(student)),
  ]);
}
