import { useTranslation } from 'react-i18next';
import { EXAM_SELECTION } from '../../config/exam-tests.js';
import { DIFFICULTIES } from '../../config/taxonomy.js';
import { Field } from '../Field.jsx';
import { Select } from '../Select.jsx';

const { PLACE } = EXAM_SELECTION;

/** Where in the question bank the questions are chosen. The empty parts of `place` mean everything. */
export function SkillPicker({ domains, place, onChange }) {
  const { t } = useTranslation();
  const skills = domains.find(({ id }) => id === place.domain)?.skills ?? [];
  const all = t('filters.all');
  return (
    <div className="new-test-place is-by-topic">
      <Field label={t('examTests.newTest.domain')}>
        <Select
          value={place.domain}
          allLabel={all}
          items={domains}
          onChange={(domain) => onChange({ ...PLACE, domain, difficulty: place.difficulty })}
        />
      </Field>
      <Field label={t('examTests.newTest.skill')} className="is-section">
        <Select
          value={place.skill}
          allLabel={all}
          items={skills}
          isDisabled={!place.domain}
          onChange={(skill) => onChange({ ...place, skill })}
        />
      </Field>
      <Field label={t('examTests.newTest.difficulty')}>
        <Select
          value={place.difficulty}
          allLabel={all}
          items={DIFFICULTIES.map(({ id }) => ({ id, name: t(`difficulty.${id}`) }))}
          onChange={(difficulty) => onChange({ ...place, difficulty })}
        />
      </Field>
    </div>
  );
}
