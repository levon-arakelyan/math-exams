import { ANSWER_TYPE } from '../config/constants.js';
import { toPlainText } from './markup.js';
import { getStatus } from './progress.js';

/** Empty lists mean "all". `topicId` is null for all topics. */
export const NO_FILTERS = {
  search: '',
  topicId: null,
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

export const getAnswerType = (question) =>
  question.options.length > 0 ? ANSWER_TYPE.CHOICE : ANSWER_TYPE.TYPED;

export const isTyped = (question) => getAnswerType(question) === ANSWER_TYPE.TYPED;

export const splitWords = (search) => search.toLowerCase().split(/\s+/).filter(Boolean);

const searchTexts = new WeakMap();

function getSearchText(question) {
  if (!searchTexts.has(question)) {
    const contents = [
      question.exercise?.condition ?? '',
      question.question,
      ...question.options.map(({ content }) => content),
    ];
    searchTexts.set(
      question,
      `${question.id} ${contents.map(toPlainText).join(' ')}`.toLowerCase(),
    );
  }
  return searchTexts.get(question);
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
      words.every((word) => getSearchText(question).includes(word)),
  );
}
