import { useTranslation } from 'react-i18next';
import { SELECTION } from '../../config/created-tests.js';

/** Says how many questions a test can have, once other exercises don't fit in it. */
export function LimitWarning({ isAtLimit }) {
  const { t } = useTranslation();
  return (
    <p className="new-test-limit" role="status">
      {isAtLimit && t('newTest.testIsFull', { max: SELECTION.MAX_POINTS })}
    </p>
  );
}
