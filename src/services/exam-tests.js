import { TEST_CODE } from '../config/created-tests.js';
import {
  EXAM_SELECTION,
  EXAM_TESTS,
  MODULE_ROUTE,
  PICK_COST,
  TEST_TYPE,
  TEST_TYPES,
} from '../config/exam-tests.js';
import { ANSWER_TYPE, STATUS } from '../config/constants.js';
import { getDifficulty, getDomainOfSkill } from '../config/taxonomy.js';
import { TEST_TIME } from '../config/tests.js';
import { encodeNumber } from './created-tests.js';
import { getAnswerType } from './filters.js';
import { getStatus } from './progress.js';
import { shuffle } from './shuffle.js';

const BASE = BigInt(TEST_CODE.DIGITS.length);
const MINUTES_LIMIT = BigInt(TEST_CODE.MINUTES_LIMIT);
const TYPES_LIMIT = BigInt(TEST_TYPES.length);

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);

/** The formats of the IDs with the first number that each of them has in the codes */
const ID_NUMBERS = Object.fromEntries(
  Object.entries(EXAM_TESTS).map(([examId, { idFormats }]) => {
    let limit = 0;
    const formats = idFormats.map((format) => {
      const first = limit;
      limit += format.radix ** format.length;
      return { ...format, first };
    });
    return [examId, { formats, limit }];
  }),
);

/** The number of a question in the codes, or null if its ID has none of the known formats */
function idToNumber(examId, id) {
  for (const { prefix, radix, length, first } of ID_NUMBERS[examId].formats) {
    const digits = id.slice(prefix.length);
    const number = parseInt(digits, radix);
    // The number is written back, because parseInt ignores what it doesn't understand.
    if (id.startsWith(prefix) && number.toString(radix).padStart(length, '0') === digits) {
      return digits.length === length ? first + number : null;
    }
  }
  return null;
}

function numberToId(examId, number) {
  const { prefix, radix, length, first } = ID_NUMBERS[examId].formats.findLast(
    (format) => format.first <= number,
  );
  return prefix + (number - first).toString(radix).padStart(length, '0');
}

/** How many questions the code of a whole test has: all modules, and also the easier one if it adapts */
const getCounts = ({ modules, easierModule }, type) =>
  [...modules, ...(type === TEST_TYPE.ADAPTIVE ? [easierModule] : [])].map(({ count }) => count);

/**
 * The code of a test. It holds the type, the minutes and the IDs as one large number, and the 1 at the
 * beginning keeps the zeros after it.
 */
function encodeExamTest(examId, type, ids, minutes) {
  const limit = BigInt(ID_NUMBERS[examId].limit);
  const number = ids.reduce((total, id) => total * limit + BigInt(idToNumber(examId, id)), 1n);
  return encodeNumber(
    (number * MINUTES_LIMIT + BigInt(minutes)) * TYPES_LIMIT + BigInt(TEST_TYPES.indexOf(type)),
  );
}

/**
 * What a code holds: { type, modules, easierIds }, or null if it isn't the code of a test. A module is
 * { ids, minutes }, and `easierIds` can replace those of the last one.
 */
export function decodeExamTest(examId, code) {
  const digits = [...code].map((sign) => TEST_CODE.DIGITS.indexOf(sign));
  if (digits.includes(-1)) return null;
  const config = EXAM_TESTS[examId];
  const limit = BigInt(ID_NUMBERS[examId].limit);
  let number = digits.reduce((total, digit) => total * BASE + BigInt(digit), 0n);
  const type = TEST_TYPES[Number(number % TYPES_LIMIT)];
  number /= TYPES_LIMIT;
  const minutes = Number(number % MINUTES_LIMIT);
  number /= MINUTES_LIMIT;
  const ids = [];
  while (number >= limit) {
    ids.unshift(numberToId(examId, Number(number % limit)));
    number /= limit;
  }
  if (number !== 1n || new Set(ids).size !== ids.length || minutes === 0) return null;

  if (type === TEST_TYPE.FREE) {
    const isValid = ids.length > 0 && ids.length <= EXAM_SELECTION.MAX_QUESTIONS;
    return isValid ? { type, modules: [{ ids, minutes }], easierIds: null } : null;
  }
  if (type === TEST_TYPE.ADAPTIVE && !config.easierModule) return null;
  const counts = getCounts(config, type);
  if (ids.length !== sum(counts)) return null;
  let start = 0;
  const parts = counts.map((count) => ids.slice(start, (start += count)));
  return {
    type,
    modules: config.modules.map((module, i) => ({ ids: parts[i], minutes: module.minutes })),
    easierIds: parts[config.modules.length] ?? null,
  };
}

