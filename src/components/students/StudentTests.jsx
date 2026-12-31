import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ATESTAVORUM_ID } from '../../config/atestavorum.js';
import { findExam } from '../../config/exams.js';
import { TEST_TIME } from '../../config/tests.js';
import { getExamTestName } from '../../i18n/getExamTestName.js';
import { getPaperName } from '../../i18n/getPaperName.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import { getPaperTiming } from '../../services/atestavorum-created.js';
import { getTestMinutes } from '../../services/created-tests.js';
import { getModuleDuration } from '../../services/exam-tests.js';
import { hasModules } from '../../services/student-results.js';
import { PaperPoints } from '../atestavorum/PaperLink.jsx';
import { ModuleState } from '../exam-tests/ExamTestLink.jsx';
import { TestPoints } from '../tests/TestLink.jsx';
import { formatMoment } from './formatMoment.js';

/** The tests that the student started, with their points. `tests` are from getStartedTests. */
export function StudentTests({ exam, tests }) {
  const { t } = useTranslation();
  return (
    <section className="test-year is-wide">
      <h3>{t('students.tests')}</h3>
      <ul className="student-tests">
        {tests.map(({ test, session }) => (
          <li key={test.id}>
            <strong lang={exam.language}>{getName(t, exam, test)}</strong>
            <span>{formatMoment(session.startedAt)}</span>
            <Result exam={exam} test={test} session={session} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function getName(t, exam, test) {
  if (hasModules(exam)) return getExamTestName(t, exam, test);
  return exam.id === ATESTAVORUM_ID ? getPaperName(t, test) : getTestDetails(t, test);
}

/** When the time of the test, or of its open module, runs out */
function getEnd(exam, test, session) {
  if (hasModules(exam)) {
    const { startedAt, finishedAt } = session.modules.at(-1);
    return finishedAt ?? startedAt + getModuleDuration(exam.id, test.id, session.modules.length - 1);
  }
  if (exam.id === ATESTAVORUM_ID) {
    const { minutes, overtime } = getPaperTiming(test);
    return session.startedAt + (minutes + overtime) * TEST_TIME.MINUTE;
  }
  return session.startedAt + getTestMinutes(test) * TEST_TIME.MINUTE;
}

function Result({ exam, test, session }) {
  const { t } = useTranslation();
  const [now] = useState(() => Date.now());
  if (!session.finishedAt && now < getEnd(exam, test, session)) {
    return <span>{t('students.testRunning')}</span>;
  }
  // The points of the domains need the exam with them.
  if (hasModules(exam)) return <ModuleState exam={findExam(exam.id)} code={test.id} session={session} />;
  return exam.id === ATESTAVORUM_ID ? (
    <PaperPoints test={test} answers={session.answers} />
  ) : (
    <TestPoints test={test} marks={session.marks} />
  );
}
