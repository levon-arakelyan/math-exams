import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Blackboard } from '../components/blackboard/Blackboard.jsx';
import { BoardSplit } from '../components/blackboard/BoardSplit.jsx';
import { FilterBar } from '../components/filters/FilterBar.jsx';
import { FilterPanel } from '../components/filters/FilterPanel.jsx';
import { Modal } from '../components/Modal.jsx';
import { Notice } from '../components/Notice.jsx';
import { Practice } from '../components/practice/Practice.jsx';
import { PrintSheet } from '../components/print/PrintSheet.jsx';
import { findAnyExam } from '../config/all-exams.js';
import { NARROW_SCREEN } from '../config/constants.js';
import { findExam } from '../config/exams.js';
import { useBlackboard } from '../hooks/useBlackboard.js';
import { useExamSession } from '../hooks/useExamSession.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { usePrint } from '../hooks/usePrint.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createPages, findPageIndex } from '../services/exercises.js';
import { filterQuestions } from '../services/filters.js';
import { shuffle, shuffleAnswers } from '../services/shuffle.js';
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

/** The filters and questions of one exam. */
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
  const { sheet, isPreparing, print } = usePrint();
  const [hasPrintFailed, setHasPrintFailed] = useState(false);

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
  const matchCount = exam.hasExercises ? pages.length : matches.length;

  // Exercises are printed whole, so there can be more questions than matches.
  const printCount = (sheet?.pages ?? pages).flatMap((page) => page.questions).length;
  const download = async (options) => {
    try {
      const ordered = options.shuffle ? shuffle(pages) : pages;
      await print(options.shuffleAnswers ? shuffleAnswers(ordered) : ordered, options);
    } catch (reason) {
      console.error(reason);
      setHasPrintFailed(true);
    }
  };

  return (
    <div className={areFiltersVisible ? 'layout is-exam has-filters' : 'layout is-exam'}>
      {/* While printing, the browser suggests the title as the name of the PDF. */}
      <title>
        {sheet
          ? t('print.fileName', { title: exam.printTitle, count: printCount })
          : t('app.pageTitle', { exam: exam.name })}
      </title>
      <FilterBar
        panelId={FILTERS_ID}
        isOpen={areFiltersVisible}
        onToggle={toggleFilters}
        matchCount={matchCount}
        board={{ ...board, toggle: toggleBoard }}
        questionCount={printCount}
        isPreparing={isPreparing}
        onDownload={download}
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
      {hasPrintFailed && (
        <Modal
          title={t('filters.download')}
          submitText={t('modal.close')}
          onClose={() => setHasPrintFailed(false)}
        >
          <p>{t('print.error')}</p>
        </Modal>
      )}
      {sheet && <PrintSheet title={exam.printTitle} {...sheet} />}
    </div>
  );
}
