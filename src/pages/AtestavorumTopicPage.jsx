import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { TopicSheet } from '../components/atestavorum/TopicSheet.jsx';
import { Notice } from '../components/Notice.jsx';
import { BankFrame } from '../components/shtemaran/BankFrame.jsx';
import { LessonPanel } from '../components/shtemaran/LessonPanel.jsx';
import { TopicTree } from '../components/topics/TopicTree.jsx';
import { findAnyExam, SECTION } from '../config/all-exams.js';
import { ATESTAVORUM_ID } from '../config/atestavorum.js';
import { NARROW_SCREEN, TOPICS_PANEL_ID } from '../config/constants.js';
import { ICONS } from '../config/icons.js';
import { ROUTES } from '../config/routes.js';
import { useAnswerSide } from '../hooks/useAnswerSide.jsx';
import { useAnswerWindow } from '../hooks/useAnswerWindow.js';
import { useArrowKeys } from '../hooks/useArrowKeys.js';
import { useBlackboard } from '../hooks/useBlackboard.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { usePanel } from '../hooks/usePanel.js';
import { useTopicCounts } from '../hooks/useTopicCounts.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createPages, findPageIndex } from '../services/exercises.js';
import { isAboutTopic } from '../services/filters.js';
import { findExamTopic, getExamTopics, groupTopics } from '../services/topic-list.js';
import { getTopicName } from '../services/topic-structure.js';
import { questionLoader } from '../storage/bank.js';
import { DefaultPage } from './DefaultPage.jsx';

const NO_QUESTIONS = [];

export function AtestavorumTopicPage() {
  const exam = findAnyExam(ATESTAVORUM_ID);
  const topic = findExamTopic(exam, useParams().topicId);
  if (!topic) return <DefaultPage />;
  return (
    <LanguageScope language={exam.language}>
      <TopicPractice exam={exam} topic={topic} />
    </LanguageScope>
  );
}

/**
 * The questions of all tests for teachers about a topic, without a timer. The other topics are in the
 * panel, which stays as it is while they are opened.
 */
function TopicPractice({ exam, topic }) {
  const { t, i18n } = useTranslation();
  const { data, error } = useLoaded(questionLoader, exam.dataDir);
  const questions = data ?? NO_QUESTIONS;
  const [pageId, setPageId] = usePageState(`atestavorumTopic-${topic.id}`, null);
  const [lessonId, setLessonId] = useState(null);
  const pages = useMemo(() => {
    const matches = questions.filter((question) => isAboutTopic(question, topic, exam.id));
    // Only the matches: the other questions of an exercise can be about something else.
    return createPages(matches, matches);
  }, [questions, topic.id, exam.id]);
  const index = findPageIndex(pages, pageId);
  const page = pages[index];

  const board = useBlackboard();
  const answerWindow = useAnswerWindow(page, board);
  const answerSide = useAnswerSide(answerWindow);
  const isNarrow = useMediaQuery(NARROW_SCREEN);
  // Closed where it would cover the question, or leave little room beside the blackboard or the
  // window with the answers.
  const panel = usePanel(TOPICS_PANEL_ID, !isNarrow && !board.isBeside && !answerWindow.isOpen);
  const toggleAnswers = () => {
    panel.uncoverPage();
    answerWindow.toggle();
  };
  const goTo = (position) => pages[position] && setPageId(pages[position].id);
  useArrowKeys({ onLeft: () => goTo(index - 1), onRight: () => goTo(index + 1) });

  const name = getTopicName(topic.id, i18n.language);
  return (
    <BankFrame
      exam={exam}
      title={`${name} | ${exam.name}`}
      questions={questions}
      page={page}
      panel={panel}
      panelTexts={{ title: t('topicList.title'), hide: t('topicList.hidePanel') }}
      contents={<Topics exam={exam} topic={topic} onOpenTopic={panel.uncoverPage} />}
      heading={
        <>
          <h2 className="bank-title">{name}</h2>
          <button type="button" className="button bank-lesson" onClick={() => setLessonId(topic.id)}>
            <FontAwesomeIcon icon={ICONS.SECTIONS[SECTION.TOPICS]} />
            {t('atestavorum.openLesson')}
          </button>
        </>
      }
      board={board}
      otherSide={answerSide}
    >
      {page ? (
        <TopicSheet
          exam={exam}
          pages={pages}
          index={index}
          answerWindow={{ ...answerWindow, toggle: toggleAnswers }}
          onOpenPage={setPageId}
          onOpenTopic={setLessonId}
        />
      ) : (
        <Notice isError={Boolean(error)}>
          {t((error && 'app.loadError') || (data ? 'practice.emptyBank' : 'app.loading'))}
        </Notice>
      )}
      {lessonId && (
        <LessonPanel
          key={lessonId}
          exam={exam}
          topicId={lessonId}
          onClose={() => setLessonId(null)}
        />
      )}
    </BankFrame>
  );
}

/** The topics that have questions, by category */
function Topics({ exam, topic, onOpenTopic }) {
  const counts = useTopicCounts(exam);
  // The category of the topic is open and the others are closed, except where that was changed.
  const [toggled, setToggled] = useState({});
  const isOpen = (category) => toggled[category] ?? category === topic.category;
  const groups = groupTopics(
    exam,
    getExamTopics(exam).filter(({ id }) => id === topic.id || counts?.[id] !== 0),
  );
  return (
    <TopicTree
      exam={exam}
      route={ROUTES.TOPIC_QUESTIONS}
      groups={groups}
      category={topic.category}
      onChoose={(category) => setToggled({ ...toggled, [category]: !isOpen(category) })}
      topicId={topic.id}
      openCategories={groups.map(({ category }) => category).filter(isOpen)}
      onOpenTopic={onOpenTopic}
    />
  );
}
