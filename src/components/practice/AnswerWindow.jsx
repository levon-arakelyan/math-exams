import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';

/** The questions next to their condition. ExerciseParts puts them here. */
export function AnswerWindow({ answerWindow, className = '' }) {
  const { t } = useTranslation();
  return (
    <section className={`answer-window ${className}`} aria-label={t('answerWindow.title')}>
      <header>
        <h2>{t('answerWindow.title')}</h2>
        <CloseButton onClose={answerWindow.close} />
      </header>
      <div ref={answerWindow.setHost} className="exercise-scroll" />
    </section>
  );
}

export function CloseButton({ onClose }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      className="answer-window-button"
      aria-label={t('answerWindow.close')}
      title={t('answerWindow.close')}
      onClick={onClose}
    >
      <FontAwesomeIcon icon={ICONS.REMOVE} />
    </button>
  );
}
