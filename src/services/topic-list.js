import { LANGUAGE, LESSON_PART, SORT_DIRECTION, TOPIC_LIST } from '../config/constants.js';
import { isAboutTopic, splitWords } from './filters.js';
import { findTopic, getCategoryName, getTopicName, getTopicSummary } from './topic-structure.js';

/** Empty values mean "all". */
export const NO_TOPIC_FILTERS = { search: '', category: '' };

/** The topics of an exam in reading order, with their categories in this exam. */
export const getExamTopics = ({ groups }) =>
  groups.flatMap(({ category, topics }) => topics.map((id) => ({ ...findTopic(id), category })));

export const findExamTopic = (exam, topicId) =>
  getExamTopics(exam).find(({ id }) => id === topicId) ?? null;

/** The topics by category, in the order of the exam. Categories without any of them are left out. */
export const groupTopics = ({ groups }, topics) =>
  groups
    .map(({ category }, i) => ({
      category,
      number: i + 1,
      topics: topics.filter((topic) => topic.category === category),
    }))
    .filter((group) => group.topics.length > 0);

/** The ID of the element with the topics of a category */
export const toGroupId = (category) => `topics-${category}`;

/** The topics before and after one in the list of the exam, if there are any */
export function getNeighbors(exam, topic) {
  const topics = getExamTopics(exam);
  const index = topics.findIndex(({ id }) => id === topic.id);
  return { previous: topics[index - 1], next: topics[index + 1] };
}

/** The topics that the filters allow: one, those of a category, or null for all. */
export function getChosenTopics(exam, { category, topicId }) {
  if (!category) return null;
  return getExamTopics(exam).filter(
    (topic) => topic.category === category && (!topicId || topic.id === topicId),
  );
}

/**
 * The parts of a lesson for an exam. Those without an `exams` list are for all exams of the lesson.
 * A lesson has either `examples` or `types` of questions with their own examples.
 */
export function getLessonForExam(lesson, examId) {
  const select = (parts) => parts?.filter(({ exams }) => !exams || exams.includes(examId));
  return {
    ...lesson,
    rules: select(lesson.rules),
    types: select(lesson.types),
    examples: select(lesson.examples),
    mistakes: select(lesson.mistakes),
  };
}

/** The parts of a lesson in the order of the page */
export const getLessonParts = ({ types }) => [
  LESSON_PART.IDEA,
  LESSON_PART.RULES,
  types ? LESSON_PART.TYPES : LESSON_PART.EXAMPLES,
  LESSON_PART.MISTAKES,
];

export const countQuestions = (topic, examId, questions) =>
  questions.filter((question) => isAboutTopic(question, topic, examId)).length;

/** The number of questions of an exam by topic ID. */
export const countByTopic = (exam, questions) =>
  Object.fromEntries(
    getExamTopics(exam).map((topic) => [topic.id, countQuestions(topic, exam.id, questions)]),
  );

const getSearchText = ({ id }) =>
  Object.values(LANGUAGE)
    .flatMap((language) => [getTopicName(id, language), getTopicSummary(id, language)])
    .join(' ')
    .toLowerCase();

/** Words are looked for in both languages, whichever is shown. */
export function filterTopics(topics, { search, category }) {
  const words = splitWords(search);
  return topics.filter(
    (topic) =>
      (!category || topic.category === category) &&
      words.every((word) => getSearchText(topic).includes(word)),
  );
}

/** Text is sorted by letters. The other key is the number of questions. */
const TEXT_OF = {
  [TOPIC_LIST.NAME_KEY]: ({ id }, language) => getTopicName(id, language),
  [TOPIC_LIST.CATEGORY_KEY]: ({ category }, language) => getCategoryName(category, language),
};
export const isTextKey = (key) => key in TEXT_OF;

/**
 * `counts` holds the numbers of questions by topic ID. Letters follow the alphabet of the
 * language, and equal topics are always listed from the first letter to the last. Without a sort,
 * topics keep their reading order.
 */
export function sortTopics(topics, sort, counts, language) {
  if (!sort) return topics;
  const compareText = (textOf) => (a, b) =>
    textOf(a, language).localeCompare(textOf(b, language), language);
  const getCount = ({ id }) => counts?.[id] ?? 0;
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
