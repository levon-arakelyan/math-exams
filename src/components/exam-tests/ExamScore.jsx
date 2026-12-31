import { useTranslation } from 'react-i18next';
import { ScoreParts } from '../tests/ScoreParts.jsx';
import { SpentTime } from '../tests/SpentTime.jsx';

/**
 * How many answers are correct, in the whole test and by domain. `score` is from scoreExamTest, and
 * `isEasier` tells which second module there was, or is null if the test doesn't adapt.
 */
export function ExamScore({ score, isEasier }) {
  const { t } = useTranslation();
  const { points, max, percent, spent, minutes, domains } = score;
  return (
    <section className="test-score" aria-label={t('tests.resultTitle')}>
      <p className="score-ring" style={{ '--part': points / max }}>
        <span>
          <strong>{percent}</strong>
          {t('examTests.percentUnit')}
        </span>
      </p>
      <dl>
        <div>
          <dt>{t('tests.correctCount')}</dt>
          <dd>
            {points} <small>{t('tests.ofMax', { max })}</small>
          </dd>
        </div>
        <SpentTime spent={spent} minutes={minutes} />
        {isEasier !== null && (
          <div>
            <dt>{t('examTests.secondModule')}</dt>
            <dd>{t(isEasier ? 'examTests.easier' : 'examTests.harder')}</dd>
          </div>
        )}
      </dl>
      <ScoreParts sections={domains} />
    </section>
  );
}
