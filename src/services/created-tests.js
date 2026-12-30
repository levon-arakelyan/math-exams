import {
  CREATION,
  EXERCISE_KIND,
  KIND_ORDER,
  KIND_SIZE,
  SELECTION,
  STATEMENTS_QUESTION,
  TEST_CODE,
  TEST_PARTS,
  TRUE_STATEMENT,
} from '../config/created-tests.js';
import { EXERCISE } from '../config/constants.js';
import { CHOICES, QUESTION_TYPE, TEST_TIME } from '../config/tests.js';
import { createPages, getIdParts } from './exercises.js';
import { shuffle } from './shuffle.js';
import { createBlank, REAL_BLANK } from './test-blank.js';

const { CHOICE, SHORT, PAIR, STATEMENTS } = EXERCISE_KIND;
const EXERCISE_COUNT = TEST_PARTS.reduce((sum, { count }) => sum + count, 0);
const FORMATS = TEST_CODE.FORMATS.map(({ MARK, LIMITS }) => {
  const limits = Object.entries(LIMITS).map(([part, limit]) => [part, BigInt(limit)]);
  return { mark: MARK, limits, exerciseLimit: limits.reduce((product, [, limit]) => product * limit, 1n) };
});
const MINUTES_LIMIT = BigInt(TEST_CODE.MINUTES_LIMIT);
const BASE = BigInt(TEST_CODE.DIGITS.length);

export function encodeNumber(number) {
  let code = '';
  for (let rest = number; rest > 0n; rest /= BASE) {
    code = TEST_CODE.DIGITS[Number(rest % BASE)] + code;
  }
  return code;
}

/**
 * The code of a test with these exercises and this time. The 1 at the beginning of the number keeps the
 * zeros after it.
 */
export function encodeTest(exerciseIds, minutes = TEST_TIME.MINUTES) {
  const exercises = exerciseIds.map(getIdParts);
  const { mark, limits } = FORMATS.find((format) =>
    exercises.every((parts) => format.limits.every(([part, limit]) => BigInt(parts[part]) < limit)),
  );
  let number = 1n;
  exercises.forEach((parts) => {
    limits.forEach(([part, limit]) => {
      number = number * limit + BigInt(parts[part]);
    });
  });
  if (exerciseIds.length === EXERCISE_COUNT && minutes === TEST_TIME.MINUTES) {
    return mark + encodeNumber(number);
  }
  return mark + TEST_CODE.FREE_MARK + encodeNumber(number * MINUTES_LIMIT + BigInt(minutes));
}

/**
 * The IDs of the exercises in a test and its time: { ids, minutes }, or null if there can't be such a
 * code.
 */
export function decodeTest(code) {
  // Every code starts with the empty mark of the first format, so the others are tried before it.
  const { mark, limits, exerciseLimit } = FORMATS.findLast((format) => code.startsWith(format.mark));
  const unmarked = code.slice(mark.length);
  const isFree = unmarked.startsWith(TEST_CODE.FREE_MARK);
  const digits = [...(isFree ? unmarked.slice(TEST_CODE.FREE_MARK.length) : unmarked)].map((sign) =>
    TEST_CODE.DIGITS.indexOf(sign),
  );
  if (digits.includes(-1)) return null;
  let number = digits.reduce((sum, digit) => sum * BASE + BigInt(digit), 0n);
  let minutes = TEST_TIME.MINUTES;
  if (isFree) {
    minutes = Number(number % MINUTES_LIMIT);
    number /= MINUTES_LIMIT;
  }
  const ids = [];
  while (number >= exerciseLimit) {
    const parts = limits.toReversed().map(([, limit]) => {
      const part = number % limit;
      number /= limit;
      return part;
    });
    ids.push([TEST_CODE.PREFIX, ...parts.toReversed()].join(EXERCISE.ID_SEPARATOR));
  }
  const isValid =
    number === 1n &&
    minutes > 0 &&
    ids.length > 0 &&
    (isFree || ids.length === EXERCISE_COUNT) &&
    new Set(ids).size === ids.length;
  return isValid ? { ids: ids.toReversed(), minutes } : null;
}

/** The time for a test of Միասնական, a real one or one made from the books. */
export const getTestMinutes = ({ id, isCreated }) =>
  isCreated ? decodeTest(id).minutes : TEST_TIME.MINUTES;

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

/** Each question with its condition and its options. The books repeat many questions word for word. */
const getTexts = ({ exercise, questions }) =>
  questions.map(({ question, options }) =>
    JSON.stringify([exercise.condition, question, options.map(({ content }) => content)]),
  );

/**
 * All exercises that can be in a test, as pages from createPages() that also have their `kind` and the
 * `texts` of their questions.
 */
export const getExercises = (questions) =>
  createPages(questions, questions)
    .filter(({ exercise }) => exercise)
    .map((page) => ({ ...page, kind: getKind(page), texts: getTexts(page) }))
    .filter(({ kind }) => kind);

const collectTexts = (exercises) => new Set(exercises.flatMap(({ texts }) => texts));

