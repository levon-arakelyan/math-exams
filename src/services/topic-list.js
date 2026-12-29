import { LANGUAGE, LESSON_PART } from '../config/constants.js';
import { isAboutTopic, splitWords } from './filters.js';
import { findTopic, getTopicName, getTopicSummary } from './topic-structure.js';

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
