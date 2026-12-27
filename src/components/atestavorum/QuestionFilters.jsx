import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ALL_QUESTIONS } from '../../config/atestavorum.js';
import { ICONS } from '../../config/icons.js';

/** Chooses which questions are shown. `statuses` has the status of every question. */
export function QuestionFilters({ filters, filter, statuses, onChange }) {
  const { t } = useTranslation();
  const count = (one) =>
    one === ALL_QUESTIONS ? statuses.length : statuses.filter((status) => status === one).length;
  return (
    <div className="paper-filters" role="group" aria-label={t('atestavorum.filter')}>
      {[ALL_QUESTIONS, ...filters].map((one) => (
        <button
          key={one}
          type="button"
          className="paper-filter"
          aria-pressed={one === filter}
          disabled={one !== filter && count(one) === 0}
          onClick={() => onChange(one)}
        >
          {ICONS.STATUS[one] && <FontAwesomeIcon icon={ICONS.STATUS[one]} />}
          {t(`atestavorum.statuses.${one}`)}
          <span className="paper-filter-count">{count(one)}</span>
        </button>
      ))}
    </div>
  );
}
