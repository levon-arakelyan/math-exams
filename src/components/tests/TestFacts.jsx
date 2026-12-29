import { useTranslation } from 'react-i18next';
import { TEST_TIME } from '../../config/tests.js';

/** The time of a test and its most points, next to the instructions */
export function TestFacts({ max, minutes = TEST_TIME.MINUTES }) {
  const { t } = useTranslation();
  return (
    <dl>
      <div>
        <dt>{t('tests.facts.time')}</dt>
        <dd>{t('tests.facts.minutes', { minutes })}</dd>
      </div>
      <div>
        <dt>{t('tests.facts.points')}</dt>
        <dd>{t('tests.facts.max', { max })}</dd>
      </div>
    </dl>
  );
}
