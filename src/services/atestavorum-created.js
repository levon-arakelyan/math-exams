import {
  CATEGORY_SHARES,
  PAPER_CODE,
  PAPER_CREATION,
  PAPER_ID,
  PAPER_SELECTION,
  PAPER_TYPES,
} from '../config/atestavorum-created.js';
import { ATESTAVORUM } from '../config/atestavorum.js';
import { TEST_CODE } from '../config/created-tests.js';
import { QUESTION_TYPE, TEST_TIME } from '../config/tests.js';
import { encodeNumber } from './created-tests.js';
import { isTyped } from './filters.js';

const { CHOICE, SHORT } = QUESTION_TYPE;
const BASE = BigInt(TEST_CODE.DIGITS.length);
const MINUTES_LIMIT = BigInt(TEST_CODE.MINUTES_LIMIT);
const TOPICS_LIMIT = BigInt(PAPER_CODE.TOPICS_LIMIT);
const QUESTIONS_LIMIT = BigInt(PAPER_CODE.QUESTIONS_LIMIT);
const QUESTION_LIMIT = TOPICS_LIMIT * QUESTIONS_LIMIT;

/** ATB-mia-ratios-7 as { topicId: 'mia-ratios', number: '7' } */
export function getPaperPlace(id) {
  const end = id.lastIndexOf(PAPER_ID.SEPARATOR);
  const start = PAPER_ID.PREFIX.length + PAPER_ID.SEPARATOR.length;
  return { topicId: id.slice(start, end), number: id.slice(end + PAPER_ID.SEPARATOR.length) };
}

const toId = (topicId, number) => [PAPER_ID.PREFIX, topicId, number].join(PAPER_ID.SEPARATOR);

/** The code of a test with these questions. The 1 at the beginning of the number keeps the zeros after it. */
export function encodePaper(ids, minutes = TEST_TIME.MINUTES) {
  const number = ids.map(getPaperPlace).reduce((sum, { topicId, number: own }) => {
    const topic = PAPER_CODE.TOPICS.indexOf(topicId);
    if (topic === -1) throw new Error(`Add ${topicId} to PAPER_CODE.TOPICS`);
    return sum * QUESTION_LIMIT + BigInt(topic) * QUESTIONS_LIMIT + BigInt(own);
  }, 1n);
  return encodeNumber(number * MINUTES_LIMIT + BigInt(minutes));
}

/** { ids, minutes }, or null if it isn't the code of a test. */
export function decodePaper(code) {
  const digits = [...code].map((sign) => TEST_CODE.DIGITS.indexOf(sign));
  if (digits.includes(-1)) return null;
  let number = digits.reduce((sum, digit) => sum * BASE + BigInt(digit), 0n);
  const minutes = Number(number % MINUTES_LIMIT);
  number /= MINUTES_LIMIT;
  const ids = [];
  while (number >= QUESTION_LIMIT) {
    const question = number % QUESTION_LIMIT;
    ids.push(
      toId(PAPER_CODE.TOPICS[Number(question / QUESTIONS_LIMIT)], Number(question % QUESTIONS_LIMIT)),
    );
    number /= QUESTION_LIMIT;
  }
  const isValid =
    number === 1n &&
    minutes > 0 &&
    ids.length > 0 &&
    ids.length <= PAPER_SELECTION.MAX_QUESTIONS &&
    new Set(ids).size === ids.length;
  return isValid ? { ids: ids.toReversed(), minutes } : null;
}

const REAL_TIMING = {
  minutes: TEST_TIME.MINUTES,
  overtime: ATESTAVORUM.OVERTIME,
  count: ATESTAVORUM.QUESTIONS,
};

/**
 * { minutes, overtime, count } of a test, a real one or a created one. Of the created ones, only those
 * with as many questions and minutes as a real test can go on after their time.
 */
export function getPaperTiming({ id, isCreated }) {
  if (!isCreated) return REAL_TIMING;
  const { ids, minutes } = decodePaper(id);
  const isLikeReal = ids.length === REAL_TIMING.count && minutes === REAL_TIMING.minutes;
  return { minutes, overtime: isLikeReal ? REAL_TIMING.overtime : 0, count: ids.length };
}

/** The questions of the bank as { id, type, topicId, category, number, question }, in its order. */
export function getPaperItems(questions, topics) {
  const categories = new Map(topics.map(({ id, category }) => [id, category]));
  return questions.map((question) => {
    const { topicId, number } = getPaperPlace(question.id);
    return {
      id: question.id,
      type: isTyped(question) ? SHORT : CHOICE,
      topicId,
      category: categories.get(topicId),
      number,
      question,
    };
  });
}

