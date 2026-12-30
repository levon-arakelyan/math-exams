import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Navigate, useParams } from 'react-router';
import { Field } from '../components/Field.jsx';
import { IconSearch } from '../components/filters/IconSearch.jsx';
import { Notice } from '../components/Notice.jsx';
import { QuestionSheet } from '../components/practice/QuestionSheet.jsx';
import { BankFrame } from '../components/shtemaran/BankFrame.jsx';
import { LessonPanel } from '../components/shtemaran/LessonPanel.jsx';
import { Select } from '../components/Select.jsx';
import { TopicTree } from '../components/topics/TopicTree.jsx';
import { findAnyExam } from '../config/all-exams.js';
import { ATESTAVORUM_ID } from '../config/atestavorum.js';
import { NARROW_SCREEN, STATUS, TOPICS_PANEL_ID } from '../config/constants.js';
import { ROUTES } from '../config/routes.js';
import { useAnswerSide } from '../hooks/useAnswerSide.jsx';
import { useAnswerWindow } from '../hooks/useAnswerWindow.js';
import { useArrowKeys } from '../hooks/useArrowKeys.js';
import { useBlackboard } from '../hooks/useBlackboard.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { usePanel } from '../hooks/usePanel.js';
import { useProgressFrom } from '../hooks/useProgressFrom.js';
import { useTopicDownload } from '../hooks/useTopicDownload.js';
import { useAnsweredCounts, useTopicCounts } from '../hooks/useTopicCounts.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createPages, findPageIndex, toExercisePage } from '../services/exercises.js';
import { filterByStatus, isAboutTopic, searchQuestions, splitWords } from '../services/filters.js';
import { countQuestions, findExamTopic, getExamTopics, groupTopics } from '../services/topic-list.js';
import { getTopicName } from '../services/topic-structure.js';
import { questionLoader } from '../storage/bank.js';
import { DefaultPage } from './DefaultPage.jsx';

const NO_QUESTIONS = [];
const NO_COUNTS = {};
/** The topic that was open last */
const LAST_TOPIC_KEY = 'atestavorumTopic';
const SEARCH_KEY = 'atestavorumSearch';
/** The found question that was open last */
const FOUND_KEY = 'atestavorumFound';
/** Empty for all questions */
const STATUS_KEY = 'atestavorumStatus';
const NO_SEARCH = { topicId: null, text: '' };
const NO_FILTERS = { search: '', status: '' };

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
 * other topics are in the panel, which stays as it is while they are opened. A search looks through
 * the questions of all topics, until a topic is opened. The filter by status stays for all topics.
 */
