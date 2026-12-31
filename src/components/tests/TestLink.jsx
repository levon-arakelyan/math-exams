import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { MIASNAKAN_ID } from '../../config/exams.js';
import { ROUTES } from '../../config/routes.js';
import { useLoaded } from '../../hooks/useLoaded.js';
import { useTestSession } from '../../hooks/useTestSession.js';
import { getTestMinutes } from '../../services/created-tests.js';
import { getFinalAnswers } from '../../services/test-blank.js';
import { scoreTest } from '../../services/test-score.js';
import { testLoader } from '../../storage/bank.js';
import { DownloadTest } from './DownloadTest.jsx';
import { formatScaled } from './formatScaled.js';
import { TestRow } from './TestRow.jsx';

/** A test in a list, with its state and its PDF. `children` are more buttons after them. */
export function TestLink({ test, name, children }) {
  const { session } = useTestSession(test.id);
  return (
    <TestRow
      address={generatePath(ROUTES.TEST, { examId: MIASNAKAN_ID, testId: test.id })}
      name={name}
      minutes={getTestMinutes(test)}
      session={session}
      result={session && <TestPoints test={test} marks={session.marks} />}
    >
      <DownloadTest test={test} />
      {children}
    </TestRow>
  );
}

/** They are known when the correct answers are loaded. */
export function TestPoints({ test, marks }) {
  const { t } = useTranslation();
  const { data } = useLoaded(testLoader, test.id);
  if (!data) return null;
  const { answers, blank } = data;
  const { scaled, scaledMax, isPassed } = scoreTest(blank, getFinalAnswers(blank, marks), answers);
  return (
    <span className={isPassed ? 'is-finished' : 'is-finished is-failed'}>
      {t('tests.state.finished', { points: formatScaled(scaled), max: scaledMax })}
    </span>
  );
}
