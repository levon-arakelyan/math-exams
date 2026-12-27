import '../../styles/admin.css';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Navigate, NavLink, useMatch, useParams } from 'react-router';
import { AdminBar } from '../../components/admin/AdminBar.jsx';
import { AdminGate } from '../../components/admin/AdminGate.jsx';
import { LessonEditor } from '../../components/admin/LessonEditor.jsx';
import { QuestionsEditor } from '../../components/admin/QuestionsEditor.jsx';
import { StructureEditor } from '../../components/admin/StructureEditor.jsx';
import { ALL_EXAMS, findAnyExam } from '../../config/all-exams.js';
import { SITE_LANGUAGE } from '../../config/constants.js';
import { ROUTES } from '../../config/routes.js';
import { useAdmin } from '../../hooks/useAdmin.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { LanguageScope } from '../../i18n/LanguageScope.jsx';

/** Admins edit the topics, lessons and tags of questions here, and publish them to GitHub. */
export default function AdminPage() {
  const isOpen = useAdmin() !== null;
  return (
    <LanguageScope language={SITE_LANGUAGE}>
      <div className="layout is-topics" lang={SITE_LANGUAGE}>{isOpen ? <Editor /> : <AdminGate />}</div>
    </LanguageScope>
  );
}

function Editor() {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { adminExamId, topicId } = useParams();
  const isQuestions = useMatch(ROUTES.ADMIN_QUESTIONS) !== null;
  const exam = findAnyExam(adminExamId);
  const [isBusy, setIsBusy] = useState(false);
  if (!exam) return <Navigate to={generatePath(ROUTES.ADMIN_EXAM, { adminExamId: ALL_EXAMS[0].id })} replace />;

  return (
    <main className="topics">
      <title>{`${t('title')} | ${exam.name}`}</title>
      {/* What is being published must not change meanwhile. */}
      <div className="topics" inert={isBusy}>
        <div className="topics-head">
          <h2>{t('title')}</h2>
          <nav className="admin-tabs" aria-label={t('exams')}>
            {ALL_EXAMS.map(({ id, name }) => (
              <NavLink key={id} to={generatePath(ROUTES.ADMIN_EXAM, { adminExamId: id })}>
                {name}
              </NavLink>
            ))}
          </nav>
        </div>
        {topicId ? (
          <LessonEditor key={`${exam.id}/${topicId}`} exam={exam} topicId={topicId} />
        ) : (
          <>
            <nav className="admin-tabs">
              <NavLink end to={generatePath(ROUTES.ADMIN_EXAM, { adminExamId: exam.id })}>
                {t('sections.topics')}
              </NavLink>
              <NavLink to={generatePath(ROUTES.ADMIN_QUESTIONS, { adminExamId: exam.id })}>
                {t('sections.questions')}
              </NavLink>
            </nav>
            {isQuestions ? (
              <QuestionsEditor key={exam.id} exam={exam} />
            ) : (
              <StructureEditor key={exam.id} exam={exam} />
            )}
          </>
        )}
      </div>
      <AdminBar isBusy={isBusy} onBusy={setIsBusy} />
    </main>
  );
}
