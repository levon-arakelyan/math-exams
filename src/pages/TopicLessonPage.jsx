import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Navigate, useParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { BackLink } from '../components/tests/BackLink.jsx';
import { LessonBody } from '../components/topics/LessonBody.jsx';
import { LessonPager } from '../components/topics/LessonPager.jsx';
import { LessonTabs } from '../components/topics/LessonTabs.jsx';
import { TopicQuestionsLink } from '../components/topics/TopicQuestionsLink.jsx';
import { TopicsFrame, TopicsHead } from '../components/topics/TopicsFrame.jsx';
import { TopicTree } from '../components/topics/TopicTree.jsx';
import { findAnyExam } from '../config/all-exams.js';
import { NARROW_SCREEN, PHONE_SCREEN, TOPICS_PANEL_ID } from '../config/constants.js';
import { ROUTES } from '../config/routes.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { usePanel } from '../hooks/usePanel.js';
import { useScrollSpy } from '../hooks/useScrollSpy.js';
import { useTopicCounts } from '../hooks/useTopicCounts.js';
import { TopicLanguage } from '../i18n/TopicLanguage.jsx';
import {
  findExamTopic,
  getExamTopics,
  getLessonForExam,
  getLessonParts,
  groupTopics,
} from '../services/topic-list.js';
import { getTopicName, getTopicSummary } from '../services/topic-structure.js';
import { lessonLoader } from '../storage/bank.js';
import { DefaultPage } from './DefaultPage.jsx';

/** A lesson. The list of the topics is in TopicTreePage.jsx. */
export function TopicLessonPage() {
  const { examId, topicId } = useParams();
  const exam = findAnyExam(examId);
  if (!exam) return <DefaultPage />;
  const topic = findExamTopic(exam, topicId);
  if (!topic) return <Navigate to={generatePath(ROUTES.TOPICS, { examId })} replace />;
  return (
    <TopicLanguage exam={exam}>
      <LessonFrame key={exam.id} exam={exam} topic={topic} />
    </TopicLanguage>
  );
}

/** The panel stays as it is while other lessons are opened. */
function LessonFrame({ exam, topic }) {
  const { t, i18n } = useTranslation();
  const back = { to: generatePath(ROUTES.TOPICS, { examId: exam.id }), label: t('lesson.back') };
  const panel = usePanel(TOPICS_PANEL_ID, !useMediaQuery(NARROW_SCREEN));
  const counts = useTopicCounts(exam);
  // The category of the lesson is open and the others are closed, except where that was changed.
  const [toggled, setToggled] = useState({});
  const isOpen = (category) => toggled[category] ?? category === topic.category;

  const groups = groupTopics(exam, getExamTopics(exam));
  const tree = (
    <TopicTree
      exam={exam}
      groups={groups}
      category={topic.category}
      onChoose={(category) => setToggled({ ...toggled, [category]: !isOpen(category) })}
      topicId={topic.id}
      openCategories={groups.map(({ category }) => category).filter(isOpen)}
      onOpenTopic={panel.uncoverPage}
    />
  );
  return (
    <TopicsFrame
      exam={exam}
      title={`${getTopicName(topic.id, i18n.language)} | ${exam.name}`}
      back={back}
      panel={panel}
      tree={tree}
    >
      <Lesson key={topic.id} exam={exam} topic={topic} panel={panel} back={back} count={counts?.[topic.id]} />
      <LessonPager exam={exam} topic={topic} />
    </TopicsFrame>
  );
}

function Lesson({ exam, topic, panel, back, count }) {
  const { t, i18n } = useTranslation();
  const { data: lessons, error } = useLoaded(lessonLoader, i18n.language);
  const lesson = lessons && getLessonForExam(lessons[topic.id], exam.id);
  const parts = lesson ? getLessonParts(lesson) : [];
  const scrollRef = useRef(null);
  const { currentId, openPart } = useScrollSpy(scrollRef, parts);
  // On phones there is no room next to the title: the way back is in the header of the site, and the
  // link scrolls with the lesson.
  const isPhone = useMediaQuery(PHONE_SCREEN);
  const questionsLink = <TopicQuestionsLink exam={exam} topic={topic} count={count} />;

  return (
    <>
      <TopicsHead
        panel={panel}
        back={!isPhone && <BackLink {...back} />}
        title={getTopicName(topic.id, i18n.language)}
        hint={getTopicSummary(topic.id, i18n.language)}
      >
        {!isPhone && questionsLink}
      </TopicsHead>
      <LessonTabs ids={parts} currentId={currentId} onOpen={openPart} />
      <div ref={scrollRef} className="topics-scroll">
        <article className="lesson">
          {isPhone && questionsLink}
          {lesson ? (
            <LessonBody lesson={lesson} />
          ) : (
            <Notice isError={Boolean(error)}>{t(error ? 'lesson.loadError' : 'app.loading')}</Notice>
          )}
        </article>
      </div>
    </>
  );
}
