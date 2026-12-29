import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { DownloadAtestavorum } from '../components/atestavorum/DownloadAtestavorum.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestRow } from '../components/tests/TestRow.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import {
  ATESTAVORUM,
  ATESTAVORUM_ID,
  ATESTAVORUM_TESTS,
  getSessionId,
} from '../config/atestavorum.js';
import { ROUTES } from '../config/routes.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useTestSession } from '../hooks/useTestSession.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { scoreAtestavorum } from '../services/atestavorum.js';
import { atestavorumLoader } from '../storage/bank.js';

/** The list of the tests for the qualification of teachers. */
export function AtestavorumPage() {
  return (
    <LanguageScope language={ATESTAVORUM.LANGUAGE}>
      <Tests />
    </LanguageScope>
  );
}

function Tests() {
  const { t } = useTranslation();
  return (
    <TestsFrame title={t('atestavorum.title')}>
      <TestHead title={t('atestavorum.title')} />
      <section className="test-bank">
        <div className="test-bank-title">
          <h3>{t('atestavorum.listHint')}</h3>
        </div>
        <div className="test-years">
          <section className="test-year is-wide is-separate">
            <ul>
              {ATESTAVORUM_TESTS.map((test) => (
                <Test key={test.id} test={test} />
              ))}
            </ul>
          </section>
        </div>
      </section>
    </TestsFrame>
  );
}

function Test({ test }) {
  const { t } = useTranslation();
  const { session } = useTestSession(getSessionId(test.id));
  return (
    <TestRow
      address={generatePath(ROUTES.TEST, { examId: ATESTAVORUM_ID, testId: test.id })}
      name={t('tests.date', test)}
      overtime={ATESTAVORUM.OVERTIME}
      session={session}
      result={session && <Points test={test} answers={session.answers} />}
    >
      <DownloadAtestavorum test={test} />
    </TestRow>
  );
}

/** They are known when the correct answers are loaded. */
function Points({ test, answers }) {
  const { t } = useTranslation();
  const { data } = useLoaded(atestavorumLoader, test.id);
  if (!data) return null;
  const { points, max, isPassed } = scoreAtestavorum(answers, data.answers);
  return (
    <span className={isPassed ? 'is-finished' : 'is-finished is-failed'}>
      {t('tests.state.finished', { points, max })}
    </span>
  );
}
