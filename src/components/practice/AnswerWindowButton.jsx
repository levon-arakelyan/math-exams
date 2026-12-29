import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';

/**
 * Shows the questions apart from their condition, or together again. It is on the top edge of
 * ExercisePager.
 */
export function AnswerWindowButton({ answerWindow: { isAvailable, isActive, toggle } }) {
  const { t } = useTranslation();
  if (!isAvailable) return null;
  return (
    <button type="button" className="answers-button" onClick={toggle}>
      <FontAwesomeIcon icon={ICONS.ANSWERS} />
      {t(isActive ? 'answerWindow.join' : 'answerWindow.open')}
    </button>
  );
}
