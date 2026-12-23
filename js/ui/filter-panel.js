import { ANSWER_TYPE, STATUS } from '../config/constants.js';
import { STRINGS } from '../config/strings.js';
import { DIFFICULTIES } from '../config/taxonomy.js';
import { createFilters } from '../services/filters.js';
import { el } from './dom.js';

const TEXT = STRINGS.filters;

/** Renders the filters once. */
export function createFilterPanel(root, { domains, onChange, onDownload }) {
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

  const domainGroup = (domain) => {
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
    const skills = domain.skills.map(({ id, name }) => {
      const { input, row } = checkRow(name, 'check-row', () => skillCount(id), (isOn) => {
        toggle(filters.skills, id, isOn);
        update();
      });
      syncers.push(() => {
        input.checked = filters.skills.has(id);
      });
      return row;
    });
    return el('div', { class: 'domain' }, head.row, el('div', { class: 'skills' }, skills));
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
    el('label', { class: 'field' }, el('span', { class: 'field-label' }, TEXT.search), search),
    chipGroup(TEXT.difficulty, 'difficulties', DIFFICULTIES),
    chipGroup(TEXT.status, 'statuses', named(Object.values(STATUS), TEXT.statusNames)),
    chipGroup(TEXT.answerType, 'answerTypes', named(Object.values(ANSWER_TYPE), TEXT.answerTypeNames)),
    el(
      'fieldset',
      { class: 'filter-group' },
      el('legend', {}, TEXT.topics),
      domains.map(domainGroup),
    ),
  );

  return {
    getFilters: () => filters,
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