export const getUsedPaperIds = (tests) =>
  new Set(tests.flatMap(({ id }) => decodePaper(id).ids));

/** How many of the items there are of each type: { [type]: count }. */
export const countTypes = (items) =>
  Object.fromEntries(
    PAPER_TYPES.map((type) => [type, items.filter((item) => item.type === type).length]),
  );

const pickOne = (items) => items[Math.floor(Math.random() * items.length)];

const countBy = (items, key) =>
  items.reduce((counts, item) => counts.set(item[key], (counts.get(item[key]) ?? 0) + 1), new Map());

/** The items for which `rate` gives the smallest number */
function findLeast(items, rate) {
  const rated = items.map((item) => ({ item, value: rate(item) }));
  const least = Math.min(...rated.map(({ value }) => value));
  return rated.filter(({ value }) => value === least).map(({ item }) => item);
}

/** How many questions about this category a test has on average in the real tests */
const getShare = (category) =>
  ((CATEGORY_SHARES[category] ?? 0) / PAPER_CREATION.SHARES_TOTAL) * ATESTAVORUM.QUESTIONS;

/**
 * The random questions that are missing in `chosen` for a whole test with this split. Its categories
 * are nearly as in the real tests, and its topics repeat as little as possible. Used questions are only
 * taken where there aren't enough others.
 */
export function fillPaper(items, usedIds, chosen, split) {
  const all = [...chosen];
  const chances = new Map(
    Object.keys(CATEGORY_SHARES).map((id) => [id, Math.random() * PAPER_CREATION.CHANCE]),
  );
  const pickNext = (free) => {
    const categories = countBy(all, 'category');
    const topics = countBy(all, 'topicId');
    const getSurplus = ({ category }) => (categories.get(category) ?? 0) - getShare(category);
    const unused = free.filter(
      (item) => !usedIds.has(item.id) && getSurplus(item) < PAPER_CREATION.MAX_SURPLUS,
    );
    // The category that is the furthest below its share, and then its topic with the fewest questions
    const inCategory = findLeast(
      unused.length > 0 ? unused : free,
      (item) => getSurplus(item) - (chances.get(item.category) ?? 0),
    );
    return pickOne(findLeast(inCategory, ({ topicId }) => topics.get(topicId) ?? 0));
  };

  const has = countTypes(chosen);
  PAPER_TYPES.forEach((type) => {
    for (let i = has[type]; i < split[type]; i += 1) {
      const free = items.filter((item) => item.type === type && !all.includes(item));
      if (free.length === 0) return;
      all.push(pickNext(free));
    }
  });
  return all.slice(chosen.length);
}

/** At most `count` random items that aren't chosen, unused ones first. `room` is how many of a type fit. */
export function pickRandomItems(items, chosen, usedIds, count, room, maxCount) {
  const picked = [];
  const left = { ...room };
  const free = new Set(items.filter((item) => !chosen.includes(item)));
  while (picked.length < Math.min(count, maxCount)) {
    const fitting = [...free].filter(({ type }) => left[type] > 0);
    if (fitting.length === 0) break;
    const item = pickOne(findLeast(fitting, ({ id }) => (usedIds.has(id) ? 1 : 0)));
    picked.push(item);
    free.delete(item);
    left[item.type] -= 1;
  }
  return picked;
}

/** The time for all questions, in whole minutes */
export const suggestPaperMinutes = (count) =>
  Math.ceil((count * PAPER_SELECTION.SECONDS * TEST_TIME.SECOND) / TEST_TIME.MINUTE);

/** The code of a test with these of the `items`. The same ones always make the same test. */
export function createPaper(items, chosen, minutes) {
  const inOrder = items.filter((item) => chosen.includes(item));
  const ids = PAPER_TYPES.flatMap((type) => inOrder.filter((item) => item.type === type)).map(
    ({ id }) => id,
  );
  return encodePaper(ids, minutes);
}

/**
 * The test with this code, as readAtestavorum() returns the real ones, or null if there is no such test.
 * Its questions also have their explanations.
 */
export function buildPaper(questions, code) {
  const decoded = decodePaper(code);
  if (!decoded) return null;
  const byId = new Map(questions.map((question) => [question.id, question]));
  const found = decoded.ids.map((id) => byId.get(id));
  if (found.includes(undefined)) return null;
  const answers = {};
  const pages = found.map(({ question, options, figures, topics, correctAnswer, explanation }, i) => {
    const number = i + 1;
    const id = `${code}-${number}`;
    answers[number] = correctAnswer;
    return { id, questions: [{ id, number, question, options, figures, topics, explanation }] };
  });
  return { answers, pages };
}
