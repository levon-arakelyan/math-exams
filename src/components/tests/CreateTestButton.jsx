import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';

/** Makes a new test from the books. `onCreate` is missing while that is not possible. */
export function CreateTestButton({ onCreate }) {
  const { t } = useTranslation();
  const label = t('tests.created.create');
  return (
    <button
      type="button"
      className="button is-primary"
      aria-label={label}
      title={label}
      disabled={!onCreate}
      onClick={onCreate}
    >
      <FontAwesomeIcon icon={ICONS.ADD} /> <span>{label}</span>
    </button>
  );
}
