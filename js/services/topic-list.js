import { SORT_DIRECTION, TOPIC_LIST } from '../config/constants.js';
import { TOPIC_CATEGORIES } from '../config/topics.js';
import { isAboutTopic } from './filters.js';

/** Empty values mean "all". Without a sort, topics keep the order of topics.js. */
export const createTopicFilters = () => ({ search: '', exam: '', category: '' });

export const getCategoryName = (id) => TOPIC_CATEGORIES.find((category) => category.id === id).name;

export const isInExam = (topic, examId) => topic.exams.includes(examId);

export const countQuestions = (topic, examId, questions) =>
  questions.filter((question) => isAboutTopic(question, topic, examId)).length;

export function filterTopics(topics, { search, exam, category }) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return topics.filter((topic) => {
    const text = `${topic.name} ${topic.summary}`.toLowerCase();
    return (
      (!exam || isInExam(topic, exam)) &&
      (!category || topic.category === category) &&
      words.every((word) => text.includes(word))
    );
  });
}

/** Text is sorted by letters. Every other key is the ID of an exam and is sorted by numbers. */
const TEXT_OF = {
  [TOPIC_LIST.NAME_KEY]: (topic) => topic.name,
  [TOPIC_LIST.CATEGORY_KEY]: (topic) => getCategoryName(topic.category),
};
export const isTextKey = (key) => key in TEXT_OF;

const compareNames = (a, b) => a.name.localeCompare(b.name);

/** `getCount(topic, examId)` is used for the exams. Equal topics are always listed from A to Z. */
export function sortTopics(topics, sort, getCount) {
  if (!sort) return topics;
  const textOf = TEXT_OF[sort.key];
  const compare = textOf
    ? (a, b) => textOf(a).localeCompare(textOf(b))
    : (a, b) => getCount(a, sort.key) - getCount(b, sort.key);
  const sign = sort.direction === SORT_DIRECTION.ASCENDING ? 1 : -1;
  return topics.toSorted((a, b) => sign * compare(a, b) || compareNames(a, b));
}

/** Names and categories start with A, question counts start with the largest. */
export const getDirections = (key) =>
  isTextKey(key)
    ? [SORT_DIRECTION.ASCENDING, SORT_DIRECTION.DESCENDING]
    : [SORT_DIRECTION.DESCENDING, SORT_DIRECTION.ASCENDING];

/** Each click on a column goes one step further: first direction, second direction, no sort. */
export function getNextSort(sort, key) {
  const directions = getDirections(key);
  const next = sort?.key === key ? directions[directions.indexOf(sort.direction) + 1] : directions[0];
  return next ? { key, direction: next } : null;
}

/** Returns the topics of a page. A page that no longer exists becomes the last one. */
export function paginate(topics, wantedPage) {
  const pageCount = Math.max(1, Math.ceil(topics.length / TOPIC_LIST.PAGE_SIZE));
  const page = Math.min(wantedPage, pageCount);
  const start = (page - 1) * TOPIC_LIST.PAGE_SIZE;
  return { page, pageCount, start, items: topics.slice(start, start + TOPIC_LIST.PAGE_SIZE) };
}
