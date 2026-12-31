/**
 * Gives each student a password of their own. It opens the same questions as the password of the site.
 *
 *   node tools/students.mjs add "Name"      makes a password. Asks for the password of the site
 *   node tools/students.mjs remove "Name"   the password of this student stops working
 *   node tools/students.mjs list            shows all names and passwords
 *
 * The names and passwords are only in VAULT.STUDENTS_FILE on this computer. The site gets
 * VAULT.STUDENT_KEYS_FILE, so every change must be pushed.
 */
import { VAULT } from '../src/config/constants.js';
import {
  getLockedKeys,
  readStudentKeys,
  readStudents,
  saveStudentKeys,
  saveStudents,
} from './student-files.mjs';
import { generatePassword, openVault, readKeyFile } from './vault-files.mjs';

const PUSH_NOTE = `Now commit and push ${VAULT.PUBLIC_DIR}/${VAULT.STUDENT_KEYS_FILE}. The site changes a few minutes later.`;

const isSameName = (a, b) => a.toLowerCase() === b.toLowerCase();

function checkName(name) {
  if (!name) throw new Error('Write the name of the student in quotes, such as "Anna Petrosyan".');
}

const commands = {
  async add(name) {
    checkName(name);
    const students = await readStudents();
    if (students.some((student) => isSameName(student.name, name))) {
      throw new Error(`There is already a student with the name ${name}. Nothing was changed.`);
    }
    const key = await openVault({ isExtractable: true });
    const student = {
      id: crypto.randomUUID(),
      name,
      password: generatePassword(),
      addedOn: new Date().toISOString().split('T')[0],
    };
    const added = await getLockedKeys(key, await readKeyFile(), [student]);
    // First the list: a key of the site without a name could not be removed.
    await saveStudents([...students, student]);
    await saveStudentKeys([...(await readStudentKeys()), ...added]);
    console.log(`${name}: ${student.password}\n${PUSH_NOTE}`);
  },
  async remove(name) {
    checkName(name);
    const students = await readStudents();
    const student = students.find((other) => isSameName(other.name, name));
    if (!student) throw new Error(`There is no student with the name ${name}. Nothing was changed.`);
    const isOther = ({ id }) => id !== student.id;
    await saveStudentKeys((await readStudentKeys()).filter(isOther));
    await saveStudents(students.filter(isOther));
    console.log(`${student.name} is removed.\n${PUSH_NOTE}`);
  },
  async list() {
    const students = await readStudents();
    for (const { name, password, addedOn } of students) console.log(`${addedOn}  ${password}  ${name}`);
    console.log(`Students: ${students.length}`);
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