/** The same with the questions themselves instead of their IDs, or null if there is no such test. */
export function buildExamTest(questions, examId, code) {
  const decoded = decodeExamTest(examId, code);
  if (!decoded) return null;
  const byId = new Map(questions.map((question) => [question.id, question]));
  const find = (ids) => ids.map((id) => byId.get(id));
  const modules = decoded.modules.map(({ ids, minutes }) => ({ minutes, questions: find(ids) }));
  const easier = decoded.easierIds && find(decoded.easierIds);
  const all = [...modules.flatMap((module) => module.questions), ...(easier ?? [])];
  return all.includes(undefined) ? null : { type: decoded.type, modules, easier };
}

/** The IDs of all questions in these tests */
export const getUsedExamIds = (examId, tests) =>
  new Set(
    tests.flatMap(({ id }) => {
      const { modules, easierIds } = decodeExamTest(examId, id);
      return [...modules.flatMap(({ ids }) => ids), ...(easierIds ?? [])];
    }),
  );

/**
 * The questions that tests can have, as { id, domain, skill, difficulty, type, number, question }.
 * `number` is its place among the questions about its skill.
 */
export function getExamItems(examId, questions) {
  const counts = new Map();
  return questions.flatMap((question) => {
    const { id, skill, difficulty } = question;
    const number = (counts.get(skill) ?? 0) + 1;
    counts.set(skill, number);
    if (idToNumber(examId, id) === null) return [];
    const domain = getDomainOfSkill(skill).id;
    return [{ id, domain, skill, difficulty, type: getAnswerType(question), number, question }];
  });
}

const getLevel = (difficulty) => getDifficulty(difficulty).level;

const byDifficulty = (a, b) => getLevel(a.difficulty) - getLevel(b.difficulty);

/** { easy: 2, hard: 1 } as ['easy', 'easy', 'hard'] */
const repeatKeys = (counts) =>
  Object.entries(counts).flatMap(([key, count]) => Array.from({ length: count }, () => key));

/** What the questions of a module should be: { domain, difficulty, type } for each, combined by chance */
function makeSlots({ count, domains, difficulties, typed }) {
  const domainOf = shuffle(repeatKeys(domains));
  const difficultyOf = shuffle(repeatKeys(difficulties));
  return Array.from({ length: count }, (_, i) => ({
    domain: domainOf[i],
    difficulty: difficultyOf[i],
    type: i < typed ? ANSWER_TYPE.TYPED : ANSWER_TYPE.CHOICE,
  }));
}

const countsFor = ({ domain, skill }, wanted, moreSkills) =>
  domain === wanted || (moreSkills[wanted]?.includes(skill) ?? false);

/** Takes one item for each slot. `bank` is from useExamBank, and `chosen` are already in the test. */
function pickItems({ exam, items, usedIds, progress }, slots, chosen) {
  const { moreSkills } = EXAM_TESTS[exam.id];
  const picked = [];
  const skills = new Map();
  const taken = new Set();
  // Some questions are in the bank twice, with different IDs.
  const texts = new Set();
  const take = (item) => {
    taken.add(item.id);
    texts.add(item.question.question);
    skills.set(item.skill, (skills.get(item.skill) ?? 0) + 1);
  };
  chosen.forEach(take);

  slots.forEach((slot) => {
    const getCost = (item) =>
      (usedIds.has(item.id) ? PICK_COST.USED : 0) +
      (item.type === slot.type ? 0 : PICK_COST.ANSWER_TYPE) +
      Math.abs(getLevel(item.difficulty) - getLevel(slot.difficulty)) * PICK_COST.DIFFICULTY +
      (getStatus(progress, item.id) === STATUS.UNANSWERED ? 0 : PICK_COST.ANSWERED) +
      Math.max(0, (skills.get(item.skill) ?? 0) - PICK_COST.FREE_REPEATS) * PICK_COST.SAME_SKILL;
    const isFree = (item) => !taken.has(item.id) && !texts.has(item.question.question);
    const free = items.filter(isFree);
    const own = free.filter((item) => countsFor(item, slot.domain, moreSkills));
    const rated = (own.length > 0 ? own : free).map((item) => ({ item, cost: getCost(item) }));
    const least = Math.min(...rated.map(({ cost }) => cost));
    const [best] = shuffle(rated.filter(({ cost }) => cost === least));
    if (!best) return;
    take(best.item);
    picked.push(best.item);
  });
  return picked;
}

