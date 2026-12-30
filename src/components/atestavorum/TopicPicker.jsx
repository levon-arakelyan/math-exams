import { useTranslation } from 'react-i18next';
import { PAPER_SELECTION } from '../../config/atestavorum-created.js';
import { getCategoryName, getTopicName } from '../../services/topic-structure.js';
import { Field } from '../Field.jsx';
import { Select } from '../Select.jsx';

const { PLACE } = PAPER_SELECTION;

/**
 * Where in the question bank the questions are chosen. `groups` are from groupTopics, and `items` are
 * those of the chosen topic. The empty parts of `place` mean all categories, topics or questions.
 */
export function TopicPicker({ groups, items, place, onChange }) {
  const { t, i18n } = useTranslation();
  const choose = t('newTest.choose');
  const topics = groups.find(({ category }) => category === place.category)?.topics ?? [];
  const toName = (number, name) => t('shtemaran.sectionName', { number, name });
  return (
    <div className="new-test-place is-by-topic">
      <Field label={t('atestavorum.newTest.category')}>
        <Select
          value={place.category}
          allLabel={choose}
          items={groups.map(({ category, number }) => ({
            id: category,
            name: toName(number, getCategoryName(category, i18n.language)),
          }))}
          onChange={(category) => onChange({ ...PLACE, category })}
        />
      </Field>
      <Field label={t('atestavorum.newTest.topic')} className="is-section">
        <Select
          value={place.topicId}
          allLabel={choose}
          items={topics.map(({ id }, i) => ({
            id,
            name: toName(i + 1, getTopicName(id, i18n.language)),
          }))}
          isDisabled={!place.category}
          onChange={(topicId) => onChange({ ...PLACE, category: place.category, topicId })}
        />
      </Field>
      <Field label={t('atestavorum.newTest.question')}>
        <Select
          value={place.number}
          allLabel={t('filters.all')}
          items={items.map(({ number }) => ({
            id: number,
            name: t('atestavorum.question', { number }),
          }))}
          isDisabled={!place.topicId}
          onChange={(number) => onChange({ ...place, number })}
        />
      </Field>
    </div>
  );
}
