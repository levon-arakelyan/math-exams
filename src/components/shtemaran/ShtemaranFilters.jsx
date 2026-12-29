import { useTranslation } from 'react-i18next';
import { EXERCISE_STATUS } from '../../config/constants.js';
import { Field } from '../Field.jsx';
import { SearchField } from '../filters/SearchField.jsx';
import { TopicFilter } from '../filters/TopicFilter.jsx';
import { Select } from '../Select.jsx';

/** All filters except the place in the books. `onChange` gets the ones that are different now. */
export function ShtemaranFilters({ exam, filters, onChange }) {
  const { t } = useTranslation();
  const [status = ''] = filters.statuses;
  return (
    <div className="shtemaran-filters" role="group" aria-label={t('filters.title')}>
      <SearchField value={filters.search} onChange={(search) => onChange({ search })} />
      <TopicFilter
        examId={exam.id}
        category={filters.category}
        topicId={filters.topicId}
        onChange={onChange}
      />
      <Field label={t('filters.status')}>
        <Select
          isWrapping
          value={status}
          allLabel={t('filters.all')}
          items={Object.values(EXERCISE_STATUS).map((id) => ({ id, name: t(`status.${id}`) }))}
          onChange={(value) => onChange({ statuses: value ? [value] : [] })}
        />
      </Field>
    </div>
  );
}
