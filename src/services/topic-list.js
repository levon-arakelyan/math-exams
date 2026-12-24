import { LANGUAGE, SORT_DIRECTION, TOPIC_LIST } from '../config/constants.js';
import { TOPICS } from '../config/topics.js';
import { getCategoryName, getTopicName, getTopicSummary } from '../i18n/index.js';
import { isAboutTopic, splitWords } from './filters.js';

/** Empty values mean "all". */
export const NO_TOPIC_FILTERS = { search: '', exam: '', category: '' };

export const isInExam = (topic, examId) => topic.exams.includes(examId);

export const countQuestions = (topic, examId, questions) =>
  questions.filter((question) => isAboutTopic(question, topic, examId)).length;

/** The number of questions of an exam by topic ID. */
export const countByTopic = (examId, questions) =>
  Object.fromEntries(TOPICS.map((topic) => [topic.id, countQuestions(topic, examId, questions)]));

const getSearchText = ({ id }) =>
  Object.values(LANGUAGE)
    .flatMap((language) => [getTopicName(id, language), getTopicSummary(id, language)])
    .join(' ')
    .toLowerCase();

/** Words are looked for in both languages, whichever is shown. */
export function filterTopics(topics, { search, exam, category }) {
  const words = splitWords(search);
  return topics.filter(
    (topic) =>
      (!exam || isInExam(topic, exam)) &&
      (!category || topic.category === category) &&
      words.every((word) => getSearchText(topic).includes(word)),
  );
}

/** Text is sorted by letters. Every other key is the ID of an exam and is sorted by numbers. */
const TEXT_OF = {
  [TOPIC_LIST.NAME_KEY]: ({ id }, language) => getTopicName(id, language),
  [TOPIC_LIST.CATEGORY_KEY]: ({ category }, language) => getCategoryName(category, language),
};
export const isTextKey = (key) => key in TEXT_OF;

/**
 * `counts` holds the numbers of questions by exam and topic ID. Letters follow the alphabet of the
 * language, and equal topics are always listed from the first letter to the last. Without a sort,
 * topics keep the order of topics.js.
 */
export function sortTopics(topics, sort, counts, language) {
  if (!sort) return topics;
  const compareText = (textOf) => (a, b) =>
    textOf(a, language).localeCompare(textOf(b, language), language);
  const getCount = ({ id }) => counts[sort.key]?.[id] ?? 0;
  const compareNames = compareText(TEXT_OF[TOPIC_LIST.NAME_KEY]);
  const compare = isTextKey(sort.key)
    ? compareText(TEXT_OF[sort.key])
    : (a, b) => getCount(a) - getCount(b);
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
