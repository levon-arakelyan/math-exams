import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestResult } from '../components/tests/TestResult.jsx';
import { TestRun } from '../components/tests/TestRun.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { TestStart } from '../components/tests/TestStart.jsx';
import { TESTS_TAB, TESTS_TAB_KEY } from '../config/created-tests.js';
import { MIASNAKAN_ID } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';
import { findTest, TEST_LANGUAGE } from '../config/tests.js';
import { useCreatedTests } from '../hooks/useCreatedTests.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { useTestSession } from '../hooks/useTestSession.js';
import { getTestDetails, getTestName } from '../i18n/getTestName.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { testLoader } from '../storage/bank.js';
import { addCreatedTest } from '../storage/created-tests.js';

const TESTS_ADDRESS = generatePath(ROUTES.TESTS, { examId: MIASNAKAN_ID });

export function TestPage() {
  const { testId } = useParams();
  const test = findTest(testId);
  return (
    <LanguageScope language={TEST_LANGUAGE}>
      {test ? <Test key={testId} test={test} /> : <CreatedTest key={testId} code={testId} />}
    </LanguageScope>
  );
}

/** A test made from the books. If this browser doesn't have it yet, it is added to the list. */
function CreatedTest({ code }) {
  const { t } = useTranslation();
  const { data, error } = useLoaded(testLoader, code);
  const test = useCreatedTests()?.find(({ id }) => id === code);
  const [, setTab] = usePageState(TESTS_TAB_KEY);

  const add = useEffectEvent(() => {
    // The way back leads to the list that has it.
    setTab(TESTS_TAB.CREATED);
    addCreatedTest(code);
  });
  const exists = Boolean(data);
  useEffect(() => {
    if (exists) add();
  }, [exists]);

  if (test && data) return <Test test={test} />;
  const failure =
    (data === null && 'tests.created.missing') || (error && 'tests.loadError') || null;
  return (
    <TestsFrame title={t('tests.title')} back={{ to: TESTS_ADDRESS }}>
      <TestHead title={t('tests.title')} backTo={TESTS_ADDRESS} />
      <Notice isError={failure !== null}>{t(failure ?? 'app.loading')}</Notice>
    </TestsFrame>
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
        blank={data.blank}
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
        <TestStart test={test} blank={data.blank} listAddress={TESTS_ADDRESS} onStart={start} />
      )}
      {isReady && session && (
        <TestResult
          test={test}
          pages={data.pages}
          blank={data.blank}
          answers={data.answers}
          session={session}
          listAddress={TESTS_ADDRESS}
          onRestart={start}
        />
      )}
    </TestsFrame>
  );
}
