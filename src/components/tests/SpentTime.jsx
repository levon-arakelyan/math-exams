import { useTranslation } from 'react-i18next';
import { TEST_TIME } from '../../config/tests.js';

/** How much of the whole time a test took, as a part of the list in a result */
export function SpentTime({ spent }) {
  const { t } = useTranslation();
  return (
    <div>
      <dt>{t('tests.spent')}</dt>
      <dd>
        {Math.ceil(spent / TEST_TIME.MINUTE)}{' '}
        <small>{t('tests.ofMinutes', { minutes: TEST_TIME.MINUTES })}</small>
      </dd>
    </div>
  );
}
