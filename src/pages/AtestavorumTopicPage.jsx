import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Navigate, useParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { QuestionSheet } from '../components/practice/QuestionSheet.jsx';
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
import { useAnsweredCounts, useTopicCounts } from '../hooks/useTopicCounts.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createPages, findPageIndex, toExercisePage } from '../services/exercises.js';
import { isAboutTopic } from '../services/filters.js';
import { countQuestions, findExamTopic, getExamTopics, groupTopics } from '../services/topic-list.js';
import { getTopicName } from '../services/topic-structure.js';
import { questionLoader } from '../storage/bank.js';
import { DefaultPage } from './DefaultPage.jsx';

const NO_QUESTIONS = [];
const NO_COUNTS = {};
/** The topic that was open last */
const LAST_TOPIC_KEY = 'atestavorumTopic';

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

/** The address without a topic opens the last one, or the first one with questions. */
export function AtestavorumQuestionsPage() {
  const exam = findAnyExam(ATESTAVORUM_ID);
  return (
    <LanguageScope language={exam.language}>
      <TopicChooser exam={exam} />
    </LanguageScope>
  );
}

function TopicChooser({ exam }) {
  const { t } = useTranslation();
  const [lastId] = usePageState(LAST_TOPIC_KEY, null);
  const { data: questions, error } = useLoaded(questionLoader, exam.dataDir);
  if (error) return <Notice isError>{t('app.loadError')}</Notice>;
  if (!questions) return <Notice>{t('app.loading')}</Notice>;
  const topics = getExamTopics(exam);
  const first = topics.find((topic) => countQuestions(topic, exam.id, questions) > 0) ?? topics[0];
  const topicId = lastId ?? first.id;
  return (
    <Navigate to={generatePath(ROUTES.TOPIC_QUESTIONS, { examId: exam.id, topicId })} replace />
  );
}

/**
 * The questions of the textbooks about a topic. Those of the real tests are only in the tests. The
 * other topics are in the panel, which stays as it is while they are opened.
 */
function TopicPractice({ exam, topic }) {
  const { t, i18n } = useTranslation();
  const { data, error } = useLoaded(questionLoader, exam.dataDir);
  const questions = data ?? NO_QUESTIONS;
  const [pageId, setPageId] = usePageState(`${LAST_TOPIC_KEY}-${topic.id}`, null);
  const [, setLastTopicId] = usePageState(LAST_TOPIC_KEY, null);
  useEffect(() => setLastTopicId(topic.id), [topic.id]);
  const [lessonId, setLessonId] = useState(null);
  const pages = useMemo(() => {
    const matches = questions.filter((question) => isAboutTopic(question, topic, exam.id));
    return createPages(matches, matches);
  }, [questions, topic.id, exam.id]);
  const index = findPageIndex(pages, pageId);
  const page = useMemo(() => pages[index] && toExercisePage(pages[index]), [pages, index]);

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
      page={pages[index]}
      panel={panel}
      panelTexts={{ title: t('topicList.title'), hide: t('topicList.hidePanel') }}
      contents={<Topics exam={exam} topic={topic} onOpenTopic={panel.uncoverPage} />}
      heading={
        <button
          type="button"
          className="button bank-lesson"
          onClick={() => setLessonId(topic.id)}
        >
          <FontAwesomeIcon icon={ICONS.SECTIONS[SECTION.TOPICS]} />
          {t('atestavorum.openLesson')}
        </button>
      }
      board={board}
      otherSide={answerSide}
    >
      {page ? (
        <QuestionSheet
          exam={exam}
          pages={pages}
          page={page}
          index={index}
          head={<QuestionHead name={name} source={page.questions[0].source} />}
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

/** The book of the question with the number of its exercise there, and the topic below them */
function QuestionHead({ name, source: { book, exercise } }) {
  const { t } = useTranslation();
  return (
    <header className="exercise-head">
      <div className="question-domain">
        <p>{t('atestavorum.source', { book: t(`atestavorum.books.${book}`), exercise })}</p>
      </div>
      <h2 title={name}>{name}</h2>
    </header>
  );
}

/** The topics that have questions, by category */
function Topics({ exam, topic, onOpenTopic }) {
  const totals = useTopicCounts(exam);
  const answered = useAnsweredCounts(exam);
  // The category of the topic is open and the others are closed, except where that was changed.
  const [toggled, setToggled] = useState({});
  const isOpen = (category) => toggled[category] ?? category === topic.category;
  const topics = getExamTopics(exam).filter(({ id }) => id === topic.id || totals?.[id] !== 0);
  const groups = groupTopics(exam, topics);
  const toCounts = ({ id }) => [id, { answered: answered?.[id], total: totals?.[id] }];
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
      counts={totals ? Object.fromEntries(topics.map(toCounts)) : NO_COUNTS}
    />
  );
}
