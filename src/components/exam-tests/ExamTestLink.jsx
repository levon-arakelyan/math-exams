import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { getExamSessionId } from '../../config/exam-tests.js';
import { ROUTES } from '../../config/routes.js';
import { TEST_TIME } from '../../config/tests.js';
import { useExamTest } from '../../hooks/useExamTest.js';
import { useTestSession } from '../../hooks/useTestSession.js';
import { scoreExamTest, settleSession } from '../../services/exam-session.js';
import { getModuleDuration } from '../../services/exam-tests.js';
import { TestRow } from '../tests/TestRow.jsx';

/** A test in a list, with the time of its open module. `children` are the buttons after it. */
export function ExamTestLink({ exam, test, name, children }) {
  const { session } = useTestSession(getExamSessionId(exam.id, test.id));
  const module = session?.modules.at(-1);
  return (
    <TestRow
      address={generatePath(ROUTES.TEST, { examId: exam.id, testId: test.id })}
      name={name}
      minutes={
        session &&
        getModuleDuration(exam.id, test.id, session.modules.length - 1) / TEST_TIME.MINUTE
      }
      // For the row, an attempt is only its last module.
      session={session && module}
      result={session && <ModuleState exam={exam} code={test.id} session={session} />}
    >
      {children}
    </TestRow>
  );
}

/** The points, or that the next module waits. They are known when the questions are loaded. */
export function ModuleState({ exam, code, session }) {
  const { t } = useTranslation();
  const { test } = useExamTest(exam, code);
  // Only shown when the module is over, so the time doesn't change anything after that.
  const [now] = useState(() => Date.now());
  if (!test) return null;
  const settled = settleSession(exam.id, test, session, now);
  if (!settled.finishedAt) {
    return <span>{t('examTests.nextModule', { number: settled.modules.length + 1 })}</span>;
  }
  return (
    <span className="is-finished">
      {t('tests.state.finished', scoreExamTest(exam, test, settled))}
    </span>
  );
}
