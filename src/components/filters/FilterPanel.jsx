import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { findAnyExam } from '../../config/all-exams.js';
import { DEFAULT_TOPIC_SORT } from '../../config/constants.js';
import { getTopicName } from '../../i18n/index.js';
import { NO_FILTERS } from '../../services/filters.js';
import { getExamTopics, sortTopics } from '../../services/topic-list.js';
import { Field } from '../Field.jsx';
import { Select } from '../Select.jsx';
import { ExerciseFilters } from './ExerciseFilters.jsx';
import { QuestionFilters } from './QuestionFilters.jsx';

export function FilterPanel({ id, exam, questions, filters, onChange }) {
  const { t } = useTranslation();
  const change = (changes) => onChange({ ...filters, ...changes });

  return (
    <aside id={id} className="filters" lang={exam.language} aria-label={t('filters.title')}>
      <div className="filter-list">
        <Field label={t('filters.search')}>
          <input
            type="search"
            className="input"
            placeholder={t('filters.searchPlaceholder')}
            value={filters.search}
            onChange={(event) => change({ search: event.target.value })}
          />
        </Field>
        <TopicFilter
          examId={exam.id}
          topicId={filters.topicId}
          onChange={(topicId) => change({ topicId })}
        />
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

/** The topics of the exam from the first letter to the last, as in the list of topics. */
function TopicFilter({ examId, topicId, onChange }) {
  const { t, i18n } = useTranslation();
  const { language } = i18n;
  const topics = useMemo(
    () => sortTopics(getExamTopics(findAnyExam(examId)), DEFAULT_TOPIC_SORT, null, language),
    [examId, language],
  );
  return (
    <Field label={t('filters.topic')}>
      <Select
        isWrapping
        value={topicId}
        allLabel={t('filters.all')}
        items={topics.map(({ id }) => ({ id, name: getTopicName(id, language) }))}
        onChange={onChange}
      />
    </Field>
  );
}
