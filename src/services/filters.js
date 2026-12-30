import { ANSWER_TYPE, EXERCISE } from '../config/constants.js';
import { createPages, getExerciseStatus, getIdParts, hideQuestions } from './exercises.js';
import { toPlainText } from './markup.js';
import { getStatus } from './progress.js';
import { getTopicName } from './topic-structure.js';

/**
 * Empty lists and texts mean "all". `topicId` is one of the topics of `category`. `id` is for
 * exercises.
 */
export const NO_FILTERS = {
  search: '',
  category: '',
  topicId: '',
  id: Object.fromEntries(EXERCISE.ID_PARTS.map((part) => [part, ''])),
  skills: [],
  difficulties: [],
  statuses: [],
  answerTypes: [],
};

/** Adds the values to a list of chosen ones, or removes them. */
export const toggleValues = (chosen, values, isOn) => {
  const others = chosen.filter((value) => !values.includes(value));
  return isOn ? [...others, ...values] : others;
};

export const getAnswerType = ({ options }) =>
  options.length > 0 ? ANSWER_TYPE.CHOICE : ANSWER_TYPE.TYPED;

export const isTyped = (question) => getAnswerType(question) === ANSWER_TYPE.TYPED;

export const splitWords = (search) => search.toLowerCase().split(/\s+/).filter(Boolean);

/**
 * Exercises have their own filter for the ID, so their search looks only at the words. The IDs of
 * questions from textbooks, which have a `source`, are not shown anywhere.
 */
const searchTexts = new WeakMap();

function getSearchText(question) {
  if (!searchTexts.has(question)) {
    const { id, exercise, source } = question;
    const contents = [
      exercise?.condition ?? '',
      question.question,
      ...question.options.map(({ content }) => content),
    ];
    searchTexts.set(
      question,
      `${exercise || source ? '' : id} ${contents.map(toPlainText).join(' ')}`.toLowerCase(),
    );
  }
  return searchTexts.get(question);
}

/** The questions of all topics with these words in them or in the names of their topics */
export function searchQuestions(questions, search, language) {
  const words = splitWords(search);
  return questions.filter((question) => {
    const names = question.topics.map((id) => getTopicName(id, language).toLowerCase());
    return words.every((word) =>
      [getSearchText(question), ...names].some((text) => text.includes(word)),
    );
  });
}

/** The questions with this status, or all of them without one */
export const filterByStatus = (questions, status, progress) =>
  status ? questions.filter(({ id }) => getStatus(progress, id) === status) : questions;

/** Compares whole numbers, so 1 doesn't find 10. */
function matchesId({ exercise }, wanted) {
  const filled = EXERCISE.ID_PARTS.filter((part) => wanted[part]);
  if (filled.length === 0) return true;
  const parts = getIdParts(exercise.id);
  return filled.every((part) => Number(parts[part]) === Number(wanted[part]));
}

/** The topics of a question decide. Questions without them belong to the topics of their skill. */
export const isAboutTopic = ({ topics, skill }, topic, examId) =>
  topics ? topics.includes(topic.id) : (topic.skills?.[examId]?.includes(skill) ?? false);

const allows = (chosen, value) => chosen.length === 0 || chosen.includes(value);

/**
 * Choices within one group widen the result; different groups narrow it. `topics` are the chosen
 * ones, or null for all.
 */
export function filterQuestions(questions, filters, { examId, topics, progress }) {
  const words = splitWords(filters.search);
  return questions.filter(
    (question) =>
      (!topics || topics.some((topic) => isAboutTopic(question, topic, examId))) &&
      allows(filters.skills, question.skill) &&
      allows(filters.difficulties, question.difficulty) &&
      allows(filters.statuses, getStatus(progress, question.id)) &&
      allows(filters.answerTypes, getAnswerType(question)) &&
      matchesId(question, filters.id) &&
      words.every((word) => getSearchText(question).includes(word)),
  );
}

/**
 * The exercises with a question that the filters allow, as pages with only these questions. Their
 * status is that of all their questions. With `allQuestions`, `questions` are only some of them, and
 * the others are repeated somewhere, so they are hidden too.
 */
export function findExercises(questions, filters, options) {
  const matches = filterQuestions(questions, { ...filters, statuses: [] }, options);
  const matching = new Set(matches);
  const { allQuestions = questions } = options;
  const isOwn = new Set(questions);
  const addRepeated = (page) => {
    const repeated = page.questions.filter((question) => !isOwn.has(question));
    return repeated.length > 0 ? { ...page, repeated: new Set(repeated) } : page;
  };
  return createPages(matches, allQuestions)
    .map(addRepeated)
    .filter((page) => allows(filters.statuses, getExerciseStatus(page, options.progress)))
    .map((page) => hideQuestions(page, (question) => matching.has(question)));
}
