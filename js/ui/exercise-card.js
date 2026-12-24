import { EXERCISE } from '../config/constants.js';
import { getSkill } from '../config/taxonomy.js';
import { getAttempt } from '../storage/progress-store.js';
import { el } from './dom.js';
import { keepColumnsFitted } from './fit-columns.js';
import { answerArea, cardMeta } from './question-card.js';
import { createMarkupRenderer } from './question-markup.js';

/** Renders an exercise: its shared condition, then all its questions, each with its own answer. */
export function createExerciseCard({ exercise, questions }, context) {
  const { pictureAlt } = context.text.practice;
  const [{ skill, difficulty }] = questions;
  return el(
    'article',
    { class: 'card is-exercise' },
    el(
      'header',
      { class: 'card-head' },
      el('h2', {}, getSkill(skill).name),
      cardMeta(exercise.id, difficulty, context.text),
    ),
    el('div', { class: 'condition' }, createMarkupRenderer(exercise, pictureAlt)(exercise.condition)),
    questions.map((question, i) => createExerciseQuestion(question, i + 1, context)),
  );
}

export function createExerciseQuestion(question, number, context) {
  const render = createMarkupRenderer(question, context.text.practice.pictureAlt);
  const node = el(
    'section',
    { class: 'exercise-question', dataset: { question: question.id } },
    el('span', { class: 'exercise-number' }, context.text.practice.questionNumber(number)),
    el(
      'div',
      { class: 'exercise-body' },
      render(question.question),
      answerArea(question, getAttempt(question.id), render, context),
    ),
  );
  const options = node.querySelector('.options');
  if (options) keepColumnsFitted(options, EXERCISE.OPTION_COLUMNS);
  return node;
}
