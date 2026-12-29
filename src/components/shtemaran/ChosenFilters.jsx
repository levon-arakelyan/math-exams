import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';

/**
 * What is chosen while the filters are closed. Each one can be removed. `chosen` is from
 * useFilterNames, and `onChange` gets the filters that are different now.
 */
export function ChosenFilters({ chosen, onChange }) {
  const { t } = useTranslation();
  return (
    <ul className="chosen-filters" aria-label={t('shtemaran.chosenFilters')}>
      {chosen.map(({ name, without }) => (
        <li key={name}>
          <span>{name}</span>
          <button
            type="button"
            aria-label={t('shtemaran.removeFilter', { name })}
            onClick={() => onChange(without)}
          >
            <FontAwesomeIcon icon={ICONS.REMOVE} />
          </button>
        </li>
      ))}
    </ul>
  );
}
