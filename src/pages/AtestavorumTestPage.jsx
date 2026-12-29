import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Navigate, useParams } from 'react-router';
import { AtestavorumResult } from '../components/atestavorum/AtestavorumResult.jsx';
import { AtestavorumRun } from '../components/atestavorum/AtestavorumRun.jsx';
import { AtestavorumStart } from '../components/atestavorum/AtestavorumStart.jsx';
import { Notice } from '../components/Notice.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import {
  ATESTAVORUM,
  ATESTAVORUM_ID,
  findAtestavorumTest,
  getSessionId,
} from '../config/atestavorum.js';
import { ROUTES } from '../config/routes.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useTestSession } from '../hooks/useTestSession.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createSession, splitPages } from '../services/atestavorum.js';
import { atestavorumLoader } from '../storage/bank.js';

const TESTS_ADDRESS = generatePath(ROUTES.TESTS, { examId: ATESTAVORUM_ID });

export function AtestavorumTestPage() {
  const test = findAtestavorumTest(useParams().testId);
  if (!test) return <Navigate to={TESTS_ADDRESS} replace />;
  return (
    <LanguageScope language={ATESTAVORUM.LANGUAGE}>
      <Test key={test.id} test={test} />
    </LanguageScope>
  );
}

/** The rules, then the test, then its result. */
function Test({ test }) {
  const { t } = useTranslation();
  const { data, error } = useLoaded(atestavorumLoader, test.id);
  const { session, save } = useTestSession(getSessionId(test.id));
  // The result is first shown in a window above the test.
  const [isJustFinished, setIsJustFinished] = useState(false);
  const name = t('atestavorum.name', test);
  const start = () => save(createSession());
  const finish = (finished) => {
    setIsJustFinished(true);
    save(finished);
  };

  const isReady = data && session !== undefined;
  if (isReady && session) {
    const shared = {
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
        <AtestavorumStart name={name} listAddress={TESTS_ADDRESS} onStart={start} />
      ) : (
        <>
          <TestHead title={name} backTo={TESTS_ADDRESS} />
          <Notice isError={Boolean(error)}>{t(error ? 'tests.loadError' : 'app.loading')}</Notice>
        </>
      )}
    </TestsFrame>
  );
}
