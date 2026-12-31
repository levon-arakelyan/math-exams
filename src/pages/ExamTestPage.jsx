import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useParams } from 'react-router';
import { ExamTestBreak } from '../components/exam-tests/ExamTestBreak.jsx';
import { ExamTestResult } from '../components/exam-tests/ExamTestResult.jsx';
import { ExamTestRun } from '../components/exam-tests/ExamTestRun.jsx';
import { ExamTestStart } from '../components/exam-tests/ExamTestStart.jsx';
import { Notice } from '../components/Notice.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { findExam } from '../config/exams.js';
import { getExamSessionId } from '../config/exam-tests.js';
import { ROUTES } from '../config/routes.js';
import { useCreatedTests } from '../hooks/useCreatedTests.js';
import { useExamTest } from '../hooks/useExamTest.js';
import { useTestSession } from '../hooks/useTestSession.js';
import { getExamTestName } from '../i18n/getExamTestName.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import {
  createExamSession,
  finishModule,
  isBetweenModules,
  startNextModule,
} from '../services/exam-session.js';
import { examTestLists } from '../storage/created-tests.js';

/** A test of SAT or ACT. If this browser doesn't have it yet, it is added to the list. */
export function ExamTestPage() {
  const { examId, testId } = useParams();
  const exam = findExam(examId);
  return (
    <LanguageScope language={exam.language}>
      <SharedTest key={`${examId}/${testId}`} exam={exam} code={testId} />
    </LanguageScope>
  );
}

function SharedTest({ exam, code }) {
  const { t } = useTranslation();
  const { test, error } = useExamTest(exam, code);
  const list = examTestLists[exam.id];
  const item = useCreatedTests(list)?.find(({ id }) => id === code);
  const add = useEffectEvent(() => list.add(code));
  const exists = Boolean(test);
  useEffect(() => {
    if (exists) add();
  }, [exists]);

  if (test && item) return <Test exam={exam} item={item} test={test} />;
  const failure = (test === null && 'tests.created.missing') || (error && 'tests.loadError');
  const title = t('examTests.title', { exam: exam.printTitle });
  const address = generatePath(ROUTES.TESTS, { examId: exam.id });
  return (
    <TestsFrame title={title} back={{ to: address }} language={exam.language}>
      <TestHead title={title} backTo={address} />
      <Notice isError={Boolean(failure)}>{t(failure || 'app.loading')}</Notice>
    </TestsFrame>
  );
}

/** What to know, then the modules with a page between them, then the result. */
function Test({ exam, item, test }) {
  const { t } = useTranslation();
  const { session, save } = useTestSession(getExamSessionId(exam.id, item.id));
  // The result is first shown in a window above the test.
  const [isJustFinished, setIsJustFinished] = useState(false);
  const shared = {
    exam,
    test,
    session,
    name: getExamTestName(t, exam, item),
    listAddress: generatePath(ROUTES.TESTS, { examId: exam.id }),
  };
  const start = () => save(createExamSession());

  if (!session) return <ExamTestStart {...shared} onStart={session === null ? start : null} />;
  if (session.finishedAt && !isJustFinished) {
    return <ExamTestResult {...shared} onRestart={start} />;
  }
  if (isBetweenModules(session)) {
    return <ExamTestBreak {...shared} onContinue={() => save(startNextModule(session))} />;
  }
  return (
    <ExamTestRun
      // The next module begins with its first question.
      key={`${session.startedAt}-${session.modules.length}`}
      {...shared}
      testId={item.id}
      save={save}
      onFinish={() => {
        const next = finishModule(exam.id, test, session);
        setIsJustFinished(Boolean(next.finishedAt));
        save(next);
      }}
      onShowDetails={() => setIsJustFinished(false)}
    />
  );
}