/** If one of the questions is in `texts`, also when it is from another book. */
const isRepeated = (page, texts) => page.texts.some((text) => texts.has(text));

/** The IDs of the exercises in these tests, and of those that have the same questions in another place. */
export function getUsedIds(questions, tests) {
  const exercises = getExercises(questions);
  const ids = new Set(tests.flatMap(({ id }) => decodeTest(id).ids));
  const texts = collectTexts(exercises.filter(({ id }) => ids.has(id)));
  exercises.filter((page) => isRepeated(page, texts)).forEach(({ id }) => ids.add(id));
  return ids;
}

/** All ways to choose `count` of the items. */
function choose(items, count) {
  if (count === 0) return [[]];
  return items.flatMap((item, i) =>
    choose(items.slice(i + 1), count - 1).map((others) => [item, ...others]),
  );
}

/** How many exercises of each kind a real test has: Map { kind: count }. */
export const KIND_COUNTS = TEST_PARTS.reduce(
  (counts, { kind, count }) => counts.set(kind, (counts.get(kind) ?? 0) + count),
  new Map(),
);

/** The topic of an exercise in the books */
const getSkill = ({ questions: [{ skill }] }) => skill;

/** Exercises by their kind and then by their topic: Map { kind: Map { skill: [] } }. */
function groupExercises(exercises) {
  const groups = new Map([...KIND_COUNTS.keys()].map((kind) => [kind, new Map()]));
  exercises.forEach((page) => {
    const skills = groups.get(page.kind);
    const skill = getSkill(page);
    if (!skills.has(skill)) skills.set(skill, []);
    skills.get(skill).push(page);
  });
  return groups;
}

/**
 * The topics for each kind, as [[kind, skills]], or null if no test is possible. Of all allowed
 * combinations, it is the one with the most unused exercises, changed a little by chance. `counts` is how
 * many topics each kind needs, and `used` how many exercises about a topic there already are.
 */
