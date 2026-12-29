import { useTranslation } from 'react-i18next';
import { findAnyExam } from '../../config/all-exams.js';
import { getCategoryName, getTopicName } from '../../services/topic-structure.js';
import { Field } from '../Field.jsx';
import { Select } from '../Select.jsx';

/** Two lists: the categories of the exam, then the topics of the chosen category. */
export function TopicFilter({ examId, category, topicId, onChange }) {
  const { t, i18n } = useTranslation();
  const { language } = i18n;
  const { groups } = findAnyExam(examId);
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
          items={topics.map((id) => ({ id, name: getTopicName(id, language) }))}
          onChange={(value) => onChange({ category, topicId: value })}
        />
      </Field>
    </>
  );
}
