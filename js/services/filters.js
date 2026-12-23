import { ANSWER_TYPE } from '../config/constants.js';
import { toPlainText } from './markup.js';

export const createFilters = () => ({
  search: '',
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
    const contents = [question.question, ...question.options.map(({ content }) => content)];
    searchTexts.set(
      question,
      `${question.id} ${contents.map(toPlainText).join(' ')}`.toLowerCase(),
    );
  }
  return searchTexts.get(question);
}

const allows = (selected, value) => selected.size === 0 || selected.has(value);

/** Choices within one group widen the result; different groups narrow it. */
export function filterQuestions(questions, filters, getStatus) {
  const words = filters.search.toLowerCase().split(/\s+/).filter(Boolean);
  return questions.filter(
    (question) =>
      allows(filters.skills, question.skill) &&
      allows(filters.difficulties, question.difficulty) &&
      allows(filters.statuses, getStatus(question.id)) &&
      allows(filters.answerTypes, getAnswerType(question)) &&
      words.every((word) => getSearchText(question).includes(word)),
  );
}
