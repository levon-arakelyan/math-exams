import { useTranslation } from 'react-i18next';
import { useParams, useSearchParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { formatMoment } from '../components/students/formatMoment.js';
import { StudentTests } from '../components/students/StudentTests.jsx';
import { StudentTopics } from '../components/students/StudentTopics.jsx';
import { FittedSwitch } from '../components/tests/FittedSwitch.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { ALL_EXAMS, findAnyExam } from '../config/all-exams.js';
import { LANGUAGE } from '../config/constants.js';
import { ROUTES } from '../config/routes.js';
import { STUDENT_EXAM_PARAMETER } from '../config/students.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useRequest } from '../hooks/useRequest.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { getStartedTests, getTopicResults } from '../services/student-results.js';
import { questionLoader } from '../storage/bank.js';
import { loadStudent } from '../storage/students.js';
import { getAccount } from '../storage/vault.js';
import { DefaultPage } from './DefaultPage.jsx';

/** Only for teachers: the tests of a student, and the topics with the mistakes in them. */
export function StudentPage() {
  if (!getAccount().isTeacher) return <DefaultPage />;
  return (
    <LanguageScope language={LANGUAGE.ARMENIAN}>
      <Student />
    </LanguageScope>
  );
}

function Student() {
  const { t } = useTranslation();
  const { data: student, error } = useRequest(loadStudent, useParams().studentId);
  const title = student?.name ?? t('students.title');
  return (
    <TestsFrame title={title} back={{ to: ROUTES.STUDENTS }}>
      <TestHead
        title={title}
        backTo={ROUTES.STUDENTS}
        note={
          student && (
            <p className="hint student-seen">
              {student.lastSeen
                ? t('students.lastSeen', { date: formatMoment(student.lastSeen) })
                : t('students.neverSeen')}
            </p>
          )
        }
      />
      <div className="test-bank">
        {student ? (
          <Exams records={student.records} />
        ) : (
          <Notice isError={Boolean(error) || student === null}>
            {t((error && 'students.loadError') || (student === null && 'students.missing') || 'app.loading')}
          </Notice>
        )}
      </div>
    </TestsFrame>
  );
}

/** One exam at a time. The chosen one is in the address. */
function Exams({ records }) {
  const { t } = useTranslation();
  const [parameters, setParameters] = useSearchParams();
  const exam = findAnyExam(parameters.get(STUDENT_EXAM_PARAMETER)) ?? ALL_EXAMS[0];
  return (
    <>
      <header>
        <FittedSwitch
          label={t('app.menu')}
          views={ALL_EXAMS.map(({ id, name }) => ({ id, name }))}
          value={exam.id}
          onChange={(id) => setParameters({ [STUDENT_EXAM_PARAMETER]: id }, { replace: true })}
        />
      </header>
      <ExamResults key={exam.id} exam={exam} records={records} />
    </>
  );
}

function ExamResults({ exam, records }) {
  const { t } = useTranslation();
  const { data: questions, error } = useLoaded(questionLoader, exam.dataDir);
  if (!questions) {
    return (
      <Notice isError={Boolean(error)}>{t(error ? 'app.loadError' : 'app.loading')}</Notice>
    );
  }
  const topics = getTopicResults(exam, questions, records);
  const tests = getStartedTests(exam, records);
  if (topics.length + tests.length === 0) return <Notice>{t('students.noAnswers')}</Notice>;
  return (
    <div className="test-years">
      {tests.length > 0 && <StudentTests exam={exam} tests={tests} />}
      {topics.length > 0 && <StudentTopics exam={exam} topics={topics} />}
    </div>
  );
}
