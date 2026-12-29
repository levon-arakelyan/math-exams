import { useTranslation } from 'react-i18next';

/** If the exam is passed */
export function Verdict({ isPassed }) {
  const { t } = useTranslation();
  return (
    <span className={isPassed ? 'exam-verdict' : 'exam-verdict is-failed'}>
      {t(isPassed ? 'tests.passed' : 'tests.failed')}
    </span>
  );
}
