import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { findAnyExam } from '../../config/all-exams.js';
import { getCategoryName, getTopicName } from '../../services/topic-structure.js';
import { NO_FILTERS } from '../../services/filters.js';
import { getSortedGroups } from '../../services/topic-list.js';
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
          category={filters.category}
          topicId={filters.topicId}
          onChange={change}
        />
        {exam.hasExercises ? (
          <ExerciseFilters exam={exam} questions={questions} filters={filters} change={change} />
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

/** The categories of the exam are called topics here, and its topics are called subtopics. */
function TopicFilter({ examId, category, topicId, onChange }) {
  const { t, i18n } = useTranslation();
  const { language } = i18n;
  const groups = useMemo(
    () => getSortedGroups(findAnyExam(examId), language),
    [examId, language],
  );
  const topics = groups.find((group) => group.category === category)?.topics ?? [];
  return (
    <>
      <Field label={t('filters.topic')}>
        <Select
          isWrapping
          value={category}
          allLabel={t('filters.all')}
          items={groups.map((group) => ({
            id: group.category,
            name: getCategoryName(group.category, language),
          }))}
          onChange={(value) => onChange({ category: value, topicId: '' })}
        />
      </Field>
      <Field label={t('filters.subtopic')}>
        <Select
          isWrapping
          isDisabled={!category}
          value={topicId}
          allLabel={t('filters.all')}
          items={topics.map(({ id }) => ({ id, name: getTopicName(id, language) }))}
          onChange={(value) => onChange({ category, topicId: value })}
        />
      </Field>
    </>
  );
}
