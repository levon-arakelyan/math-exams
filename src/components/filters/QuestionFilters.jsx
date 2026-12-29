import { useTranslation } from 'react-i18next';
import { ANSWER_TYPE, STATUS } from '../../config/constants.js';
import { DIFFICULTIES } from '../../config/taxonomy.js';
import { MultiSelect } from './MultiSelect.jsx';
import { SearchField } from './SearchField.jsx';
import { TopicFilter } from './TopicFilter.jsx';

/** The filters with several choices: { key, namesKey, ids }. `key` is that of the filter. */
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
        <MultiSelect
          key={key}
          label={t(`filters.${namesKey}`)}
          items={ids.map((id) => ({ id, name: t(`${namesKey}.${id}`) }))}
          chosen={filters[key]}
          onChange={(values) => onChange({ [key]: values })}
        />
      ))}
    </div>
  );
}
