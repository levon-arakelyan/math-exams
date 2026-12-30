import { useTranslation } from 'react-i18next';
import { getMaxTime } from '../../services/atestavorum.js';
import { Notice } from '../Notice.jsx';
import { ScoreParts } from '../tests/ScoreParts.jsx';
import { SpentTime } from '../tests/SpentTime.jsx';

/**
 * The points of the whole test and of its parts, and the percent. `score` is from scoreAtestavorum,
 * `spent` is the time, and `timing` is that of the test.
 */
export function AtestavorumScore({ score, spent, timing }) {
  const { t } = useTranslation();
  const { sections, points, max, percent, isPassed } = score;
  return (
    <>
      {spent >= getMaxTime(timing) && <Notice>{t('atestavorum.timeOver')}</Notice>}
      <section className="test-score" aria-label={t('tests.resultTitle')}>
        <p
          className={isPassed ? 'score-ring' : 'score-ring is-failed'}
          style={{ '--part': points / max }}
        >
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
          <SpentTime spent={spent} minutes={timing.minutes} />
        </dl>
        <ScoreParts sections={sections} />
      </section>
    </>
  );
}
