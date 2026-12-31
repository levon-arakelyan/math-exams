import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { ATESTAVORUM_ID, getSessionId } from '../../config/atestavorum.js';
import { ROUTES } from '../../config/routes.js';
import { useLoaded } from '../../hooks/useLoaded.js';
import { useTestSession } from '../../hooks/useTestSession.js';
import { getPaperTiming } from '../../services/atestavorum-created.js';
import { scoreAtestavorum } from '../../services/atestavorum.js';
import { atestavorumLoader } from '../../storage/bank.js';
import { TestRow } from '../tests/TestRow.jsx';
import { DownloadAtestavorum } from './DownloadAtestavorum.jsx';

/** A test for teachers in a list, with its state and its PDF. `children` are more buttons after them. */
export function PaperLink({ test, name, children }) {
  const { session } = useTestSession(getSessionId(test.id));
  const { minutes, overtime } = getPaperTiming(test);
  return (
    <TestRow
      address={generatePath(ROUTES.TEST, { examId: ATESTAVORUM_ID, testId: test.id })}
      name={name}
      minutes={minutes}
      overtime={overtime}
      session={session}
      result={session && <PaperPoints test={test} answers={session.answers} />}
    >
      <DownloadAtestavorum test={test} />
      {children}
    </TestRow>
  );
}

/** They are known when the correct answers are loaded. */
export function PaperPoints({ test, answers }) {
  const { t } = useTranslation();
  const { data } = useLoaded(atestavorumLoader, test.id);
  if (!data) return null;
  const { points, max, isPassed } = scoreAtestavorum(data.pages, answers, data.answers);
  return (
    <span className={isPassed ? 'is-finished' : 'is-finished is-failed'}>
      {t('tests.state.finished', { points, max })}
    </span>
  );
}
