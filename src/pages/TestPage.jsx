import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Navigate, useParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestResult } from '../components/tests/TestResult.jsx';
import { TestRun } from '../components/tests/TestRun.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { TestStart } from '../components/tests/TestStart.jsx';
import { MIASNAKAN_ID } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';
import { findTest, TEST_LANGUAGE } from '../config/tests.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useTestSession } from '../hooks/useTestSession.js';
import { getTestDetails, getTestName } from '../i18n/getTestName.js';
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
  // The result is first shown in a window above the test.
  const [isJustFinished, setIsJustFinished] = useState(false);
  const name = getTestName(t, test);
  const start = () => save({ startedAt: Date.now(), finishedAt: null, marks: {}, notes: {} });
  const finish = (finished) => {
    setIsJustFinished(true);
    save(finished);
  };

  const isReady = data && session !== undefined;
  if (isReady && session && (!session.finishedAt || isJustFinished)) {
    return (
      <TestRun
        test={test}
        name={name}
        pages={data.pages}
        correctAnswers={data.answers}
        session={session}
        save={save}
        onFinish={finish}
        onShowDetails={() => setIsJustFinished(false)}
        listAddress={TESTS_ADDRESS}
      />
    );
  }
  return (
    <TestsFrame title={name} back={{ to: TESTS_ADDRESS }}>
      {!isReady && (
        <>
          <TestHead title={getTestDetails(t, test)} backTo={TESTS_ADDRESS} />
          <Notice isError={Boolean(error)}>{t(error ? 'tests.loadError' : 'app.loading')}</Notice>
        </>
      )}
      {isReady && !session && (
        <TestStart test={test} listAddress={TESTS_ADDRESS} onStart={start} />
      )}
      {isReady && session && (
        <TestResult
          test={test}
          pages={data.pages}
          answers={data.answers}
          session={session}
          listAddress={TESTS_ADDRESS}
          onRestart={start}
        />
      )}
    </TestsFrame>
  );
}
