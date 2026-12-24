import { useTranslation } from 'react-i18next';
import { EXAMS } from '../../config/exams.js';
import { TOPIC_CATEGORIES, TOPICS } from '../../config/topics.js';
import { getCategoryName } from '../../i18n/index.js';
import { getDirections, isTextKey, NO_TOPIC_FILTERS } from '../../services/topic-list.js';
import { Field } from '../Field.jsx';

const USED_CATEGORIES = TOPIC_CATEGORIES.filter((id) => TOPICS.some(({ category }) => category === id));

/** `columns` is the list of columns of the table: { key, title, canSort }. */
export function TopicFilters({ filters, onChange, sort, onSort, columns }) {
  const { t, i18n } = useTranslation();
  const change = (changes) => onChange({ ...filters, ...changes });
  const categories = USED_CATEGORIES.map((id) => ({ id, name: getCategoryName(id, i18n.language) }));

  return (
    <div className="topic-filters">
      <Field label={t('filters.search')} className="is-search">
        <input
          type="search"
          className="input"
          placeholder={t('topicList.searchPlaceholder')}
          value={filters.search}
          onChange={(event) => change({ search: event.target.value })}
        />
      </Field>
      <Field label={t('topicList.exam')}>
        <Select
          value={filters.exam}
          allLabel={t('topicList.allExams')}
          items={EXAMS}
          onChange={(exam) => change({ exam })}
        />
      </Field>
      <Field label={t('topicList.category')}>
        <Select
          value={filters.category}
          allLabel={t('topicList.allCategories')}
          items={categories}
          onChange={(category) => change({ category })}
        />
      </Field>
      <Field label={t('topicList.sort')} className="is-sort">
        <SortSelect sort={sort} onSort={onSort} columns={columns} />
      </Field>
      {Object.values(filters).some(Boolean) && (
        <button type="button" className="link-button" onClick={() => onChange(NO_TOPIC_FILTERS)}>
          {t('filters.clear')}
        </button>
      )}
    </div>
  );
}

function Select({ value, allLabel, items, onChange }) {
  return (
    <select className="input" value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">{allLabel}</option>
      {items.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  );
}

/** Replaces the column titles on phones, where the topics are cards. */
function SortSelect({ sort, onSort, columns }) {
  const { t } = useTranslation();
  const choices = columns.flatMap(({ key, title, canSort }) =>
    getDirections(key).map((direction) => ({ key, direction, title, canSort })),
  );
  // The option before the choices means no sorting.
  const index = choices.findIndex(({ key, direction }) => key === sort?.key && direction === sort?.direction);
  const select = ({ target }) => {
    const choice = choices[target.value];
    onSort(choice ? { key: choice.key, direction: choice.direction } : null);
  };
  return (
    <select className="input" value={index} onChange={select}>
      <option value={-1}>{t('topicList.defaultOrder')}</option>
      {choices.map(({ key, direction, title, canSort }, i) => (
        <option key={`${key}-${direction}`} value={i} disabled={!canSort}>
          {t(`topicList.${isTextKey(key) ? 'sortText' : 'sortCount'}.${direction}`, { title })}
        </option>
      ))}
    </select>
  );
}
