import { useTranslation } from 'react-i18next';
import { getAnsweredKey, isCorrection, isMarkValid } from '../../services/test-blank.js';
import { formatAnswer } from './formatAnswer.js';

/** Asks about the last changed mark. The form around it confirms the mark when it is submitted. */
export function ConfirmBar({ marks, drafting: { drafts, activeKey, remove } }) {
  const { t } = useTranslation();
  const mark = drafts[activeKey];
  const isValid = isMarkValid(activeKey, mark, marks);
  const isCorrecting = isCorrection(activeKey);
  return (
    <div className="blank-confirm">
      <p role="status">
        {isValid && (
          <strong>
            {t(isCorrecting ? 'tests.draftCorrection' : 'tests.draft', {
              key: getAnsweredKey(activeKey, mark),
              answer: formatAnswer(t, isCorrecting ? mark.value : mark),
            })}
          </strong>
        )}
        <span className="hint">{t(isValid ? 'tests.confirmHint' : 'tests.correctionHint')}</span>
      </p>
      <button type="button" className="button" onClick={() => remove(activeKey)}>
        {t('tests.cancel')}
      </button>
      <button type="submit" className="button is-primary" disabled={!isValid}>
        {t('tests.confirm')}
      </button>
    </div>
  );
}
