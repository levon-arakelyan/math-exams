import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, useParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { Practice } from '../components/practice/Practice.jsx';
import { findAnyExam } from '../config/all-exams.js';
import { ATESTAVORUM, ATESTAVORUM_ID } from '../config/atestavorum.js';
import { ICONS } from '../config/icons.js';
import { ROUTES } from '../config/routes.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { getTopicName } from '../services/topic-structure.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createPages, findPageIndex } from '../services/exercises.js';
import { isAboutTopic } from '../services/filters.js';
import { findExamTopic } from '../services/topic-list.js';
import { questionLoader } from '../storage/bank.js';
import { DefaultPage } from './DefaultPage.jsx';

export function AtestavorumTopicPage() {
  const topic = findExamTopic(findAnyExam(ATESTAVORUM_ID), useParams().topicId);
  if (!topic) return <DefaultPage />;
  return (
    <LanguageScope language={ATESTAVORUM.LANGUAGE}>
      <TopicPractice key={topic.id} topic={topic} />
    </LanguageScope>
  );
}

/** The questions of all tests for teachers about a topic, without a timer. */
function TopicPractice({ topic }) {
  const { t } = useTranslation();
  const { data: questions, error } = useLoaded(questionLoader, ATESTAVORUM.DATA_DIR);
  const [pageId, setPageId] = usePageState(`atestavorumTopic-${topic.id}`, null);
  const pages = useMemo(() => {
    const matches = questions?.filter((question) => isAboutTopic(question, topic, ATESTAVORUM_ID));
    // Only the matches: the other questions of an exercise can be about something else.
    return matches && createPages(matches, matches);
  }, [questions, topic]);
  const name = getTopicName(topic.id, ATESTAVORUM.LANGUAGE);
  const lessonAddress = generatePath(ROUTES.LESSON, {
    examId: ATESTAVORUM_ID,
    topicId: topic.id,
  });

  return (
    <div className="layout is-exam is-topic-practice">
      <title>{`${name} | ${ATESTAVORUM.NAME}`}</title>
      <div className="topic-practice-head">
        <h2>{name}</h2>
        <Link className="text-link" to={lessonAddress}>
          <FontAwesomeIcon icon={ICONS.PREVIOUS} />
          {t('atestavorum.openLesson')}
        </Link>
      </div>
      {pages ? (
        <Practice
          pages={pages}
          index={findPageIndex(pages, pageId)}
          isBankEmpty={false}
          onOpenPage={setPageId}
        />
      ) : (
        <main className="practice" lang={ATESTAVORUM.LANGUAGE}>
          <Notice isError={Boolean(error)}>{t(error ? 'app.loadError' : 'app.loading')}</Notice>
        </main>
      )}
    </div>
  );
}
