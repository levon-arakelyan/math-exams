import { DEFAULT_TOPIC_SORT, TOPIC_LIST } from '../config/constants.js';
import { EXAMS } from '../config/exams.js';
import { practiceAddress, topicAddress } from '../config/routes.js';
import { EXAM_STRINGS, TOPICS_STRINGS } from '../config/strings.js';
import { getTopicName, getTopicSummary, TOPIC_CATEGORIES, TOPICS } from '../config/topics.js';
import {
  countQuestions,
  createTopicFilters,
  filterTopics,
  getCategoryName,
  getDirections,
  getNextSort,
  isInExam,
  isTextKey,
  sortTopics,
} from '../services/topic-list.js';
import { loadQuestions } from '../storage/question-store.js';
import { el } from './dom.js';
import { createLanguageSwitch } from './language-switch.js';

/** What the list remembers when it is opened again or shown in the other language. */
export const createTopicListState = () => ({
  filters: createTopicFilters(),
  sort: DEFAULT_TOPIC_SORT,
  /** Number of questions by exam ID and then topic ID. An exam is missing until it is loaded. */
  counts: new Map(),
});

/** The page with all topics in a language. It keeps its filters and sorting in `state`. */
export function createTopicTable(state, language, onLanguageChange) {
  const PAGE_TEXT = TOPICS_STRINGS[language];
  const TEXT = PAGE_TEXT.list;
  const FILTER_TEXT = EXAM_STRINGS[language].filters;
  const { filters, counts } = state;

  const getCount = (topic, examId) => counts.get(examId)?.get(topic.id) ?? 0;
  const canSort = (key) => isTextKey(key) || counts.has(key);

  const change = (action) => {
    action();
    render();
  };

  // Filter bar
  const field = (label, input, className = '') =>
    el('label', { class: `field ${className}` }, el('span', { class: 'field-label' }, label), input);

  const search = el('input', {
    type: 'search',
    class: 'input',
    placeholder: TEXT.searchPlaceholder,
    value: filters.search,
    oninput: () => change(() => (filters.search = search.value)),
  });
  const filterSelect = (key, allLabel, items) => {
    const select = el(
      'select',
      { class: 'input', onchange: () => change(() => (filters[key] = select.value)) },
      el('option', { value: '' }, allLabel),
      items.map(({ id, name }) => el('option', { value: id }, name)),
    );
    select.value = filters[key];
    return select;
  };
  const exam = filterSelect('exam', TEXT.allExams, EXAMS);
  const usedCategories = TOPIC_CATEGORIES.filter(({ id }) =>
    TOPICS.some(({ category }) => category === id),
  ).map((item) => ({ id: item.id, name: getTopicName(item, language) }));
  const category = filterSelect('category', TEXT.allCategories, usedCategories);

  const clear = () => {
    Object.assign(filters, createTopicFilters());
    search.value = filters.search;
    exam.value = filters.exam;
    category.value = filters.category;
  };
  const clearButton = el(
    'button',
    { type: 'button', class: 'link-button', onclick: () => change(clear) },
    FILTER_TEXT.clear,
  );

  // Sorting: column titles in the table, and a menu where the topics are cards
  const columns = [
    { key: TOPIC_LIST.NAME_KEY, title: TEXT.topic },
    { key: TOPIC_LIST.CATEGORY_KEY, title: TEXT.category },
    ...EXAMS.map(({ id, name }) => ({ key: id, title: TEXT.questions(name), className: 'is-count' })),
  ].map(({ key, title, className }) => {
    const icon = el('span', { class: 'sort-icon', 'aria-hidden': 'true' });
    const button = el(
      'button',
      { type: 'button', class: 'sort-button', onclick: () => change(() => (state.sort = getNextSort(state.sort, key))) },
      title,
      icon,
    );
    return { key, title, button, icon, cell: el('th', { scope: 'col', class: className }, button) };
  });

  const sortChoices = columns.flatMap(({ key, title }) =>
    getDirections(key).map((direction) => ({
      sort: { key, direction },
      option: el('option', {}, TEXT.sortOption(title, isTextKey(key), direction)),
    })),
  );
  const sortSelect = el(
    'select',
    {
      class: 'input',
      // The first option means no sorting.
      onchange: () => change(() => (state.sort = sortChoices[sortSelect.selectedIndex - 1]?.sort ?? null)),
    },
    el('option', {}, TEXT.defaultOrder),
    sortChoices.map(({ option }) => option),
  );

  const renderSorting = () => {
    const { sort } = state;
    for (const { key, button, icon, cell } of columns) {
      const direction = sort?.key === key ? sort.direction : null;
      button.disabled = !canSort(key);
      icon.textContent = TEXT.sortIcons[direction] ?? TEXT.sortIcons.none;
      if (direction) cell.setAttribute('aria-sort', direction);
      else cell.removeAttribute('aria-sort');
    }
    sortChoices.forEach((choice) => {
      choice.option.disabled = !canSort(choice.sort.key);
    });
    sortSelect.selectedIndex =
      1 + sortChoices.findIndex((choice) => choice.sort.key === sort?.key && choice.sort.direction === sort?.direction);
  };

  // Rows
  const countCell = (topic, { id, name }) => {
    if (!isInExam(topic, id)) return el('td', { class: 'is-count is-empty' }, TEXT.notInExam);
    const count = counts.has(id) ? getCount(topic, id) : TEXT.unknownCount;
    return el(
      'td',
      { class: 'is-count' },
      el(
        'a',
        { href: practiceAddress(id, topic.id), 'aria-label': TEXT.practiceLabel(getTopicName(topic, language), name, count) },
        el('span', { class: 'count-number' }, count),
        el('span', { class: 'count-exam' }, ` ${TEXT.questions(name)}`),
      ),
    );
  };
  const renderRow = (topic) =>
    el(
      'tr',
      {},
      el(
        'td',
        { class: 'topic-cell' },
        el('a', { class: 'topic-name', href: topicAddress(topic.id) }, getTopicName(topic, language)),
        el('p', {}, getTopicSummary(topic, language)),
      ),
      el('td', { class: 'category-cell' }, getCategoryName(topic.category, language)),
      EXAMS.map((item) => countCell(topic, item)),
    );

  const rows = el('tbody');
  const table = el(
    'table',
    { class: 'topic-table' },
    el('thead', {}, el('tr', {}, columns.map(({ cell }) => cell))),
    rows,
  );
  const empty = el('p', { class: 'notice' }, TEXT.noMatches);

  function render() {
    const matches = sortTopics(filterTopics(TOPICS, filters), state.sort, getCount, language);
    renderSorting();
    rows.replaceChildren(...matches.map(renderRow));
    table.hidden = matches.length === 0;
    empty.hidden = matches.length > 0;
    clearButton.hidden = !Object.values(filters).some(Boolean);
  }

  // The list can be used right away; the numbers follow as soon as the questions are loaded.
  const loadCounts = () =>
    EXAMS.filter(({ id }) => !counts.has(id)).forEach(({ id, dataDir }) => {
      loadQuestions(dataDir).then(
        (questions) => {
          counts.set(id, new Map(TOPICS.map((topic) => [topic.id, countQuestions(topic, id, questions)])));
          render();
        },
        (error) => console.error(error),
      );
    });

  const root = el(
    'main',
    { class: 'topics', lang: language },
    el(
      'div',
      { class: 'topics-head' },
      el('h2', {}, PAGE_TEXT.title),
      createLanguageSwitch(language, PAGE_TEXT.language, onLanguageChange),
    ),
    el(
      'div',
      { class: 'topic-filters' },
      field(FILTER_TEXT.search, search, 'is-search'),
      field(TEXT.exam, exam),
      field(TEXT.category, category),
      field(TEXT.sort, sortSelect, 'is-sort'),
      clearButton,
    ),
    table,
    empty,
  );
  render();

  return {
    root,
    /** Call this when the page is opened. Counts that failed to load are tried again. */
    show: loadCounts,
  };
}
