import { useTranslation } from 'react-i18next';
import { TEST_TIME } from '../../config/tests.js';
import { Notice } from '../Notice.jsx';
import { SpentTime } from '../tests/SpentTime.jsx';

/** The points and the percent. `score` is from scoreAtestavorum, and `spent` is the time. */
export function AtestavorumScore({ score: { points, max, percent }, spent }) {
  const { t } = useTranslation();
  return (
    <>
      {spent >= TEST_TIME.DURATION && <Notice>{t('atestavorum.timeOver')}</Notice>}
      <section className="test-score" aria-label={t('tests.resultTitle')}>
        <p className="score-ring" style={{ '--part': points / max }}>
          <span>
            <strong>{percent}</strong>
            {t('atestavorum.percentUnit')}
          </span>
        </p>
        <dl>
          <div>
            <dt>{t('atestavorum.earnedPoints')}</dt>
            <dd>
              {points} <small>{t('tests.ofMax', { max })}</small>
            </dd>
          </div>
          <SpentTime spent={spent} />
        </dl>
      </section>
    </>
  );
}
