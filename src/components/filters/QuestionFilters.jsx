import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ANSWER_TYPE, STATUS } from '../../config/constants.js';
import { DIFFICULTIES } from '../../config/taxonomy.js';
import { ChipGroup } from './ChipGroup.jsx';
import { DomainGroup } from './DomainGroup.jsx';

const DIFFICULTY_IDS = DIFFICULTIES.map(({ id }) => id);

const countBySkill = (questions) => {
  const counts = {};
  questions.forEach(({ skill }) => {
    counts[skill] = (counts[skill] ?? 0) + 1;
  });
  return counts;
};

/** The filters of exams with separate questions. `change` gets the filters that are different now. */
export function QuestionFilters({ exam, questions, filters, change }) {
  const { t } = useTranslation();
  const counts = useMemo(() => countBySkill(questions), [questions]);
  return (
    <>
      <ChipGroup
        title={t('filters.difficulty')}
        namesKey="difficulty"
        ids={DIFFICULTY_IDS}
        chosen={filters.difficulties}
        onChange={(difficulties) => change({ difficulties })}
      />
      <ChipGroup
        title={t('filters.status')}
        namesKey="status"
        ids={Object.values(STATUS)}
        chosen={filters.statuses}
        onChange={(statuses) => change({ statuses })}
      />
      <ChipGroup
        title={t('filters.answerType')}
        namesKey="answerType"
        ids={Object.values(ANSWER_TYPE)}
        chosen={filters.answerTypes}
        onChange={(answerTypes) => change({ answerTypes })}
      />
      <fieldset className="filter-group">
        <legend>{t('filters.topics')}</legend>
        {exam.domains.map((domain) => (
          <DomainGroup
            key={domain.id}
            domain={domain}
            counts={counts}
            chosen={filters.skills}
            onChange={(skills) => change({ skills })}
          />
        ))}
      </fieldset>
    </>
  );
}
