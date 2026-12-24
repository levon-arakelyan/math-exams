import { ANSWER_TYPE, EXERCISE } from '../config/constants.js';
import { toPlainText } from './markup.js';
import { getStatus } from './progress.js';

/** Empty lists and texts mean "all". `topicId` is null for all topics. `id` is for exercises. */
export const NO_FILTERS = {
  search: '',
  topicId: null,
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

/** Exercises have their own filter for the ID, so their search looks only at the words. */
const searchTexts = new WeakMap();

function getSearchText(question) {
  if (!searchTexts.has(question)) {
    const { id, exercise } = question;
    const contents = [
      exercise?.condition ?? '',
      question.question,
      ...question.options.map(({ content }) => content),
    ];
    searchTexts.set(
      question,
      `${exercise ? '' : id} ${contents.map(toPlainText).join(' ')}`.toLowerCase(),
    );
  }
  return searchTexts.get(question);
}

/** Compares whole numbers, so 1 doesn't find 10. */
function matchesId({ exercise }, wanted) {
  const filled = EXERCISE.ID_PARTS.filter((part) => wanted[part]);
  if (filled.length === 0) return true;
  const [, ...numbers] = exercise.id.split(EXERCISE.ID_SEPARATOR);
  return filled.every(
    (part) => Number(numbers[EXERCISE.ID_PARTS.indexOf(part)]) === Number(wanted[part]),
  );
}

/** The topics of a question decide. Questions without them belong to the topics of their skill. */
export const isAboutTopic = ({ topics, skill }, topic, examId) =>
  topics ? topics.includes(topic.id) : (topic.skills[examId]?.includes(skill) ?? false);

const allows = (chosen, value) => chosen.length === 0 || chosen.includes(value);

/** Choices within one group widen the result; different groups narrow it. */
export function filterQuestions(questions, filters, { examId, topic, progress }) {
  const words = splitWords(filters.search);
  return questions.filter(
    (question) =>
      (!topic || isAboutTopic(question, topic, examId)) &&
      allows(filters.skills, question.skill) &&
      allows(filters.difficulties, question.difficulty) &&
      allows(filters.statuses, getStatus(progress, question.id)) &&
      allows(filters.answerTypes, getAnswerType(question)) &&
      matchesId(question, filters.id) &&
      words.every((word) => getSearchText(question).includes(word)),
  );
}