function TopicPractice({ exam, topic }) {
  const { t, i18n } = useTranslation();
  const { data, error } = useLoaded(questionLoader, exam.dataDir);
  const questions = data ?? NO_QUESTIONS;
  const [saved, setSaved] = usePageState(SEARCH_KEY, NO_SEARCH);
  const search = saved.topicId === topic.id ? saved.text : '';
  const isSearching = splitWords(search).length > 0;
  const clearSearch = () => setSaved(NO_SEARCH);
  const [status, setStatus] = usePageState(STATUS_KEY, NO_FILTERS.status);
  /** Gets the filters that are different now. */
  const change = (changes) => {
    if ('search' in changes) setSaved({ topicId: topic.id, text: changes.search });
    if ('status' in changes) setStatus(changes.status);
  };
  const chosen = [
    isSearching && {
      name: t('chosenFilters.search', { text: search.trim() }),
      without: { search: NO_FILTERS.search },
    },
    status && {
      name: t(`atestavorum.statuses.${status}`),
      without: { status: NO_FILTERS.status },
    },
  ].filter(Boolean);
  const progress = useProgressFrom([topic.id, status, search].join());
  const [pageId, setPageId] = usePageState(
    isSearching ? FOUND_KEY : `${LAST_TOPIC_KEY}-${topic.id}`,
    null,
  );
  const [, setLastTopicId] = usePageState(LAST_TOPIC_KEY, null);
  useEffect(() => setLastTopicId(topic.id), [topic.id]);
  const [lessonId, setLessonId] = useState(null);
  const found = useMemo(
    () =>
      isSearching
        ? searchQuestions(questions, search, i18n.language)
        : questions.filter((question) => isAboutTopic(question, topic, exam.id)),
    [questions, topic.id, exam.id, isSearching, search, i18n.language],
  );
  const pages = useMemo(() => {
    const matches = filterByStatus(found, status, progress);
    return createPages(matches, matches);
  }, [found, status, progress]);
  const index = findPageIndex(pages, pageId);
  const page = useMemo(() => pages[index] && toExercisePage(pages[index]), [pages, index]);

  const download = useTopicDownload(exam, topic, questions);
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
      contents={
        <Topics
          exam={exam}
          topic={topic}
          isSearching={isSearching}
          onOpenTopic={() => {
            clearSearch();
            panel.uncoverPage();
          }}
        />
      }
      filters={
        <div className="shtemaran-filters is-by-topic" role="group" aria-label={t('filters.title')}>
          <Field label={t('filters.search')}>
            <IconSearch
              placeholder={t('filters.searchPlaceholder')}
              value={search}
              onChange={(text) => change({ search: text })}
            />
          </Field>
          <Field label={t('filters.status')}>
            <Select
              isWrapping
              value={status}
              allLabel={t('filters.all')}
              items={Object.values(STATUS).map((id) => ({
                id,
                name: t(`atestavorum.statuses.${id}`),
              }))}
              onChange={(value) => change({ status: value })}
            />
          </Field>
        </div>
      }
      clear={
        <button
          type="button"
          className="button clear-filters"
          disabled={!search && !status}
          onClick={() => change(NO_FILTERS)}
        >
          {t('filters.clear')}
        </button>
      }
      chosen={chosen}
      onChange={change}
      board={board}
      download={download}
      otherSide={answerSide}
    >
      {page ? (
        <QuestionSheet
          exam={exam}
          pages={pages}
          page={page}
          index={index}
          head={<QuestionHead question={page.questions[0]} />}
          answerWindow={{ ...answerWindow, toggle: toggleAnswers }}
          onOpenPage={setPageId}
          onOpenTopic={setLessonId}
        />
      ) : found.length > 0 ? (
        <Empty title={t('atestavorum.noStatus')} hint={t('atestavorum.noStatusHint')} />
      ) : data && isSearching ? (
        <Empty title={t('atestavorum.noMatches')} hint={t('atestavorum.noMatchesHint')} />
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

/** Instead of a question, when the search or the filter leaves none */
function Empty({ title, hint }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{hint}</p>
    </div>
  );
}

/** The book of the question with the number of its exercise there, and the topic below them */
function QuestionHead({ question }) {
  const { t, i18n } = useTranslation();
  const [topicId] = question.topics;
  const { book, exercise } = question.source;
  const name = getTopicName(topicId, i18n.language);
  return (
    <header className="exercise-head">
      <div className="question-domain">
        <p>{t('atestavorum.source', { book: t(`atestavorum.books.${book}`), exercise })}</p>
      </div>
      <h2 title={name}>{name}</h2>
    </header>
  );
}

/** The topics that have questions, by category. None is marked while searching in all of them. */
function Topics({ exam, topic, isSearching, onOpenTopic }) {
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
      category={isSearching ? null : topic.category}
      onChoose={(category) => setToggled({ ...toggled, [category]: !isOpen(category) })}
      topicId={isSearching ? null : topic.id}
      openCategories={groups.map(({ category }) => category).filter(isOpen)}
      onOpenTopic={onOpenTopic}
      counts={totals ? Object.fromEntries(topics.map(toCounts)) : NO_COUNTS}
    />
  );
}
