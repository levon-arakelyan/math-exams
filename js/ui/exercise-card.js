import { EXERCISE } from '../config/constants.js';
import { STRINGS } from '../config/strings.js';
import { DIFFICULTIES, getDifficulty, getSkill } from '../config/taxonomy.js';
import { getAttempt } from '../storage/progress-store.js';
import { difficultyMeter, el } from './dom.js';
import { keepColumnsFitted } from './fit-columns.js';
import { answerArea } from './question-card.js';
import { createMarkupRenderer } from './question-markup.js';

const TEXT = STRINGS.practice;

/** Renders an exercise: its shared condition, then all its questions, each with its own answer. */
export function createExerciseCard({ exercise, questions }, handlers) {
  const [{ skill, difficulty }] = questions;
  return el(
    'article',
    { class: 'card is-exercise' },
    el(
      'header',
      { class: 'card-head' },
      el('h2', {}, getSkill(skill).name),
      el(
        'div',
        { class: 'card-meta' },
        difficultyMeter(getDifficulty(difficulty), DIFFICULTIES),
        el('span', { class: 'card-id' }, TEXT.idLabel(exercise.id)),
      ),
    ),
    el('div', { class: 'condition' }, createMarkupRenderer(exercise)(exercise.condition)),
    questions.map((question, i) => createExerciseQuestion(question, i + 1, handlers)),
  );
}

export function createExerciseQuestion(question, number, handlers) {
  const render = createMarkupRenderer(question);
  const node = el(
    'section',
    { class: 'exercise-question', dataset: { question: question.id } },
    el('span', { class: 'exercise-number' }, TEXT.questionNumber(number)),
    el(
      'div',
      { class: 'exercise-body' },
      render(question.question),
      answerArea(question, getAttempt(question.id), render, handlers),
    ),
  );
  const options = node.querySelector('.options');
  if (options) keepColumnsFitted(options, EXERCISE.OPTION_COLUMNS);
  return node;
}
