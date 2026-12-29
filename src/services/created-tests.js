import {
  CREATION,
  EXERCISE_KIND,
  KIND_SIZE,
  STATEMENTS_QUESTION,
  TEST_CODE,
  TEST_PARTS,
  TRUE_STATEMENT,
} from '../config/created-tests.js';
import { EXERCISE } from '../config/constants.js';
import { CHOICES } from '../config/tests.js';
import { createPages, getIdParts } from './exercises.js';
import { shuffle } from './shuffle.js';

const { CHOICE, SHORT, PAIR, STATEMENTS } = EXERCISE_KIND;
const EXERCISE_COUNT = TEST_PARTS.reduce((sum, { count }) => sum + count, 0);
const LIMITS = Object.entries(TEST_CODE.LIMITS).map(([part, limit]) => [part, BigInt(limit)]);
const BASE = BigInt(TEST_CODE.DIGITS.length);

/** The code of a test with these exercises. The 1 at the beginning keeps the zeros after it. */
export function encodeTest(exerciseIds) {
  let number = 1n;
  exerciseIds.map(getIdParts).forEach((parts) => {
    LIMITS.forEach(([part, limit]) => {
      number = number * limit + BigInt(parts[part]);
    });
  });
  let code = '';
  for (; number > 0n; number /= BASE) code = TEST_CODE.DIGITS[Number(number % BASE)] + code;
  return code;
}

/** The IDs of the exercises in a test, or null if there can't be such a code. */
export function decodeTest(code) {
  const digits = [...code].map((sign) => TEST_CODE.DIGITS.indexOf(sign));
  if (digits.includes(-1)) return null;
  let number = digits.reduce((sum, digit) => sum * BASE + BigInt(digit), 0n);
  const ids = Array.from({ length: EXERCISE_COUNT }, () => {
    const parts = LIMITS.toReversed().map(([, limit]) => {
      const part = number % limit;
      number /= limit;
      return part;
    });
    return [TEST_CODE.PREFIX, ...parts.toReversed()].join(EXERCISE.ID_SEPARATOR);
  }).toReversed();
  return number === 1n && new Set(ids).size === ids.length ? ids : null;
}

const isSize = (kind, questions) => questions.length === KIND_SIZE[kind];

/** What the exercise can be used for, or null. */
function getKind({ questions }) {
  const [{ options }] = questions;
  if (options.length === 0) return [SHORT, PAIR].find((kind) => isSize(kind, questions)) ?? null;
  // True and false have no letters.
  const kind = options.every(({ letter }) => letter) ? CHOICE : STATEMENTS;
  if (kind === CHOICE && options.length !== CHOICES.length) return null;
  return isSize(kind, questions) ? kind : null;
}

const getExercises = (questions) => createPages(questions, questions).filter(({ exercise }) => exercise);

/** All ways to choose `count` of the items. */
function choose(items, count) {
  if (count === 0) return [[]];
  return items.flatMap((item, i) =>
    choose(items.slice(i + 1), count - 1).map((others) => [item, ...others]),
  );
}

const KIND_COUNTS = TEST_PARTS.reduce(
  (counts, { kind, count }) => counts.set(kind, (counts.get(kind) ?? 0) + count),
  new Map(),
);

/** Unused exercises by their kind and then by their topic of the books: Map { kind: Map { skill: [] } }. */
function groupUnused(questions, usedIds) {
  const groups = new Map([...KIND_COUNTS.keys()].map((kind) => [kind, new Map()]));
  getExercises(questions).forEach((page) => {
    const skills = groups.get(getKind(page));
    if (!skills || usedIds.has(page.id)) return;
    const [{ skill }] = page.questions;
    if (!skills.has(skill)) skills.set(skill, []);
    skills.get(skill).push(page);
  });
  return groups;
}

/**
 * The topics for each kind, as [[kind, skills]], or null if no test is possible. Of all allowed
 * combinations, it is the one with the most unused exercises, changed a little by chance.
 */
function chooseSkills(groups) {
  const kinds = [...KIND_COUNTS].map(([kind, count]) => {
    const skills = [...groups.get(kind)];
    const sets = choose(skills, count).map((set) => ({
      skills: set.map(([skill]) => skill),
      cost: set.reduce(
        (sum, [, pages]) => sum + (1 + CREATION.CHANCE * Math.random()) / pages.length,
        0,
      ),
    }));
    return { kind, sets: sets.toSorted((a, b) => a.cost - b.cost) };
  });

  let best = { cost: Infinity, chosen: null };
  const search = (index, uses, cost, chosen) => {
    if (index === kinds.length) {
      best = { cost, chosen };
      return;
    }
    const { kind, sets } = kinds[index];
    for (const set of sets) {
      // The next ones cost even more.
      if (cost + set.cost >= best.cost) return;
      if (set.skills.every((skill) => (uses.get(skill) ?? 0) < CREATION.MAX_PER_SKILL)) {
        const nextUses = new Map(uses);
        set.skills.forEach((skill) => nextUses.set(skill, (uses.get(skill) ?? 0) + 1));
        search(index + 1, nextUses, cost + set.cost, [...chosen, [kind, set.skills]]);
      }
    }
  };
  search(0, new Map(), 0, []);
  return best.chosen;
}

/** If a whole test can still be made without the used exercises. */
export const canCreateTest = (questions, usedIds) =>
  chooseSkills(groupUnused(questions, usedIds)) !== null;

/** The code of a new random test without the used exercises, or null if too few are left. */
export function createTest(questions, usedIds) {
  const groups = groupUnused(questions, usedIds);
  const chosen = chooseSkills(groups);
  if (!chosen) return null;
  const picked = new Map(
    chosen.map(([kind, skills]) => [
      kind,
      shuffle(skills).map((skill) => shuffle(groups.get(kind).get(skill))[0].id),
    ]),
  );
  const getSection = (id) => Number(getIdParts(id).section);
  // Each part is in the order of the books, which is also that of the real tests.
  const ids = TEST_PARTS.flatMap(({ kind, count }) =>
    picked
      .get(kind)
      .splice(0, count)
      .toSorted((a, b) => getSection(a) - getSection(b)),
  );
  return encodeTest(ids);
}

/** The exercise as a page in the file of a test. `number` is that of its first question. */
function toTestPage({ exercise, questions }, kind, number) {
  const figures = Object.assign({}, exercise.figures, ...questions.map((question) => question.figures));
  const page = { condition: exercise.condition, figures };
  if (kind === STATEMENTS) {
    const statements = questions.map(({ question }) => question);
    const answer = questions.map(({ correctAnswer }) => correctAnswer === TRUE_STATEMENT);
    return { ...page, questions: [{ number, question: STATEMENTS_QUESTION, statements, answer }] };
  }
  return {
    ...page,
    questions: questions.map(({ question, options, correctAnswer }, i) => ({
      number: number + i,
      question,
      options: options.map(({ content }) => content),
      answer: correctAnswer,
    })),
  };
}

/** The test as in the files of the real ones, or null if an exercise is missing or can't be there. */
export function buildTest(questions, code) {
  const ids = decodeTest(code);
  if (!ids) return null;
  const exercises = new Map(getExercises(questions).map((page) => [page.id, page]));
  const kinds = TEST_PARTS.flatMap(({ kind, count }) => Array(count).fill(kind));
  const found = ids.map((id) => exercises.get(id));
  if (found.some((page, i) => !page || getKind(page) !== kinds[i])) return null;

  let number = 1;
  const pages = found.map((exercise, i) => {
    const page = toTestPage(exercise, kinds[i], number);
    number += page.questions.length;
    return page;
  });
  return { pages };
}
