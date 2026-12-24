import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ANSWER_TYPE, STATUS } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { DIFFICULTIES } from '../../config/taxonomy.js';
import { getTopicName } from '../../i18n/index.js';
import { NO_FILTERS } from '../../services/filters.js';
import { Field } from '../Field.jsx';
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

export function FilterPanel({ id, isOpen, exam, questions, filters, onChange, matchCount, isPreparing, onDownload }) {
  const { t, i18n } = useTranslation();
  const counts = useMemo(() => countBySkill(questions), [questions]);
  const change = (changes) => onChange({ ...filters, ...changes });
  const hasDomains = exam.domains.some(({ name }) => name);

  return (
    <aside id={id} className={isOpen ? 'filters is-open' : 'filters'} lang={exam.language}>
      <div className="filter-head">
        <h2>
          {t('filters.title')} <span className="match-count">({matchCount})</span>
        </h2>
        <button type="button" className="link-button" onClick={() => onChange(NO_FILTERS)}>
          {t('filters.clear')}
        </button>
        <button
          type="button"
          className="button is-primary"
          disabled={isPreparing || matchCount === 0}
          onClick={onDownload}
        >
          {t(isPreparing ? 'filters.downloadBusy' : 'filters.download')}
        </button>
      </div>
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
        <legend>{t(hasDomains ? 'filters.topics' : 'filters.skillsOnly')}</legend>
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
