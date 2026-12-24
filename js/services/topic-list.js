import { SORT_DIRECTION, TOPIC_LIST } from '../config/constants.js';
import { getTopicName, TOPIC_CATEGORIES } from '../config/topics.js';
import { isAboutTopic } from './filters.js';

/** Empty values mean "all". Without a sort, topics keep the order of topics.js. */
export const createTopicFilters = () => ({ search: '', exam: '', category: '' });

export const getCategoryName = (id, language) =>
  getTopicName(TOPIC_CATEGORIES.find((category) => category.id === id), language);

export const isInExam = (topic, examId) => topic.exams.includes(examId);

export const countQuestions = (topic, examId, questions) =>
  questions.filter((question) => isAboutTopic(question, topic, examId)).length;

/** Words are looked for in both languages, whichever is shown. */
export function filterTopics(topics, { search, exam, category }) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return topics.filter((topic) => {
    const text = [topic.name, topic.armenianName, topic.summary, topic.armenianSummary].join(' ').toLowerCase();
    return (
      (!exam || isInExam(topic, exam)) &&
      (!category || topic.category === category) &&
      words.every((word) => text.includes(word))
    );
  });
}

/** Text is sorted by letters. Every other key is the ID of an exam and is sorted by numbers. */
const TEXT_OF = {
  [TOPIC_LIST.NAME_KEY]: getTopicName,
  [TOPIC_LIST.CATEGORY_KEY]: (topic, language) => getCategoryName(topic.category, language),
};
export const isTextKey = (key) => key in TEXT_OF;

/**
 * `getCount(topic, examId)` is used for the exams. Letters follow the alphabet of the language, and
 * equal topics are always listed from the first letter to the last.
 */
export function sortTopics(topics, sort, getCount, language) {
  if (!sort) return topics;
  const compareText = (textOf) => (a, b) =>
    textOf(a, language).localeCompare(textOf(b, language), language);
  const compareNames = compareText(getTopicName);
  const compare = isTextKey(sort.key)
    ? compareText(TEXT_OF[sort.key])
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
