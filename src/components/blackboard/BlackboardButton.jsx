import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';

/** Opens and closes the blackboard. `board` is from useBlackboard. */
export function BlackboardButton({ board }) {
  const { t } = useTranslation();
  return (
    <button
      ref={board.buttonRef}
      type="button"
      className="button is-icon blackboard-button"
      aria-label={t('blackboard.title')}
      aria-pressed={board.isOpen}
      title={t('blackboard.title')}
      onClick={board.toggle}
    >
      <FontAwesomeIcon icon={ICONS.BLACKBOARD} />
      <span className="long-text">{t('blackboard.title')}</span>
    </button>
  );
}
