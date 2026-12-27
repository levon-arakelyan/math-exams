import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ICONS } from '../../config/icons.js';
import { TEST_TIME } from '../../config/tests.js';
import { useLoaded } from '../../hooks/useLoaded.js';
import { getTimeSpent, scoreAtestavorum } from '../../services/atestavorum.js';
import { atestavorumLoader } from '../../storage/bank.js';
import { RestartModal } from '../tests/RestartModal.jsx';

/** A finished test in the list. The points are known only when the correct answers are loaded. */
export function ResultCard({ test, session, address, onRestart }) {
  const { t } = useTranslation();
  const { data } = useLoaded(atestavorumLoader, test.id);
  const [isRestarting, setIsRestarting] = useState(false);
  const score = data && scoreAtestavorum(session.answers, data.answers);
  const minutes = Math.ceil(getTimeSpent(session) / TEST_TIME.MINUTE);

  return (
    <article className="result-card">
      <header className="result-card-head">
        <h3>{t('atestavorum.name', test)}</h3>
        <span className="result-card-badge">{t('atestavorum.finished')}</span>
      </header>
      <dl className="result-card-score">
        <div>
          <dt>{t('atestavorum.earnedPoints')}</dt>
          <dd>
            <strong>{score?.points ?? t('atestavorum.noScore')}</strong>
            {score && ` / ${score.max}`}
          </dd>
        </div>
        <div>
          <dt>{t('atestavorum.earnedPercent')}</dt>
          <dd>
            <strong>
              {score?.percent ?? t('atestavorum.noScore')}
              {score && <small>%</small>}
            </strong>
          </dd>
        </div>
      </dl>
      <p className="hint">{t('tests.timeSpent', { minutes })}</p>
      <div className="result-card-buttons">
        <Link className="button is-primary" to={address}>
          {t('atestavorum.showAnswers')}
          <FontAwesomeIcon icon={ICONS.STEP_FORWARD} />
        </Link>
        <button type="button" className="button" onClick={() => setIsRestarting(true)}>
          {t('tests.restart')}
        </button>
      </div>
      {isRestarting && (
        <RestartModal onRestart={onRestart} onClose={() => setIsRestarting(false)} />
      )}
    </article>
  );
}
