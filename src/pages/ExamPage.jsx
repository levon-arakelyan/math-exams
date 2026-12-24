import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { FilterPanel } from '../components/filters/FilterPanel.jsx';
import { Notice } from '../components/Notice.jsx';
import { Practice } from '../components/practice/Practice.jsx';
import { PrintSheet } from '../components/print/PrintSheet.jsx';
import { PRINT } from '../config/constants.js';
import { findExam } from '../config/exams.js';
import { findTopic } from '../config/topics.js';
import { useExamSession } from '../hooks/useExamSession.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { usePrint } from '../hooks/usePrint.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createPages } from '../services/exercises.js';
import { filterQuestions } from '../services/filters.js';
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
  // On phones the filters are closed at first.
  const [areFiltersOpen, setAreFiltersOpen] = usePageState(FILTERS_ID, false);
  const { sheet, isPreparing, print } = usePrint();

  const matches = useMemo(
    () =>
      filterQuestions(questions, filters, {
        examId: exam.id,
        topic: findTopic(filters.topicId),
        progress,
      }),
    [questions, filters, progress, exam.id],
  );
  const pages = useMemo(() => createPages(matches, questions), [matches, questions]);

  // Exercises are printed whole, so there can be more questions than matches.
  const printCount = (sheet?.pages ?? pages).flatMap((page) => page.questions).length;
  const download = async () => {
    if (printCount > PRINT.CONFIRM_ABOVE && !confirm(t('print.confirm', { count: printCount }))) return;
    try {
      await print(pages);
    } catch (reason) {
      console.error(reason);
      alert(t('print.error'));
    }
  };

  return (
    <div className="layout">
      {/* While printing, the browser suggests the title as the name of the PDF. */}
      <title>
        {sheet
          ? t('print.fileName', { title: exam.printTitle, count: printCount })
          : t('app.pageTitle', { exam: exam.name })}
      </title>
      <button
        type="button"
        className="button filter-toggle"
        lang={exam.language}
        aria-controls={FILTERS_ID}
        aria-expanded={areFiltersOpen}
        onClick={() => setAreFiltersOpen(!areFiltersOpen)}
      >
        {t('filters.toggle')}
      </button>
      <FilterPanel
        id={FILTERS_ID}
        isOpen={areFiltersOpen}
        exam={exam}
        questions={questions}
        filters={filters}
        onChange={setFilters}
        matchCount={matches.length}
        isPreparing={isPreparing}
        onDownload={download}
      />
      {data ? (
        <Practice
          pages={pages}
          pageId={pageId}
          isBankEmpty={questions.length === 0}
          onOpenPage={openPage}
        />
      ) : (
        <main className="practice" lang={exam.language}>
          <Notice isError={Boolean(error)}>{t(error ? 'app.loadError' : 'app.loading')}</Notice>
        </main>
      )}
      {sheet && <PrintSheet title={exam.printTitle} {...sheet} />}
    </div>
  );
}