function chooseSkills(groups, counts = KIND_COUNTS, used = new Map()) {
  const kinds = [...counts].map(([kind, count]) => {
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
  search(0, used, 0, []);
  return best.chosen;
}

/** Unused exercises first, both groups in a random order. */
const shuffleByUse = (exercises, usedIds) => [
  ...shuffle(exercises.filter(({ id }) => !usedIds.has(id))),
  ...shuffle(exercises.filter(({ id }) => usedIds.has(id))),
];

/**
 * One random exercise about each topic of `chosen`, an unused one if possible, in a random order. A
 * question is only repeated if a topic has no others.
 */
function pickBySkills(groups, chosen, usedIds) {
  const texts = new Set();
  return chosen.flatMap(([kind, skills]) =>
    shuffle(skills).map((skill) => {
      const queue = shuffleByUse(groups.get(kind).get(skill), usedIds);
      const picked = queue.find((page) => !isRepeated(page, texts)) ?? queue[0];
      picked.texts.forEach((text) => texts.add(text));
      return picked;
    }),
  );
}

/** If a whole test can still be made without the used exercises. */
export const hasUnusedTest = (questions, usedIds) =>
  chooseSkills(groupExercises(getExercises(questions).filter(({ id }) => !usedIds.has(id)))) !== null;

/** By their places in the books */
const comparePlaces = (a, b) => {
  const [first, second] = [a, b].map(({ id }) => getIdParts(id));
  const part = EXERCISE.ID_PARTS.find((name) => first[name] !== second[name]);
  return part ? first[part] - second[part] : 0;
};

/** Puts the exercises of a whole test (Map { kind: [] }) into its parts. */
const orderFullTest = (byKind) => {
  const left = new Map([...byKind].map(([kind, exercises]) => [kind, [...exercises]]));
  // Each part is in the order of the books, which is also that of the real tests.
  return TEST_PARTS.flatMap(({ kind, count }) => left.get(kind).splice(0, count).toSorted(comparePlaces));
};

const toIds = (exercises) => exercises.map(({ id }) => id);

/** How many of the exercises there are of each kind: Map { kind: count }. */
export const countKinds = (exercises) =>
  new Map(KIND_ORDER.map((kind) => [kind, exercises.filter((page) => page.kind === kind).length]));

/** If they are as many of each kind as in a real test. */
export const isFullTest = (exercises) => {
  const counts = countKinds(exercises);
  return KIND_ORDER.every((kind) => counts.get(kind) === KIND_COUNTS.get(kind));
};

/** How many questions an exercise has in a test. The six statements of one are a single question. */
const getQuestionCount = (kind) => (kind === STATEMENTS ? 1 : KIND_SIZE[kind]);

export const countQuestions = (exercises) =>
  exercises.reduce((sum, { kind }) => sum + getQuestionCount(kind), 0);

/** Every answer is a point. */
export const countPoints = (exercises) =>
  exercises.reduce((sum, { questions }) => sum + questions.length, 0);

/** The time for all answers, in whole minutes */
export const suggestMinutes = (exercises) =>
  Math.ceil(
    (exercises.reduce(
      (sum, { kind, questions }) => sum + questions.length * SELECTION.SECONDS[kind],
      0,
    ) *
      TEST_TIME.SECOND) /
      TEST_TIME.MINUTE,
  );

/**
 * At most `count` random exercises, unused ones first, without questions that are in `chosen` or in each
 * other. `room` tells how many exercises of a kind can be added: Map { kind: count }. Together they have
 * at most `maxPoints` points.
 */
export function pickRandom(exercises, chosen, usedIds, count, room, maxPoints) {
  const texts = collectTexts(chosen);
  const free = new Map(room);
  const picked = [];
  let pointsLeft = maxPoints;
  for (const page of shuffleByUse(exercises, usedIds)) {
    if (picked.length === count) break;
    const size = KIND_SIZE[page.kind];
    if (free.get(page.kind) > 0 && size <= pointsLeft && !isRepeated(page, texts)) {
      picked.push(page);
      page.texts.forEach((text) => texts.add(text));
      free.set(page.kind, free.get(page.kind) - 1);
      pointsLeft -= size;
    }
  }
  return picked;
}

/**
 * The random exercises that are missing in `chosen` for a whole test. If possible, they are about different
 * topics (see chooseSkills). Used ones are only taken when there aren't enough others.
 */
export function fillTest(exercises, usedIds, chosen) {
  const chosenTexts = collectTexts(chosen);
  const others = exercises.filter((page) => !isRepeated(page, chosenTexts));
  const has = countKinds(chosen);
  const missing = new Map(
    [...KIND_COUNTS].map(([kind, count]) => [kind, Math.max(0, count - has.get(kind))]),
  );

  const uses = new Map();
  chosen.forEach((page) => uses.set(getSkill(page), (uses.get(getSkill(page)) ?? 0) + 1));
  const suitable = others.filter(
    (item) => !chosen.some(({ kind, questions }) => kind === item.kind && getSkill({ questions }) === getSkill(item)),
  );
  const unused = suitable.filter(({ id }) => !usedIds.has(id));
  for (const pages of [unused, suitable]) {
    const groups = groupExercises(pages);
    const skills = chooseSkills(groups, missing, uses);
    if (skills) return pickBySkills(groups, skills, usedIds);
  }

  const total = [...missing.values()].reduce((sum, count) => sum + count, 0);
  return pickRandom(others, chosen, usedIds, total, missing, Infinity);
}

const groupByKind = (exercises) =>
  new Map(KIND_ORDER.map((kind) => [kind, exercises.filter((page) => page.kind === kind)]));

/** The code of a new random test. It has used exercises only if too few others are left. */
export const createTest = (questions, usedIds) =>
  encodeTest(toIds(orderFullTest(groupByKind(fillTest(getExercises(questions), usedIds, [])))));

/** The code of a test with these exercises. The same ones always make the same test. */
export function createChosenTest(exercises, minutes) {
  const byKind = groupByKind(exercises.toSorted(comparePlaces));
  const ordered = isFullTest(exercises) ? orderFullTest(byKind) : [...byKind.values()].flat();
  return encodeTest(toIds(ordered), minutes);
}

/** The sections of a blank for exercises of these kinds, which are in the order of KIND_ORDER. */
function createSections(kinds) {
  const counts = [
    [QUESTION_TYPE.CHOICE, [CHOICE]],
    [QUESTION_TYPE.SHORT, [SHORT, PAIR]],
    [QUESTION_TYPE.STATEMENTS, [STATEMENTS]],
  ].map(([type, own]) => [
    type,
    kinds
      .filter((kind) => own.includes(kind))
      .reduce((sum, kind) => sum + getQuestionCount(kind), 0),
  ]);
  let to = 0;
  return counts
    .filter(([, count]) => count > 0)
    .map(([type, count]) => {
      const from = to + 1;
      to += count;
      return { id: type, type, from, to };
    });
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

const FULL_KINDS = TEST_PARTS.flatMap(({ kind, count }) => Array(count).fill(kind));
const isInOrder = (kinds) =>
  kinds.every((kind, i) => i === 0 || KIND_ORDER.indexOf(kinds[i - 1]) <= KIND_ORDER.indexOf(kind));

/**
 * The test as in the files of the real ones, with its `blank` (see createBlank), or null if an exercise is
 * missing or can't be there.
 */
export function buildTest(questions, code) {
  const decoded = decodeTest(code);
  if (!decoded) return null;
  const exercises = new Map(getExercises(questions).map((page) => [page.id, page]));
  const found = decoded.ids.map((id) => exercises.get(id));
  if (found.includes(undefined)) return null;
  const kinds = found.map(({ kind }) => kind);
  const isFull = kinds.join() === FULL_KINDS.join();
  if (!isFull && !isInOrder(kinds)) return null;

  let number = 1;
  const pages = found.map((exercise, i) => {
    const page = toTestPage(exercise, kinds[i], number);
    number += page.questions.length;
    return page;
  });
  return { pages, blank: isFull ? REAL_BLANK : createBlank(createSections(kinds)) };
}
