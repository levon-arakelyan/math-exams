import { useTranslation } from 'react-i18next';
import { getCategoryName } from '../../services/topic-structure.js';
import { getDirections, isTextKey } from '../../services/topic-list.js';
import { Field } from '../Field.jsx';
import { Select } from '../Select.jsx';

/** `columns` is the list of columns of the table: { key, title, canSort }. */
export function TopicFilters({ exam, filters, onChange, sort, onSort, columns }) {
  const { t, i18n } = useTranslation();
  const change = (changes) => onChange({ ...filters, ...changes });
  const categories = exam.groups.map(({ category }) => ({
    id: category,
    name: getCategoryName(category, i18n.language),
  }));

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
    </div>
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
