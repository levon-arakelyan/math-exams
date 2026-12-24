import { ANSWER_TYPE, STATUS } from '../config/constants.js';
import { EXAM_STRINGS } from '../config/strings.js';
import { DIFFICULTIES } from '../config/taxonomy.js';
import { getTopicName } from '../config/topics.js';
import { createFilters } from '../services/filters.js';
import { el } from './dom.js';

/** Renders the filters once, in one of the languages of EXAM_STRINGS. */
export function createFilterPanel(root, { domains, language, onChange, onDownload }) {
  const TEXT = EXAM_STRINGS[language].filters;
  let filters = createFilters();
  let counts = new Map();
  /** Functions that copy the current state into the inputs. */
  const syncers = [];

  const update = () => {
    syncers.forEach((sync) => sync());
    onChange();
  };
  const toggle = (set, value, isOn) => (isOn ? set.add(value) : set.delete(value));

  const chipGroup = (title, key, items) =>
    el(
      'fieldset',
      { class: 'filter-group' },
      el('legend', {}, title),
      el(
        'div',
        { class: 'chips' },
        items.map(({ id, name }) => {
          const input = el('input', {
            type: 'checkbox',
            onchange: () => {
              toggle(filters[key], id, input.checked);
              update();
            },
          });
          syncers.push(() => {
            input.checked = filters[key].has(id);
          });
          return el('label', { class: 'chip' }, input, el('span', {}, name));
        }),
      ),
    );

  const checkRow = (name, className, getCount, onToggle) => {
    const input = el('input', { type: 'checkbox', onchange: () => onToggle(input.checked) });
    const count = el('span', { class: 'count' });
    syncers.push(() => {
      count.textContent = getCount();
    });
    return { input, row: el('label', { class: className }, input, el('span', {}, name), count) };
  };

  const skillCount = (id) => counts.get(id) ?? 0;

  const skillRows = (skills) =>
    skills.map(({ id, name }) => {
      const { input, row } = checkRow(name, 'check-row', () => skillCount(id), (isOn) => {
        toggle(filters.skills, id, isOn);
        update();
      });
      syncers.push(() => {
        input.checked = filters.skills.has(id);
      });
      return row;
    });

  /** A domain without a name shows only its skills. */
  const domainGroup = (domain) => {
    if (!domain.name) return el('div', { class: 'domain' }, skillRows(domain.skills));
    const head = checkRow(
      domain.name,
      'check-row is-domain',
      () => domain.skills.reduce((sum, { id }) => sum + skillCount(id), 0),
      (isOn) => {
        domain.skills.forEach(({ id }) => toggle(filters.skills, id, isOn));
        update();
      },
    );
    syncers.push(() => {
      const selected = domain.skills.filter(({ id }) => filters.skills.has(id)).length;
      head.input.checked = selected === domain.skills.length;
      head.input.indeterminate = selected > 0 && selected < domain.skills.length;
    });
    return el(
      'div',
      { class: 'domain' },
      head.row,
      el('div', { class: 'skills' }, skillRows(domain.skills)),
    );
  };

  const search = el('input', {
    type: 'search',
    class: 'input',
    placeholder: TEXT.searchPlaceholder,
    oninput: () => {
      filters.search = search.value;
      onChange();
    },
  });
  syncers.push(() => {
    if (search.value !== filters.search) search.value = filters.search;
  });

  /** Shown only while the questions are limited to a topic, after following a practice link. */
  const topicName = el('span', {});
  const topicButton = el(
    'button',
    {
      type: 'button',
      class: 'topic-filter',
      onclick: () => {
        filters.topic = null;
        update();
      },
    },
    topicName,
    el('span', { 'aria-hidden': 'true' }, TEXT.removeIcon),
  );
  const topicField = el(
    'div',
    { class: 'field' },
    el('span', { class: 'field-label' }, TEXT.topic),
    topicButton,
  );
  syncers.push(() => {
    topicField.hidden = filters.topic === null;
    if (!filters.topic) return;
    const name = getTopicName(filters.topic, language);
    topicName.textContent = name;
    topicButton.setAttribute('aria-label', TEXT.removeTopic(name));
  });

  const clearButton = el(
    'button',
    {
      type: 'button',
      class: 'link-button',
      onclick: () => {
        filters = createFilters();
        update();
      },
    },
    TEXT.clear,
  );
  const downloadButton = el(
    'button',
    {
      type: 'button',
      class: 'button is-primary',
      onclick: async () => {
        downloadButton.disabled = true;
        downloadButton.textContent = TEXT.downloadBusy;
        await onDownload();
        downloadButton.textContent = TEXT.download;
        downloadButton.disabled = false;
      },
    },
    TEXT.download,
  );
  const matchCount = el('span', { class: 'match-count' });
  const named = (ids, names) => ids.map((id) => ({ id, name: names[id] }));

  root.replaceChildren(
    el('div', { class: 'filter-head' }, el('h2', {}, TEXT.title, ' ', matchCount), clearButton, downloadButton),
    topicField,
    el('label', { class: 'field' }, el('span', { class: 'field-label' }, TEXT.search), search),
    chipGroup(TEXT.difficulty, 'difficulties', named(DIFFICULTIES.map(({ id }) => id), TEXT.difficultyNames)),
    chipGroup(TEXT.status, 'statuses', named(Object.values(STATUS), TEXT.statusNames)),
    chipGroup(TEXT.answerType, 'answerTypes', named(Object.values(ANSWER_TYPE), TEXT.answerTypeNames)),
    el(
      'fieldset',
      { class: 'filter-group' },
      el('legend', {}, domains.some(({ name }) => name) ? TEXT.topics : TEXT.skillsOnly),
      domains.map(domainGroup),
    ),
  );

  return {
    getFilters: () => filters,
    /** Replaces all filters with this topic. The caller updates the list of questions. */
    selectTopic(topic) {
      filters = { ...createFilters(), topic };
      syncers.forEach((sync) => sync());
    },
    /** Shows how many questions match the current filters. */
    setMatchCount(count) {
      matchCount.textContent = TEXT.matchCount(count);
      downloadButton.disabled = count === 0;
    },
    setQuestions(questions) {
      counts = new Map();
      questions.forEach(({ skill }) => counts.set(skill, skillCount(skill) + 1));
      syncers.forEach((sync) => sync());
    },
  };
}
