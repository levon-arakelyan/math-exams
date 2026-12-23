import { ANSWER_TYPE } from '../config/constants.js';
import { toPlainText } from './markup.js';

export const createFilters = () => ({
  search: '',
  /** From topics.js, or null for all questions. */
  topic: null,
  skills: new Set(),
  difficulties: new Set(),
  statuses: new Set(),
  answerTypes: new Set(),
});

export const getAnswerType = (question) =>
  question.options.length > 0 ? ANSWER_TYPE.CHOICE : ANSWER_TYPE.TYPED;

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

const allows = (selected, value) => selected.size === 0 || selected.has(value);

/** Choices within one group widen the result; different groups narrow it. */
export function filterQuestions(questions, filters, { examId, getStatus }) {
  const words = filters.search.toLowerCase().split(/\s+/).filter(Boolean);
  return questions.filter(
    (question) =>
      (!filters.topic || isAboutTopic(question, filters.topic, examId)) &&
      allows(filters.skills, question.skill) &&
      allows(filters.difficulties, question.difficulty) &&
      allows(filters.statuses, getStatus(question.id)) &&
      allows(filters.answerTypes, getAnswerType(question)) &&
      words.every((word) => getSearchText(question).includes(word)),
  );
}
