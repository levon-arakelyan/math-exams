import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { MIASNAKAN_ID } from '../../config/exams.js';
import { ROUTES } from '../../config/routes.js';
import { TEST_TIME } from '../../config/tests.js';
import { useLoaded } from '../../hooks/useLoaded.js';
import { useTestSession } from '../../hooks/useTestSession.js';
import { getFinalAnswers } from '../../services/test-blank.js';
import { scoreTest } from '../../services/test-score.js';
import { testLoader } from '../../storage/bank.js';
import { DownloadTest } from './DownloadTest.jsx';
import { formatScaled } from './formatScaled.js';
import { Timer } from './Timer.jsx';

/** A test in a list, with its state and its PDF. `children` are more buttons after them. */
export function TestLink({ test, name, children }) {
  const { t } = useTranslation();
  const { session } = useTestSession(test.id);
  return (
    <li>
      <Link to={generatePath(ROUTES.TEST, { examId: MIASNAKAN_ID, testId: test.id })}>
        <strong>{name}</strong>
        {session === null && <span>{t('tests.state.new')}</span>}
        {session && <SessionState test={test} session={session} />}
      </Link>
      <DownloadTest test={test} />
      {children}
    </li>
  );
}

/** The time that is left, and then the points, which are known when the correct answers are loaded. */
function SessionState({ test, session: { startedAt, finishedAt, marks } }) {
  const { t } = useTranslation();
  const { data } = useLoaded(testLoader, test.id);
  const endsAt = startedAt + TEST_TIME.DURATION;
  const [isOver, setIsOver] = useState(() => Boolean(finishedAt) || Date.now() >= endsAt);
  if (!isOver) return <Timer endsAt={endsAt} onEnd={() => setIsOver(true)} hasIcon />;
  if (!data) return null;

  const { scaled, scaledMax, isPassed } = scoreTest(getFinalAnswers(marks), data.answers);
  return (
    <span className={isPassed ? 'is-finished' : 'is-finished is-failed'}>
      {t('tests.state.finished', { points: formatScaled(scaled), max: scaledMax })}
    </span>
  );
}
