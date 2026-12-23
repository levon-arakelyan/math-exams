import { OPTION_LETTERS } from '../config/constants.js';
import { STRINGS } from '../config/strings.js';
import { DIFFICULTIES, SAT_DOMAINS } from '../config/taxonomy.js';
import { formulaMarkup, pendingMarkup, pictureMarkup } from '../services/markup.js';
import { el } from './dom.js';
import { isValidFormula, renderFormula, renderMarkup } from './markup-view.js';

const TEXT = STRINGS.upload;

const field = (label, input) =>
  el('label', { class: 'field' }, el('span', { class: 'field-label' }, label), input);
const placeholder = () => el('option', { value: '' }, TEXT.choose);
const choices = (items) => items.map(({ id, name }) => el('option', { value: id }, name));

/**
 * One question in the review list, with a live preview and editable fields.
 * `formulaSync` shares typed LaTeX between identical formula images.
 */
export function createReviewItem(draft, { isDuplicate, trackUrl, formulaSync, onChange }) {
  const withUrl = (part) => ({ ...part, src: trackUrl(part.blob) });
  const mapParts = (parts) =>
    Object.fromEntries(Object.entries(parts).map(([name, part]) => [name, withUrl(part)]));
  const figures = mapParts(draft.figures);
  const formulas = mapParts(draft.formulas);

  const include = el('input', { type: 'checkbox', checked: !isDuplicate, onchange: onChange });
  const skill = el(
    'select',
    { class: 'input' },
    placeholder(),
    SAT_DOMAINS.map(({ name, skills }) => el('optgroup', { label: name }, choices(skills))),
  );
  skill.value = draft.skill;
  const difficulty = el('select', { class: 'input' }, placeholder(), choices(DIFFICULTIES));
  difficulty.value = draft.difficulty;
  const correctAnswer = draft.hasOptions
    ? el(
        'select',
        { class: 'input' },
        placeholder(),
        choices(OPTION_LETTERS.map((letter) => ({ id: letter, name: letter }))),
      )
    : el('input', { class: 'input', type: 'text' });
  correctAnswer.value = draft.correctAnswer;

  const textArea = (value) =>
    el('textarea', { class: 'input is-code', value, oninput: () => renderPreview() });
  const questionText = textArea(draft.question);
  const optionTexts = draft.hasOptions
    ? OPTION_LETTERS.map((letter) => ({
        letter,
        input: textArea(draft.options.find((option) => option.letter === letter)?.content ?? ''),
      }))
    : [];
  const explanationText = textArea(draft.explanation);

  const formulaRows = Object.entries(formulas).map(([name, formula]) =>
    createFormulaRow(name, formula, formulaSync, () => renderPreview()),
  );
  const resolve = (source) =>
    formulaRows.reduce((text, row) => text.replaceAll(pendingMarkup(row.name), row.getMarkup()), source);

  const preview = el('div', { class: 'review-preview' });
  function renderPreview() {
    const render = (input) =>
      renderMarkup(resolve(input.value), (name) => figures[name] ?? formulas[name]);
    preview.replaceChildren(
      render(questionText),
      ...optionTexts.map(({ letter, input }) =>
        el('div', { class: 'review-option' }, el('span', { class: 'letter' }, letter), render(input)),
      ),
      el('details', {}, el('summary', {}, TEXT.explanation), render(explanationText)),
    );
  }
  renderPreview();

  const required = [skill, difficulty, correctAnswer, questionText, ...optionTexts.map(({ input }) => input)];
  const editor = el(
    'details',
    {},
    el('summary', {}, TEXT.editText),
    el('p', { class: 'hint' }, TEXT.editHint),
    field(TEXT.questionText, questionText),
    optionTexts.map(({ letter, input }) => field(TEXT.optionText(letter), input)),
    field(TEXT.explanation, explanationText),
  );

  const node = el(
    'article',
    { class: 'review-item' },
    el(
      'header',
      { class: 'review-head' },
      el('strong', {}, STRINGS.practice.idLabel(draft.id)),
      el('label', { class: 'check-row' }, include, el('span', {}, TEXT.include)),
    ),
    isDuplicate ? el('p', { class: 'notice' }, TEXT.duplicate) : null,
    draft.warnings.length > 0
      ? el('p', { class: 'notice is-error' }, draft.warnings.map((key) => TEXT.warnings[key]).join('. '))
      : null,
    el(
      'div',
      { class: 'review-fields' },
      field(TEXT.domainSkill, skill),
      field(TEXT.difficulty, difficulty),
      field(TEXT.correctAnswer, correctAnswer),
    ),
    formulaRows.length > 0
      ? el(
          'section',
          { class: 'formulas' },
          el('h3', {}, TEXT.formulasTitle),
          el('p', { class: 'hint' }, TEXT.formulasHint),
          formulaRows.map((row) => row.node),
        )
      : null,
    preview,
    editor,
  );

  return {
    id: draft.id,
    node,
    isIncluded: () => include.checked,
    /** Marks what is missing and returns whether everything is complete. */
    validate() {
      const missing = required.filter((input) => !input.value.trim());
      required.forEach((input) => input.classList.toggle('is-invalid', missing.includes(input)));
      if (missing.some((input) => editor.contains(input))) editor.open = true;
      const areFormulasValid = formulaRows.map((row) => row.validate()).every(Boolean);
      return missing.length === 0 && areFormulasValid;
    },
    getValue() {
      const options = optionTexts.map(({ letter, input }) => ({ letter, content: resolve(input.value) }));
      const question = resolve(questionText.value);
      const explanation = resolve(explanationText.value);
      const allText = [question, explanation, ...options.map(({ content }) => content)].join('\n');
      const pictures = Object.entries({ ...draft.figures, ...draft.formulas });
      return {
        id: draft.id,
        skill: skill.value,
        difficulty: difficulty.value,
        correctAnswer: correctAnswer.value.trim(),
        question,
        options,
        explanation,
        figures: Object.fromEntries(pictures.filter(([name]) => allText.includes(pictureMarkup(name)))),
      };
    },
  };
}

