import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';

/** Adds exercises to a new test, or removes one that `isAdded`. On phones it has only its icon. */
export function AddButton({ isAdded = false, type = 'button', title, ...props }) {
  const { t } = useTranslation();
  const label = t(isAdded ? 'newTest.remove' : 'newTest.add');
  return (
    <button
      type={type}
      className={isAdded ? 'button new-test-add' : 'button is-primary new-test-add'}
      aria-label={label}
      title={title ?? label}
      {...props}
    >
      <FontAwesomeIcon icon={isAdded ? ICONS.REMOVE : ICONS.ADD} /> <span>{label}</span>
    </button>
  );
}
