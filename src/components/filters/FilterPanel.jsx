import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { getTopicName } from '../../i18n/index.js';
import { NO_FILTERS } from '../../services/filters.js';
import { Field } from '../Field.jsx';
import { ExerciseFilters } from './ExerciseFilters.jsx';
import { QuestionFilters } from './QuestionFilters.jsx';

export function FilterPanel({ id, exam, questions, filters, onChange }) {
  const { t, i18n } = useTranslation();
  const change = (changes) => onChange({ ...filters, ...changes });

  return (
    <aside id={id} className="filters" lang={exam.language} aria-label={t('filters.title')}>
      <div className="filter-list">
        {filters.topicId && (
          <TopicFilter
            name={getTopicName(filters.topicId, i18n.language)}
            onRemove={() => change({ topicId: null })}
          />
        )}
        <Field label={t('filters.search')}>
          <input
            type="search"
            className="input"
            placeholder={t('filters.searchPlaceholder')}
            value={filters.search}
            onChange={(event) => change({ search: event.target.value })}
          />
        </Field>
        {exam.hasExercises ? (
          <ExerciseFilters exam={exam} filters={filters} change={change} />
        ) : (
          <QuestionFilters exam={exam} questions={questions} filters={filters} change={change} />
        )}
      </div>
      <div className="filter-footer">
        <button type="button" className="button clear-filters" onClick={() => onChange(NO_FILTERS)}>
          {t('filters.clear')}
        </button>
      </div>
    </aside>
  );
}

/** Shown only while the questions are limited to a topic, after following a practice link. */
function TopicFilter({ name, onRemove }) {
  const { t } = useTranslation();
  return (
    <div className="field">
      <span className="field-label">{t('filters.topic')}</span>
      <button
        type="button"
        className="topic-filter"
        aria-label={t('filters.removeTopic', { topic: name })}
        onClick={onRemove}
      >
        <span>{name}</span>
        <FontAwesomeIcon icon={ICONS.REMOVE} />
      </button>
    </div>
  );
}
