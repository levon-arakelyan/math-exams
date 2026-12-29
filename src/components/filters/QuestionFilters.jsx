import { useTranslation } from 'react-i18next';
import { ANSWER_TYPE, STATUS } from '../../config/constants.js';
import { DIFFICULTIES } from '../../config/taxonomy.js';
import { Field } from '../Field.jsx';
import { Select } from '../Select.jsx';
import { SearchField } from './SearchField.jsx';
import { TopicFilter } from './TopicFilter.jsx';

/** The filters with one choice from a short list: { key, namesKey, ids }. `key` is that of the filter. */
const GROUPS = [
  { key: 'difficulties', namesKey: 'difficulty', ids: DIFFICULTIES.map(({ id }) => id) },
  { key: 'statuses', namesKey: 'status', ids: Object.values(STATUS) },
  { key: 'answerTypes', namesKey: 'answerType', ids: Object.values(ANSWER_TYPE) },
];

/**
 * All filters except the skills, for exams with separate questions. `onChange` gets the ones that are
 * different now.
 */
export function QuestionFilters({ exam, filters, onChange }) {
  const { t } = useTranslation();
  return (
    <div
      className="shtemaran-filters is-separate"
      role="group"
      aria-label={t('filters.title')}
    >
      <SearchField value={filters.search} onChange={(search) => onChange({ search })} />
      <TopicFilter
        examId={exam.id}
        category={filters.category}
        topicId={filters.topicId}
        onChange={onChange}
      />
      {GROUPS.map(({ key, namesKey, ids }) => (
        <Field key={key} label={t(`filters.${namesKey}`)}>
          <Select
            isWrapping
            value={filters[key][0] ?? ''}
            allLabel={t('filters.all')}
            items={ids.map((id) => ({ id, name: t(`${namesKey}.${id}`) }))}
            onChange={(value) => onChange({ [key]: value ? [value] : [] })}
          />
        </Field>
      ))}
    </div>
  );
}
