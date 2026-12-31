import { SYNC } from '../config/sync.js';
import { unlockTeacherKey, unlockText } from '../services/encryption.js';
import { askServer } from './server.js';
import { getAccount, getAccounts } from './vault.js';

/** What only teachers can read: the names, and the results of the students. */

/** [{ id, name, isStudent }] of everyone but the owner */
export async function readNames() {
  const { id: ownId, login } = getAccount();
  const accounts = getAccounts();
  const { lockedTeacherKey } = accounts.find(({ id }) => id === ownId);
  const teacherKey = await unlockTeacherKey((await login).key, lockedTeacherKey);
  return Promise.all(
    accounts
      .filter(({ lockedName }) => lockedName)
      .map(async ({ id, lockedName, isTeacher = false }) => ({
        id,
        name: await unlockText(teacherKey, lockedName),
        isStudent: !isTeacher,
      })),
  );
}

/** [{ id, name, lastSeen, exams }]. `lastSeen` is null for those who haven't opened the site yet. */
export async function loadStudents() {
  const [names, results] = await Promise.all([readNames(), askServer(SYNC.STUDENTS_PATH)]);
  const byId = new Map(results.map((result) => [result.id, result]));
  return names
    .filter(({ isStudent }) => isStudent)
    .map((student) => ({ lastSeen: null, exams: {}, ...byId.get(student.id), ...student }))
    .toSorted((a, b) => b.lastSeen - a.lastSeen || a.name.localeCompare(b.name));
}

/** { name, lastSeen, records }, or null if there is no such student. `records` are values by their key. */
export async function loadStudent(id) {
  const student = (await readNames()).find((other) => other.isStudent && other.id === id);
  if (!student) return null;
  const { lastSeen, records } = await askServer(`${SYNC.STUDENTS_PATH}/${id}`);
  return {
    ...student,
    lastSeen,
    records: new Map(records.map(([key, value]) => [key, JSON.parse(value)])),
  };
}
