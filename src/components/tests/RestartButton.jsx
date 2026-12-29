import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { RestartModal } from './RestartModal.jsx';

/** Starts a finished test again, but asks first. On phones only its picture is visible. */
export function RestartButton({ onRestart }) {
  const { t } = useTranslation();
  const [isAsking, setIsAsking] = useState(false);
  return (
    <>
      <button
        type="button"
        className="button test-restart"
        aria-label={t('tests.restart')}
        title={t('tests.restart')}
        onClick={() => setIsAsking(true)}
      >
        <FontAwesomeIcon icon={ICONS.RESTART} />
        <span className="long-text">{t('tests.restart')}</span>
      </button>
      {isAsking && <RestartModal onRestart={onRestart} onClose={() => setIsAsking(false)} />}
    </>
  );
}
