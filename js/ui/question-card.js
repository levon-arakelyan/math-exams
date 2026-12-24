import { DIFFICULTIES, getDifficulty, getDomainOfSkill, getSkill } from '../config/taxonomy.js';
import { answersToTex } from '../services/answer-checker.js';
import { difficultyMeter, el } from './dom.js';
import { renderFormula } from './markup-view.js';
import { createMarkupRenderer } from './question-markup.js';

/** The difficulty and ID in the corner of a card. */
export const cardMeta = (id, difficultyId, { filters, practice }) =>
  el(
    'div',
    { class: 'card-meta' },
    difficultyMeter(
      { ...getDifficulty(difficultyId), name: filters.difficultyNames[difficultyId] },
      DIFFICULTIES,
    ),
    el('span', { class: 'card-id' }, practice.idLabel(id)),
  );

/**
 * Renders one question. `attempt` is null until it has been answered. `context` holds `text`, one
 * of EXAM_STRINGS, and what to do on an answer or reset.
 */
export function createQuestionCard(question, attempt, context) {
  const render = createMarkupRenderer(question, context.text.practice.pictureAlt);

  return el(
    'article',
    { class: 'card', dataset: { question: question.id } },
    el(
      'header',
      { class: 'card-head' },
      el(
        'div',
        {},
        el('p', { class: 'card-domain' }, getDomainOfSkill(question.skill)?.name),
        el('h2', {}, getSkill(question.skill)?.name),
      ),
      cardMeta(question.id, question.difficulty, context.text),
    ),
    render(question.question),
    answerArea(question, attempt, render, context),
  );
}

/** The options or the text field, and the result once there is an attempt. */
export function answerArea(question, attempt, render, { text, onAnswer, onReset }) {
  const isTyped = question.options.length === 0;
  const answer = (value) => onAnswer(question, value);
  return [
    isTyped
      ? typedAnswer(attempt, answer, text.practice)
      : el(
          'div',
          { class: 'options' },
          question.options.map((option) => optionButton(question, option, attempt, render, answer)),
        ),
    attempt && resultPanel(question, attempt, isTyped, render, () => onReset(question), text.practice),
  ];
}

/** Options without a letter, such as true and false, are identified by their text. */
function optionButton(question, { letter, content }, attempt, render, onAnswer) {
  const value = letter ?? content;
  let state = '';
  if (attempt && value === question.correctAnswer) state = 'is-correct';
  else if (attempt && value === attempt.answer) state = 'is-incorrect';
  return el(
    'button',
    {
      type: 'button',
      class: `option ${state}`,
      disabled: Boolean(attempt),
      onclick: () => onAnswer(value),
    },
    letter ? el('span', { class: 'letter' }, letter) : null,
    render(content),
  );
}

function typedAnswer(attempt, onAnswer, TEXT) {
  const input = el('input', {
    class: 'input',
    type: 'text',
    autocomplete: 'off',
    'aria-label': TEXT.typedLabel,
    value: attempt?.answer ?? '',
    disabled: Boolean(attempt),
    required: true,
  });
  return el(
    'form',
    {
      class: 'typed',
      onsubmit: (event) => {
        event.preventDefault();
        const answer = input.value.trim();
        if (answer) onAnswer(answer);
      },
    },
    input,
    attempt ? null : el('button', { type: 'submit', class: 'button is-primary' }, TEXT.check),
  );
}

function resultPanel(question, attempt, isTyped, render, onReset, TEXT) {
  const answer = isTyped
    ? answersToTex(question.correctAnswer).flatMap((tex, i) => [i > 0 ? ', ' : null, renderFormula(tex)])
    : [question.correctAnswer];
  return el(
    'section',
    { class: `result ${attempt.isCorrect ? 'is-correct' : 'is-incorrect'}` },
    el(
      'div',
      { class: 'result-head' },
      el(
        'p',
        { class: 'result-text', tabIndex: -1 },
        el('strong', {}, attempt.isCorrect ? TEXT.correct : TEXT.incorrect),
        attempt.isCorrect ? null : el('span', {}, TEXT.correctAnswerIs, answer),
      ),
      el('button', { type: 'button', class: 'button', onclick: onReset }, TEXT.reset),
    ),
    el('h3', {}, TEXT.explanation),
    question.explanation ? render(question.explanation) : el('p', {}, TEXT.noExplanation),
  );
}
