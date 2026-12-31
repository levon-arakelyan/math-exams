/** The students: their private list on this computer, and their public keys, joined by `id`. */
import { readFile } from 'node:fs/promises';
import { BANK, VAULT } from '../src/config/constants.js';
import { lockKey } from '../src/services/encryption.js';
import { exists, inRoot, save } from './vault-files.mjs';

const readList = async (file) =>
  (await exists(file)) ? JSON.parse(await readFile(inRoot(file), 'utf8')) : [];
const saveList = (file, list) => save(file, `${JSON.stringify(list, null, BANK.JSON_INDENT)}\n`);

/** [{ id, lockedKey }] */
export const readStudentKeys = () => readList(VAULT.STUDENT_KEYS_FILE);
export const saveStudentKeys = (keys) => saveList(VAULT.STUDENT_KEYS_FILE, keys);
export const saveStudents = (students) => saveList(VAULT.STUDENTS_FILE, students);

/** [{ id, name, password, addedOn }]. Fails when it lacks students of the site, who would lose their access. */
export async function readStudents() {
  const students = await readList(VAULT.STUDENTS_FILE);
  const known = new Set(students.map(({ id }) => id));
  const unknown = (await readStudentKeys()).filter(({ id }) => !known.has(id));
  if (unknown.length > 0) {
    throw new Error(
      `${unknown.length} students of the site are not in ${VAULT.STUDENTS_FILE}. Bring back the latest copy of this file. Nothing was changed.`,
    );
  }
  return students;
}

export const getLockedKeys = (key, keyFile, students) =>
  Promise.all(
    students.map(async ({ id, password }) => ({ id, lockedKey: await lockKey(key, keyFile, password) })),
  );
