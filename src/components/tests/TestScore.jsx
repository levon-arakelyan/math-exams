import { useTranslation } from 'react-i18next';
import { TEST_TIME } from '../../config/tests.js';
import { Notice } from '../Notice.jsx';
import { formatScaled } from './formatScaled.js';

/** The points of the whole test and of its parts. `score` is from scoreTest, `spent` the time. */
export function TestScore({ score, spent }) {
  const { t } = useTranslation();
  const { sections, points, max, correctCount, answerCount, scaled, isPassed } = score;
  return (
    <>
      {spent >= TEST_TIME.DURATION && <Notice>{t('tests.timeOver')}</Notice>}
      <section className="test-score" aria-label={t('tests.resultTitle')}>
        <p
          className={isPassed ? 'score-ring' : 'score-ring is-failed'}
          style={{ '--part': points / max }}
          title={t('tests.scaled')}
        >
          <span>
            <strong>{formatScaled(scaled)}</strong>
            {t('tests.scaledUnit')}
          </span>
        </p>
        <dl>
          <div>
            <dt>{t('tests.correctCount')}</dt>
            <dd>
              {correctCount} <small>{t('tests.ofMax', { max: answerCount })}</small>
            </dd>
          </div>
          <div>
            <dt>{t('tests.spent')}</dt>
            <dd>
              {Math.ceil(spent / TEST_TIME.MINUTE)}{' '}
              <small>{t('tests.ofMinutes', { minutes: TEST_TIME.MINUTES })}</small>
            </dd>
          </div>
        </dl>
        <ul>
          {sections.map((section) => (
            <li key={section.id}>
              <span>
                <b>{t(`tests.levels.${section.level}`)}</b> {t(`tests.types.${section.type}`)}{' '}
                <small>{[...new Set([section.from, section.to])].join('–')}</small>
              </span>
              <b>{t('tests.points', section)}</b>
              <span className="part-line" style={{ '--part': section.points / section.max }} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
