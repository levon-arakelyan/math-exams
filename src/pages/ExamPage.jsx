import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { QuestionFilters } from '../components/filters/QuestionFilters.jsx';
import { SkillList } from '../components/filters/SkillList.jsx';
import { Notice } from '../components/Notice.jsx';
import { QuestionSheet } from '../components/practice/QuestionSheet.jsx';
import { BankFrame } from '../components/shtemaran/BankFrame.jsx';
import { LessonPanel } from '../components/shtemaran/LessonPanel.jsx';
import { findAnyExam } from '../config/all-exams.js';
import { BANK_PANEL_ID, NARROW_SCREEN } from '../config/constants.js';
import { findExam } from '../config/exams.js';
import { useAnswerSide } from '../hooks/useAnswerSide.jsx';
import { useAnswerWindow } from '../hooks/useAnswerWindow.js';
import { useArrowKeys } from '../hooks/useArrowKeys.js';
import { useBlackboard } from '../hooks/useBlackboard.js';
import { useDownload } from '../hooks/useDownload.js';
import { useExamSession } from '../hooks/useExamSession.js';
import { useFilterNames } from '../hooks/useFilterNames.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { usePanel } from '../hooks/usePanel.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createPages, findPageIndex, toExercisePage } from '../services/exercises.js';
import { filterQuestions, NO_FILTERS } from '../services/filters.js';
import { getChosenTopics } from '../services/topic-list.js';
import { questionLoader } from '../storage/bank.js';
import { DefaultPage } from './DefaultPage.jsx';

const NO_QUESTIONS = [];

/** The question bank of an exam with separate questions. Those with printed books have ShtemaranPage. */
export function ExamPage() {
  const exam = findExam(useParams().examId);
  if (!exam) return <DefaultPage />;
  return (
    <LanguageScope language={exam.language}>
      <Exam key={exam.id} exam={exam} />
    </LanguageScope>
  );
}

/** The skills are in the panel. */
function Exam({ exam }) {
  const { t } = useTranslation();
  const { data, error } = useLoaded(questionLoader, exam.dataDir);
  const questions = data ?? NO_QUESTIONS;
  const { filters, progress, pageId, setFilters, openPage } = useExamSession(exam.id);
  const board = useBlackboard();
  const isNarrow = useMediaQuery(NARROW_SCREEN);
  const [topicId, setTopicId] = useState(null);

  const matches = useMemo(
    () =>
      filterQuestions(questions, filters, {
        examId: exam.id,
        topics: getChosenTopics(findAnyExam(exam.id), filters),
        progress,
      }),
    [questions, filters, progress, exam.id],
  );
  const pages = useMemo(() => createPages(matches, questions), [matches, questions]);
  const index = findPageIndex(pages, pageId);
  const page = useMemo(() => pages[index] && toExercisePage(pages[index]), [pages, index]);
  const answerWindow = useAnswerWindow(page, board);
  const answerSide = useAnswerSide(answerWindow);
  // Closed where it would cover the question, or leave little room beside the blackboard or the
  // window with the answers.
  const panel = usePanel(BANK_PANEL_ID, !isNarrow && !board.isBeside && !answerWindow.isOpen);
  const toggleAnswers = () => {
    panel.uncoverPage();
    answerWindow.toggle();
  };
  const chosen = useFilterNames(exam, filters);
  const download = useDownload(pages, chosen);

  const change = (changes) => setFilters({ ...filters, ...changes });
  const chooseSkills = (skills) => {
    change({ skills });
    if (isNarrow && skills.length === 1) panel.uncoverPage();
  };
  const goTo = (position) => pages[position] && openPage(pages[position].id);
  useArrowKeys({ onLeft: () => goTo(index - 1), onRight: () => goTo(index + 1) });

  const clear = (
    <button
      type="button"
      className="button clear-filters"
      onClick={() => setFilters(NO_FILTERS)}
    >
      {t('filters.clear')}
    </button>
  );

  return (
    <BankFrame
      exam={exam}
      questions={questions}
      page={pages[index]}
      panel={panel}
      panelTexts={{ title: t('filters.topics'), hide: t('filters.hideTopics') }}
      contents={
        <SkillList
          domains={exam.domains}
          questions={questions}
          chosen={filters.skills}
          onChoose={chooseSkills}
        />
      }
      filters={<QuestionFilters exam={exam} filters={filters} onChange={change} />}
      clear={clear}
      chosen={chosen}
      onChange={change}
      board={board}
      download={download}
      otherSide={answerSide}
    >
      {data ? (
        <QuestionSheet
          exam={exam}
          pages={pages}
          page={page}
          index={index}
          answerWindow={{ ...answerWindow, toggle: toggleAnswers }}
          isBankEmpty={questions.length === 0}
          clear={clear}
          onOpenPage={openPage}
          onOpenTopic={setTopicId}
        />
      ) : (
        <Notice isError={Boolean(error)}>{t(error ? 'app.loadError' : 'app.loading')}</Notice>
      )}
      {topicId && (
        <LessonPanel key={topicId} exam={exam} topicId={topicId} onClose={() => setTopicId(null)} />
      )}
    </BankFrame>
  );
}
