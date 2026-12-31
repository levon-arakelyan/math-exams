/**
 * Gives each student and teacher a password of their own. It opens the same questions as that of the site.
 *
 *   node tools/students.mjs add "Name"           makes a password for a student
 *   node tools/students.mjs add-teacher "Name"   the same for a teacher, who can see the results of students
 *   node tools/students.mjs remove "Name"        the password of this person stops working
 *   node tools/students.mjs list                 shows all names and passwords
 *   node tools/students.mjs update               makes the file of the site again from the list
 *
 * All but "list" and removing a student ask for the password of the site. The names and passwords are only
 * in VAULT.STUDENTS_FILE on this computer. The site gets VAULT.STUDENT_KEYS_FILE, so every change must be
 * pushed.
 */
import { VAULT } from '../src/config/constants.js';
import {
  createAccounts,
  isActive,
  readAccounts,
  readStudents,
  saveAccounts,
  saveStudents,
} from './student-files.mjs';
import { generatePassword, openSite, readKeyFile } from './vault-files.mjs';

const PUSH_NOTE = `Now commit and push ${VAULT.PUBLIC_DIR}/${VAULT.STUDENT_KEYS_FILE}. The site changes a few minutes later.`;

const isSameName = (a, b) => a.toLowerCase() === b.toLowerCase();

function checkName(name) {
  if (!name) throw new Error('Write the name in quotes, such as "Anna Petrosyan".');
}

/** Asks for the password of the site. */
const openForAccounts = async () => ({
  ...(await openSite({ isExtractable: true })),
  keyFile: await readKeyFile(),
});

async function add(name, isTeacher) {
  checkName(name);
  const students = await readStudents();
  const known = students.find((student) => isSameName(student.name, name));
  if (known && isActive(known)) throw new Error(`There is already ${known.name}. Nothing was changed.`);
  const site = await openForAccounts();
  const student = {
    // Someone who comes back gets their answers back.
    id: known?.id ?? crypto.randomUUID(),
    name,
    password: generatePassword(),
    addedOn: new Date().toISOString().split('T')[0],
    ...(isTeacher && { isTeacher }),
  };
  const next = [...students.filter((other) => other !== known), student];
  const accounts = await createAccounts({ ...site, students: next, accounts: await readAccounts() });
  // First the list: a key of the site without a name could not be removed.
  await saveStudents(next);
  await saveAccounts(accounts);
  console.log(`${name}: ${student.password}\n${PUSH_NOTE}`);
  if (known) console.log('The earlier answers of this person are kept.');
}

const commands = {
  add: (name) => add(name, false),
  'add-teacher': (name) => add(name, true),
  async remove(name) {
    checkName(name);
    const students = await readStudents();
    const student = students.find((other) => isActive(other) && isSameName(other.name, name));
    if (!student) throw new Error(`There is no ${name}. Nothing was changed.`);
    const { password: _, ...rest } = student;
    const next = students.map((other) => (other === student ? { ...rest, removedAt: Date.now() } : other));
    // A teacher knows the key of the names, so the others get a new one.
    const accounts = student.isTeacher
      ? await createAccounts({ ...(await openForAccounts()), students: next })
      : (await readAccounts()).filter(({ id }) => id !== student.id);
    await saveAccounts(accounts);
    await saveStudents(next);
    console.log(`${student.name} is removed.\n${PUSH_NOTE}`);
  },
  async list() {
    const students = (await readStudents()).filter(isActive);
    for (const { name, password, addedOn, isTeacher } of students) {
      console.log(`${addedOn}  ${password}  ${name}${isTeacher ? ' (teacher)' : ''}`);
    }
    console.log(`Total: ${students.length}`);
  },
  async update() {
    const students = await readStudents();
    await saveAccounts(await createAccounts({ ...(await openForAccounts()), students }));
    console.log(PUSH_NOTE);
  },
};

const [name, ...words] = process.argv.slice(2);
const command = commands[name];
if (!command) {
  console.error(`Usage: node tools/students.mjs ${Object.keys(commands).join(' | ')}`);
  process.exitCode = 1;
} else {
  await command(words.join(' ').trim()).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
