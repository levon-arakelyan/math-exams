import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, Navigate, useParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { TestResult } from '../components/tests/TestResult.jsx';
import { TestRun } from '../components/tests/TestRun.jsx';
import { TestStart } from '../components/tests/TestStart.jsx';
import { MIASNAKAN_ID } from '../config/exams.js';
import { ICONS } from '../config/icons.js';
import { ROUTES } from '../config/routes.js';
import { findTest, TEST_LANGUAGE } from '../config/tests.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useTestSession } from '../hooks/useTestSession.js';
import { getTestName } from '../i18n/getTestName.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { testLoader } from '../storage/bank.js';

const TESTS_ADDRESS = generatePath(ROUTES.TESTS, { examId: MIASNAKAN_ID });

export function TestPage() {
  const test = findTest(useParams().testId);
  if (!test) return <Navigate to={TESTS_ADDRESS} replace />;
  return (
    <LanguageScope language={TEST_LANGUAGE}>
      <Test key={test.id} test={test} />
    </LanguageScope>
  );
}

/** The instructions, then the exam, then its result. */
function Test({ test }) {
  const { t } = useTranslation();
  const { data, error } = useLoaded(testLoader, test.id);
  const { session, save } = useTestSession(test.id);
  const name = getTestName(t, test);
  const start = () => save({ startedAt: Date.now(), finishedAt: null, marks: {}, notes: {} });

  const isReady = data && session !== undefined;
  if (isReady && session && !session.finishedAt) {
    return <TestRun test={test} name={name} pages={data.pages} session={session} save={save} />;
  }
  return (
    <main className="layout is-test" lang={TEST_LANGUAGE}>
      <title>{name}</title>
      <Link className="text-link" to={TESTS_ADDRESS}>
        <FontAwesomeIcon icon={ICONS.PREVIOUS} />
        {t('tests.back')}
      </Link>
      {!isReady && (
        <Notice isError={Boolean(error)}>{t(error ? 'tests.loadError' : 'app.loading')}</Notice>
      )}
      {isReady && !session && <TestStart test={test} name={name} onStart={start} />}
      {isReady && session && (
        <TestResult
          name={name}
          pages={data.pages}
          answers={data.answers}
          session={session}
          onRestart={start}
        />
      )}
    </main>
  );
}