/** The questions of a new whole test, the easy ones of each module first */
export function pickExamTest(bank, route) {
  const { modules, easierModule } = EXAM_TESTS[bank.exam.id];
  const isAdaptive = Boolean(easierModule) && route === MODULE_ROUTE.ADAPTIVE;
  const all = [];
  [...modules, ...(isAdaptive ? [easierModule] : [])].forEach((module) => {
    all.push(...pickItems(bank, makeSlots(module), all).toSorted(byDifficulty));
  });
  return { type: isAdaptive ? TEST_TYPE.ADAPTIVE : TEST_TYPE.OFFICIAL, items: all };
}

/** The random questions that are missing in `chosen` for a whole test */
export function fillExamTest(bank, chosen) {
  const { modules, moreSkills } = EXAM_TESTS[bank.exam.id];
  const slots = modules.flatMap(makeSlots);
  // Each chosen question takes the slot that it fits best.
  chosen.forEach((item) => {
    const fits = [
      (slot) => slot.domain === item.domain && slot.difficulty === item.difficulty,
      (slot) => slot.domain === item.domain,
      (slot) => countsFor(item, slot.domain, moreSkills),
      () => true,
    ];
    const index = fits.map((isFit) => slots.findIndex(isFit)).find((found) => found !== -1);
    if (index !== undefined) slots.splice(index, 1);
  });
  return pickItems(bank, slots, chosen);
}

/** At most `count` random items of `from` that aren't chosen, unused ones first */
export function pickRandomExamItems(from, chosen, usedIds, count) {
  const free = shuffle(from.filter((item) => !chosen.includes(item)));
  return free
    .toSorted((a, b) => Number(usedIds.has(a.id)) - Number(usedIds.has(b.id)))
    .slice(0, count);
}

/** How many questions a whole test has */
export const getExamQuestionCount = (examId) =>
  sum(EXAM_TESTS[examId].modules.map(({ count }) => count));

export const getExamMinutes = (examId) =>
  sum(EXAM_TESTS[examId].modules.map(({ minutes }) => minutes));

/** The time for so many questions, in whole minutes, if each has as much as in the real test */
export const suggestExamMinutes = (examId, count) =>
  Math.ceil((count * getExamMinutes(examId)) / getExamQuestionCount(examId));

/** The code of a new test made by pickExamTest() */
export const createExamTest = (examId, { type, items }) =>
  encodeExamTest(
    examId,
    type,
    items.map(({ id }) => id),
    getExamMinutes(examId),
  );

/**
 * The code of a test with the questions that the user chose, the easy ones first. A whole one has the
 * modules of the real test, and easy and hard questions are shared equally between them.
 */
export function createChosenExamTest(examId, chosen, { isWhole, minutes }) {
  const sorted = chosen.toSorted(byDifficulty);
  if (!isWhole) {
    return encodeExamTest(
      examId,
      TEST_TYPE.FREE,
      sorted.map(({ id }) => id),
      minutes,
    );
  }
  const { length } = EXAM_TESTS[examId].modules;
  const items = Array.from({ length }, (_, module) =>
    sorted.filter((_item, i) => i % length === module),
  ).flat();
  return createExamTest(examId, { type: TEST_TYPE.OFFICIAL, items });
}

/** The time of a test that isn't loaded, in milliseconds: that of one of its modules */
export const getModuleDuration = (examId, testId, moduleIndex) =>
  decodeExamTest(examId, testId).modules[moduleIndex].minutes * TEST_TIME.MINUTE;
