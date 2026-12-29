import { useTranslation } from 'react-i18next';
import { NO_FILTERS } from '../../services/filters.js';
import { QuestionFilters } from './QuestionFilters.jsx';
import { SearchField } from './SearchField.jsx';
import { TopicFilter } from './TopicFilter.jsx';

export function FilterPanel({ id, exam, questions, filters, onChange }) {
  const { t } = useTranslation();
  const change = (changes) => onChange({ ...filters, ...changes });

  return (
    <aside id={id} className="filters" lang={exam.language} aria-label={t('filters.title')}>
      <div className="filter-list">
        <SearchField value={filters.search} onChange={(search) => change({ search })} />
        <TopicFilter
          examId={exam.id}
          category={filters.category}
          topicId={filters.topicId}
          onChange={change}
        />
        <QuestionFilters exam={exam} questions={questions} filters={filters} change={change} />
      </div>
      <div className="filter-footer">
        <button type="button" className="button clear-filters" onClick={() => onChange(NO_FILTERS)}>
          {t('filters.clear')}
        </button>
      </div>
    </aside>
  );
}