/** A formula that exists only as an image: shows it next to a LaTeX field and the result. */
function createFormulaRow(name, formula, formulaSync, onInput) {
  const result = el('span', { class: 'formula-result' });
  const keepPicture = el('input', { type: 'checkbox', onchange: () => refresh() });
  const input = el('input', {
    class: 'input is-code',
    type: 'text',
    spellcheck: false,
    'aria-label': TEXT.formulaLabel,
    oninput: () => formulaSync.set(formula.fingerprint, input.value.trim()),
  });

  const refresh = () => {
    input.disabled = keepPicture.checked;
    input.classList.remove('is-invalid');
    result.replaceChildren(...(input.value && !keepPicture.checked ? [renderFormula(input.value)] : []));
    onInput();
  };
  input.value = formulaSync.get(formula.fingerprint) ?? '';
  result.replaceChildren(...(input.value ? [renderFormula(input.value)] : []));
  formulaSync.subscribe(formula.fingerprint, (tex) => {
    if (input.value.trim() !== tex) input.value = tex;
    refresh();
  });

  const { src, width, height } = formula;
  return {
    name,
    node: el(
      'div',
      { class: 'formula-row' },
      el('img', { src, width, height, alt: '' }),
      input,
      result,
      el('label', { class: 'check-row' }, keepPicture, el('span', {}, TEXT.formulaPicture)),
    ),
    getMarkup() {
      if (keepPicture.checked) return pictureMarkup(name);
      return isValidFormula(input.value) ? formulaMarkup(input.value.trim()) : pendingMarkup(name);
    },
    validate() {
      const isValid = keepPicture.checked || isValidFormula(input.value);
      input.classList.toggle('is-invalid', !isValid);
      return isValid;
    },
  };
}
