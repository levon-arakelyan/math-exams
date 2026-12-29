import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Blackboard } from '../components/blackboard/Blackboard.jsx';
import { BoardSplit } from '../components/blackboard/BoardSplit.jsx';
import { FilterBar } from '../components/filters/FilterBar.jsx';
import { FilterPanel } from '../components/filters/FilterPanel.jsx';
import { Notice } from '../components/Notice.jsx';
import { Practice } from '../components/practice/Practice.jsx';
import { DownloadSheet } from '../components/print/DownloadSheet.jsx';
import { findAnyExam } from '../config/all-exams.js';
import { NARROW_SCREEN } from '../config/constants.js';
import { findExam } from '../config/exams.js';
import { useBlackboard } from '../hooks/useBlackboard.js';
import { useDownload } from '../hooks/useDownload.js';
import { useExamSession } from '../hooks/useExamSession.js';
import { useFilterNames } from '../hooks/useFilterNames.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createPages, findPageIndex } from '../services/exercises.js';
import { filterQuestions } from '../services/filters.js';
import { getChosenTopics } from '../services/topic-list.js';
import { questionLoader } from '../storage/bank.js';
import { DefaultPage } from './DefaultPage.jsx';

const FILTERS_ID = 'filters';
const NO_QUESTIONS = [];

export function ExamPage() {
  const exam = findExam(useParams().examId);
  if (!exam) return <DefaultPage />;
  return (
    <LanguageScope language={exam.language}>
      <Exam key={exam.id} exam={exam} />
    </LanguageScope>
  );
}

/** The filters and questions of one exam. Those with printed books have ShtemaranPage. */
function Exam({ exam }) {
  const { t } = useTranslation();
  const { data, error } = useLoaded(questionLoader, exam.dataDir);
  const questions = data ?? NO_QUESTIONS;
  const { filters, progress, pageId, setFilters, openPage } = useExamSession(exam.id);
  // Until the button is used, the filters are closed only where they would push the question down.
  const [areFiltersOpen, setAreFiltersOpen] = usePageState(
    FILTERS_ID,
    !window.matchMedia(NARROW_SCREEN).matches,
  );
  const board = useBlackboard();
  // There is little room beside the blackboard, so the filters are closed until they are asked for.
  const [areOpenBesideBoard, setAreOpenBesideBoard] = useState(false);
  const areFiltersVisible = board.isBeside ? areOpenBesideBoard : areFiltersOpen;

  const toggleFilters = () => {
    if (board.isBeside) setAreOpenBesideBoard(!areFiltersVisible);
    else setAreFiltersOpen(!areFiltersVisible);
  };
  const toggleBoard = () => {
    setAreOpenBesideBoard(false);
    board.toggle();
  };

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
  const pageIndex = findPageIndex(pages, pageId);
  const download = useDownload(pages, useFilterNames(exam, filters));

  return (
    <div className={areFiltersVisible ? 'layout is-exam has-filters' : 'layout is-exam'}>
      <DownloadSheet exam={exam} download={download} />
      <FilterBar
        panelId={FILTERS_ID}
        isOpen={areFiltersVisible}
        onToggle={toggleFilters}
        matchCount={matches.length}
        board={{ ...board, toggle: toggleBoard }}
        download={download}
      />
      <div className="filter-slot">
        <div>
          <FilterPanel
            id={FILTERS_ID}
            exam={exam}
            questions={questions}
            filters={filters}
            onChange={setFilters}
          />
        </div>
      </div>
      <BoardSplit
        blackboard={board.isOpen && <Blackboard board={board} page={pages[pageIndex]} />}
        onClose={board.close}
      >
        {data ? (
          <Practice
            pages={pages}
            index={pageIndex}
            isBankEmpty={questions.length === 0}
            onOpenPage={openPage}
          />
        ) : (
          <main className="practice" lang={exam.language}>
            <Notice isError={Boolean(error)}>{t(error ? 'app.loadError' : 'app.loading')}</Notice>
          </main>
        )}
      </BoardSplit>
    </div>
  );
}
