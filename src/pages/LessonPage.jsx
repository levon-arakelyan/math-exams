import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { ExamBadges } from '../components/topics/ExamBadges.jsx';
import { LanguageSwitch } from '../components/topics/LanguageSwitch.jsx';
import { LessonBody } from '../components/topics/LessonBody.jsx';
import { LessonSection } from '../components/topics/LessonSection.jsx';
import { NeighborLinks } from '../components/topics/NeighborLinks.jsx';
import { PracticeLink } from '../components/topics/PracticeLink.jsx';
import { EXAMS } from '../config/exams.js';
import { ICONS } from '../config/icons.js';
import { ROUTES } from '../config/routes.js';
import { findTopic } from '../config/topics.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { getTopicName } from '../i18n/index.js';
import { isInExam } from '../services/topic-list.js';
import { lessonLoader } from '../storage/bank.js';

export function LessonPage() {
  const topic = findTopic(useParams().topicId);
  return topic ? <Lesson key={topic.id} topic={topic} /> : <Navigate to={ROUTES.TOPICS} replace />;
}

function Lesson({ topic }) {
  const { t, i18n } = useTranslation();
  const { data: lessons, error } = useLoaded(lessonLoader, i18n.language);
  const name = getTopicName(topic.id, i18n.language);
  const exams = EXAMS.filter(({ id }) => isInExam(topic, id));

  return (
    <div className="layout is-lesson">
      <title>{name}</title>
      <main className="topics" lang={i18n.language}>
        <div className="topics-head">
          <Link className="text-link" to={ROUTES.TOPICS}>
            <FontAwesomeIcon icon={ICONS.PREVIOUS} />
            {t('lesson.back')}
          </Link>
          <LanguageSwitch />
        </div>
        <article className="lesson">
          <header className="lesson-head">
            <h2>{name}</h2>
            <ExamBadges exams={exams} />
          </header>
          {lessons ? (
            <LessonBody lesson={lessons[topic.id]} />
          ) : (
            <Notice isError={Boolean(error)}>{t(error ? 'lesson.loadError' : 'app.loading')}</Notice>
          )}
          <LessonSection title={t('lesson.practice')}>
            <div className="practice-links">
              {exams.map((exam) => (
                <PracticeLink key={exam.id} topic={topic} exam={exam} />
              ))}
            </div>
          </LessonSection>
        </article>
        <NeighborLinks topic={topic} />
      </main>
    </div>
  );
}
