import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { formatMoment } from '../components/students/formatMoment.js';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { ALL_EXAMS } from '../config/all-exams.js';
import { LANGUAGE } from '../config/constants.js';
import { ICONS } from '../config/icons.js';
import { ROUTES } from '../config/routes.js';
import { useRequest } from '../hooks/useRequest.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { loadStudents } from '../storage/students.js';
import { getAccount } from '../storage/vault.js';
import { DefaultPage } from './DefaultPage.jsx';

/** Only for teachers: all students, with how much they answered in each exam. */
export function StudentsPage() {
  if (!getAccount().isTeacher) return <DefaultPage />;
  return (
    <LanguageScope language={LANGUAGE.ARMENIAN}>
      <Students />
    </LanguageScope>
  );
}

function Students() {
  const { t } = useTranslation();
  const { data: students, error } = useRequest(loadStudents);
  return (
    <TestsFrame title={t('students.title')}>
      <TestHead title={t('students.title')} icon={ICONS.STUDENTS} />
      <div className="test-bank">
        {students?.length > 0 ? (
          <ul className="test-years student-list">
            {students.map((student) => (
              <StudentRow key={student.id} student={student} />
            ))}
          </ul>
        ) : (
          <Notice isError={Boolean(error)}>
            {t((error && 'students.loadError') || (students && 'students.empty') || 'app.loading')}
          </Notice>
        )}
      </div>
    </TestsFrame>
  );
}

function StudentRow({ student: { id, name, lastSeen, exams } }) {
  const { t } = useTranslation();
  const shown = ALL_EXAMS.filter((exam) => exams[exam.id]);
  return (
    <li>
      <Link to={generatePath(ROUTES.STUDENT, { studentId: id })}>
        <span className="student-name">
          <strong>{name}</strong>
          <span>{lastSeen ? t('students.lastSeen', { date: formatMoment(lastSeen) }) : t('students.neverSeen')}</span>
        </span>
        {shown.length === 0 && lastSeen && <span>{t('students.noAnswers')}</span>}
        {shown.map((exam) => {
          const { answered, correct } = exams[exam.id];
          const part = correct / answered;
          return (
            <span key={exam.id} className="student-exam">
              <span>
                <span lang={exam.language}>{exam.name}</span>
                <b>{t('students.percent', { percent: Math.round(part * 100) })}</b>
              </span>
              <span className="part-line" style={{ '--part': part }} />
              <span>{t('students.answered', { count: answered })}</span>
            </span>
          );
        })}
      </Link>
    </li>
  );
}
