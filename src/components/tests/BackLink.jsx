import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ICONS } from '../../config/icons.js';

/** A button with an arrow, to the list of all tests or to the one that `label` tells */
export function BackLink({ to, label }) {
  const { t } = useTranslation();
  const name = label ?? t('tests.back');
  return (
    <Link className="button test-back" to={to} aria-label={name} title={name}>
      <FontAwesomeIcon icon={ICONS.STEP_BACK} />
    </Link>
  );
}
