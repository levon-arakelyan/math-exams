import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useParams } from 'react-router';
import { AtestavorumResult } from '../components/atestavorum/AtestavorumResult.jsx';
import { AtestavorumRun } from '../components/atestavorum/AtestavorumRun.jsx';
import { AtestavorumStart } from '../components/atestavorum/AtestavorumStart.jsx';
import { Notice } from '../components/Notice.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { PAPERS_TAB_KEY } from '../config/atestavorum-created.js';
import {
  ATESTAVORUM,
  ATESTAVORUM_ID,
  findAtestavorumTest,
  getSessionId,
} from '../config/atestavorum.js';
import { TESTS_TAB } from '../config/created-tests.js';
import { ROUTES } from '../config/routes.js';
import { useCreatedTests } from '../hooks/useCreatedTests.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { useTestSession } from '../hooks/useTestSession.js';
import { getPaperName } from '../i18n/getPaperName.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { getPaperTiming } from '../services/atestavorum-created.js';
import { createSession, splitPages } from '../services/atestavorum.js';
import { atestavorumLoader } from '../storage/bank.js';
import { createdPapers } from '../storage/created-tests.js';

const TESTS_ADDRESS = generatePath(ROUTES.TESTS, { examId: ATESTAVORUM_ID });

export function AtestavorumTestPage() {
  const { testId } = useParams();
  const test = findAtestavorumTest(testId);
  return (
    <LanguageScope language={ATESTAVORUM.LANGUAGE}>
      {test ? <Test key={testId} test={test} /> : <CreatedTest key={testId} code={testId} />}
    </LanguageScope>
  );
}

/** A test made from the question bank. If this browser doesn't have it yet, it is added to the list. */
function CreatedTest({ code }) {
  const { t } = useTranslation();
  const { data, error } = useLoaded(atestavorumLoader, code);
  const test = useCreatedTests(createdPapers)?.find(({ id }) => id === code);
  const [, setTab] = usePageState(PAPERS_TAB_KEY);

  const add = useEffectEvent(() => {
    // The way back leads to the list that has it.
    setTab(TESTS_TAB.CREATED);
    createdPapers.add(code);
  });
  const exists = Boolean(data);
  useEffect(() => {
    if (exists) add();
  }, [exists]);

  if (test && data) return <Test test={test} />;
  const failure =
    (data === null && 'tests.created.missing') || (error && 'tests.loadError') || null;
  const title = t('atestavorum.title');
  return (
    <TestsFrame title={title} back={{ to: TESTS_ADDRESS }}>
      <TestHead title={title} backTo={TESTS_ADDRESS} />
      <Notice isError={failure !== null}>{t(failure ?? 'app.loading')}</Notice>
    </TestsFrame>
  );
}

/** The rules, then the test, then its result. */
function Test({ test }) {
  const { t } = useTranslation();
  const { data, error } = useLoaded(atestavorumLoader, test.id);
  const { session, save } = useTestSession(getSessionId(test.id));
  // The result is first shown in a window above the test.
  const [isJustFinished, setIsJustFinished] = useState(false);
  const name = getPaperName(t, test);
  const timing = getPaperTiming(test);
  const start = () => save(createSession());
  const finish = (finished) => {
    setIsJustFinished(true);
    save(finished);
  };

  const isReady = data && session !== undefined;
  if (isReady && session) {
    const shared = {
      timing,
      name,
      pages: splitPages(data.pages),
      correctAnswers: data.answers,
      session,
      listAddress: TESTS_ADDRESS,
    };
    if (session.finishedAt && !isJustFinished) {
      return <AtestavorumResult {...shared} onRestart={start} />;
    }
    return (
      <AtestavorumRun
        {...shared}
        test={test}
        save={save}
        onFinish={finish}
        onShowDetails={() => setIsJustFinished(false)}
      />
    );
  }
  return (
    <TestsFrame title={name} back={{ to: TESTS_ADDRESS }}>
      {isReady ? (
        <AtestavorumStart
          name={name}
          timing={timing}
          listAddress={TESTS_ADDRESS}
          onStart={start}
        />
      ) : (
        <>
          <TestHead title={name} backTo={TESTS_ADDRESS} />
          <Notice isError={Boolean(error)}>{t(error ? 'tests.loadError' : 'app.loading')}</Notice>
        </>
      )}
    </TestsFrame>
  );
}
