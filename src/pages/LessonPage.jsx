import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, Navigate, useParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { LanguageSwitch } from '../components/topics/LanguageSwitch.jsx';
import { LessonBody } from '../components/topics/LessonBody.jsx';
import { NeighborLinks } from '../components/topics/NeighborLinks.jsx';
import { findAnyExam } from '../config/all-exams.js';
import { ICONS } from '../config/icons.js';
import { ROUTES } from '../config/routes.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { getTopicName } from '../services/topic-structure.js';
import { TopicLanguage } from '../i18n/TopicLanguage.jsx';
import { findExamTopic, getLessonForExam } from '../services/topic-list.js';
import { lessonLoader } from '../storage/bank.js';
import { DefaultPage } from './DefaultPage.jsx';

export function LessonPage() {
  const { examId, topicId } = useParams();
  const exam = findAnyExam(examId);
  if (!exam) return <DefaultPage />;
  const topic = findExamTopic(exam, topicId);
  if (!topic) {
    return <Navigate to={generatePath(ROUTES.TOPICS, { examId })} replace />;
  }
  return (
    <TopicLanguage key={`${exam.id}/${topic.id}`} exam={exam}>
      <Lesson exam={exam} topic={topic} />
    </TopicLanguage>
  );
}

/** The parts of a lesson that the exam needs. */
function Lesson({ exam, topic }) {
  const { t, i18n } = useTranslation();
  const { data: lessons, error } = useLoaded(lessonLoader, i18n.language);
  const name = getTopicName(topic.id, i18n.language);

  return (
    <div className="layout is-lesson">
      <title>{`${name} | ${exam.name}`}</title>
      <main className="topics" lang={i18n.language}>
        <div className="topics-head">
          <Link className="text-link" to={generatePath(ROUTES.TOPICS, { examId: exam.id })}>
            <FontAwesomeIcon icon={ICONS.PREVIOUS} />
            {t('lesson.back')}
          </Link>
          {exam.hasLanguageChoice && <LanguageSwitch />}
        </div>
        <article className="lesson">
          <h2>{name}</h2>
          {lessons ? (
            <LessonBody lesson={getLessonForExam(lessons[topic.id], exam.id)} />
          ) : (
            <Notice isError={Boolean(error)}>{t(error ? 'lesson.loadError' : 'app.loading')}</Notice>
          )}
        </article>
        <NeighborLinks topic={topic} exam={exam} />
      </main>
    </div>
  );
}
